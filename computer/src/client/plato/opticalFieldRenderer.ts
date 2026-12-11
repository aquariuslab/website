// plato/opticalFieldRenderer.ts — Pure Native Softspace Continuous Optical Field Renderer
//
// Zero WebGL2 offload. Zero external textures. Zero per-frame heap allocation.
// Generalized from Aquarius optical field physics (continuous quartic density-depth splatting,
// screen-space normal recovery, unpolarized dielectric Fresnel, split cobalt/amber panoramic
// studio softbox illumination, Beer-Lambert RGB volumetric absorption, equal-flux floor caustic
// projection, analytical Fresnel glass walls with wet-contact index matching, and soft-shouldered
// ACES filmic tone mapping) to render ANY unconstrained 3D physical medium or emergent form.

import type { CrystalHabit } from './crystalMorphology';
import type { BoundaryShellKind, OpticalMediumSpec } from './compiler';

const TWO_PI = Math.PI * 2;

export interface OpticalCamera {
  yaw: number;
  pitch: number;
  zoom: number;
  eyeX: number;
  eyeY: number;
  eyeZ: number;
  fwdX: number;
  fwdY: number;
  fwdZ: number;
  rightX: number;
  rightY: number;
  rightZ: number;
  upX: number;
  upY: number;
  upZ: number;
  scale: number;
  cx: number;
  cy: number;
}

export interface OpticalShellPose {
  kind: BoundaryShellKind;
  visible: boolean;
  rBase: number;
  rRim: number;
  height: number;
  base: number;
  wall: number;
  angle: number;
  liftY: number;
}

export interface OpticalRenderParams {
  count: number;
  px: Float32Array;
  py: Float32Array;
  pz: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  vz: Float32Array;
  dens: Float32Array;
  medium: OpticalMediumSpec;
  palette: [number, number, number][];
  shell: OpticalShellPose;
  yaw: number;
  pitch: number;
  zoom: number;
  simTime: number;
  splatRadius: number;
  emissiveBoost: number;
  surfaceCoherence: number; // 0 = airy filament/nebula, 1 = continuous liquid/crystal body
  horizonRadius: number;    // > 0 draws a dark gravitational event horizon core
  habit: CrystalHabit | null;
}

function clamp01(x: number): number {
  return x <= 0 ? 0 : x >= 1 ? 1 : x;
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

function peak(x: number, w: number): number {
  const d = x / w;
  return 1 / (1 + d * d);
}

function expMinus(x: number): number {
  const xx = x < 0 ? 0 : x;
  return 1 / (1 + xx * (1 + xx * (0.5 + xx * 0.1666667)));
}

/** Exact unpolarized dielectric Fresnel reflectance at arbitrary index of refraction */
function unpolarizedFresnel(cosTheta: number, ior: number): number {
  const c = clamp01(cosTheta);
  const eta = ior > 1.01 ? ior : 1.333;
  const sinT2 = (1 - c * c) / (eta * eta);
  if (sinT2 >= 1) return 1;
  const t = Math.sqrt(1 - sinT2);
  const rs = (c - eta * t) / (c + eta * t);
  const rp = (eta * c - t) / (eta * c + t);
  return 0.5 * (rs * rs + rp * rp);
}

/** Soft-shouldered ACES-like filmic response to sRGB u8 */
function tonemapU8(x: number): number {
  if (x <= 0) return 0;
  const m = (x * (2.40 * x + 0.13)) / (x * (2.32 * x + 0.85) + 0.14);
  const s = Math.sqrt(m >= 1 ? 1 : m);
  return Math.min(255, Math.floor(s * 255 + 0.5));
}

export class OpticalFieldRenderer {
  private fw = 0;
  private fh = 0;
  private weight = new Float32Array(0);
  private depth = new Float32Array(0);
  private frontZ = new Float32Array(0);
  private energy = new Float32Array(0);
  private crest = new Float32Array(0);
  private blurTmp = new Float32Array(0);

  // Equal-flux floor caustic map (96 x 96 = 9,216 floats -> 36 KB in L1/L2)
  private readonly CAUSTIC_N = 96;
  private caustic = new Float32Array(96 * 96);

  // Persistent offscreen presentation canvas (reused every frame, 0 GC)
  private bufCanvas: HTMLCanvasElement | null = null;
  private bufCtx: CanvasRenderingContext2D | null = null;
  private imgData: ImageData | null = null;

  // Dynamic adaptive resolution governor (protects 60 fps on every device)
  private avgRenderMs = 8.0;
  private adaptiveScale = 1.0;

  // Scratch environment RGB output to avoid allocations in inner pixel loop
  private envR = 0;
  private envG = 0;
  private envB = 0;

  private ensureSize(fw: number, fh: number): boolean {
    if (typeof document === 'undefined') return false;
    if (this.fw === fw && this.fh === fh && this.imgData && this.bufCanvas && this.bufCtx) {
      return true;
    }
    this.fw = fw;
    this.fh = fh;
    const n = fw * fh;
    this.weight = new Float32Array(n);
    this.depth = new Float32Array(n);
    this.frontZ = new Float32Array(n);
    this.energy = new Float32Array(n);
    this.crest = new Float32Array(n);
    this.blurTmp = new Float32Array(n);

    if (!this.bufCanvas) {
      this.bufCanvas = document.createElement('canvas');
      this.bufCtx = this.bufCanvas.getContext('2d', { alpha: false });
    }
    if (!this.bufCanvas || !this.bufCtx) return false;
    this.bufCanvas.width = fw;
    this.bufCanvas.height = fh;
    this.imgData = this.bufCtx.createImageData(fw, fh);
    return true;
  }

  /**
   * Panoramic studio softbox environment (split cool-cyan overhead key slit +
   * broad sky band + warm bronze/amber side card). Makes every 3D surface normal
   * immediately legible like studio optical photography on #000000 negative space.
   */
  private evalStudioEnv(
    dx: number,
    dy: number,
    dz: number,
    rough: number,
    warmTint: [number, number, number],
    coolTint: [number, number, number]
  ): void {
    const sky = smoothstep(-0.06, 0.85, dy);
    let r = 0.005 + 0.048 * sky;
    let g = 0.011 + 0.068 * sky;
    let b = 0.018 + 0.095 * sky;

    const envx = dx + 0.36 * dz;
    const rn = 0.018 + 0.08 * rough;
    const band = peak(dy - 0.42 - 0.075 * envx, 0.075 + rn) * smoothstep(-0.22, 0.55, -dz);
    const key = peak(envx + 0.56, 0.24 + rn) * peak(dy - 0.50, 0.20 + rn);
    const slit = peak(dy - 0.58 - 0.17 * dx, rn + 0.024) * smoothstep(-0.14, 0.38, -dz);
    const warm = peak(dx + 0.68, 0.16 + rn) * peak(dy - 0.25 - 0.24 * dz, 0.065 + rn);
    const amber = peak(dx - 0.30, 0.15 + rn) * peak(dy - 0.42, 0.070 + rn);

    r += 0.20 * coolTint[0] * band + 0.72 * key + 2.55 * slit + 2.15 * warmTint[0] * (warm + 0.55 * amber);
    g += 0.44 * coolTint[1] * band + 0.90 * key + 3.05 * slit + 1.25 * warmTint[1] * (warm + 0.55 * amber);
    b += 0.64 * coolTint[2] * band + 1.02 * key + 3.20 * slit + 0.52 * warmTint[2] * (warm + 0.55 * amber);

    this.envR = r;
    this.envG = g;
    this.envB = b;
  }

  buildCamera(yaw: number, pitch: number, zoom: number, fw: number, fh: number): OpticalCamera {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const dist = 3.25 / Math.max(0.45, zoom);
    const targetY = 0.48;
    const eyeX = dist * sy * cp;
    const eyeY = targetY + dist * sp;
    const eyeZ = dist * cy * cp;

    let fwdX = -eyeX;
    let fwdY = targetY - eyeY;
    let fwdZ = -eyeZ;
    const fl = Math.hypot(fwdX, fwdY, fwdZ) || 1;
    fwdX /= fl; fwdY /= fl; fwdZ /= fl;

    let rightX = -fwdZ;
    let rightY = 0;
    let rightZ = fwdX;
    const rl = Math.hypot(rightX, rightZ) || 1;
    rightX /= rl; rightZ /= rl;

    const upX = rightY * fwdZ - rightZ * fwdY;
    const upY = rightZ * fwdX - rightX * fwdZ;
    const upZ = rightX * fwdY - rightY * fwdX;

    return {
      yaw,
      pitch,
      zoom,
      eyeX,
      eyeY,
      eyeZ,
      fwdX,
      fwdY,
      fwdZ,
      rightX,
      rightY,
      rightZ,
      upX,
      upY,
      upZ,
      scale: Math.min(fw, fh) * 0.90,
      cx: fw * 0.5,
      cy: fh * 0.54,
    };
  }

  /**
   * Renders a museum-grade optical interference stillness field on pure #000000,
   * uniquely shaped by the Monad's sovereign CrystalHabit and live 32-mode U(32) spectrum.
   */
  renderOpticalStillness(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    amps: Float64Array,
    phases: Float64Array,
    acoustic: Float64Array,
    t: number,
    voiceActive: boolean,
    pointerEnergy: number,
    habit: CrystalHabit | null,
    qualityTier: 'kb-lite' | 'balanced' | 'photoreal' | '4k'
  ): void {
    const baseW = qualityTier === 'kb-lite' ? 144 : qualityTier === '4k' ? 288 : 216;
    const fw = Math.max(112, Math.round(baseW * this.adaptiveScale));
    const fh = Math.max(64, Math.round((fw * height) / Math.max(1, width)));
    if (!this.ensureSize(fw, fh) || !this.imgData || !this.bufCanvas || !this.bufCtx) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);
      return;
    }

    const t0 = performance.now();
    const data = this.imgData.data;
    const sym = habit ? habit.symmetryOrder : 12;
    const sharp = habit ? habit.facetSharpness : 0.25;
    const chiral = habit ? habit.chirality : 1;
    const phaseBias = habit ? habit.phaseAngleRad : 0;
    const pCol = habit ? habit.primaryRgb : [0.84, 0.91, 0.98];
    const sCol = habit ? habit.secondaryRgb : [0.96, 0.94, 0.90];
    const cCol = habit ? habit.causticRgb : [0.56, 0.84, 0.98];

    // Pre-sum 6 dominant U(32) harmonic channels for crisp O(1) per-pixel interference
    let e0 = 0, e1 = 0, e2 = 0, p0 = 0, p1 = 0, p2 = 0;
    for (let k = 0; k < 12; k++) {
      const a = amps[k] + acoustic[k] * 0.95;
      if (k < 4) { e0 += a; p0 += phases[k]; }
      else if (k < 8) { e1 += a; p1 += phases[k]; }
      else { e2 += a; p2 += phases[k]; }
    }
    e0 *= 0.25; e1 *= 0.25; e2 *= 0.25;
    const aspect = fw / fh;
    const pulse = 1 + pointerEnergy * 0.45 + (voiceActive ? 0.35 : 0);
    const rings = habit ? habit.ringCount : 5;

    for (let py = 0; py < fh; py++) {
      const ny = (py / fh - 0.5) * 2;
      for (let px = 0; px < fw; px++) {
        const nx = (px / fw - 0.5) * 2 * aspect;
        const r = Math.hypot(nx, ny);
        const off = (py * fw + px) * 4;

        // Clean pure #000000 outside the active harmonic envelope
        if (r > 1.08) {
          data[off] = 0;
          data[off + 1] = 0;
          data[off + 2] = 0;
          data[off + 3] = 255;
          continue;
        }

        const th = Math.atan2(ny, nx) * chiral + phaseBias;
        const facetWarp = sharp * 0.085 * Math.cos(sym * th + t * 0.14 * chiral);
        const rw = r * (1 + facetWarp);

        // Coupled standing caustic interference field (concentric shells + Aquarius r* = 1/sqrt(2) ring)
        const wave1 = Math.cos(rw * rings * Math.PI * 1.65 - t * 0.42 + p0 * 0.25);
        const wave2 = Math.cos(sym * th * 0.5 + rw * 9.5 + t * 0.28 * chiral + p1 * 0.2);
        const causticRing = peak(rw - 0.58 * (1 + 0.05 * Math.sin(sym * th + t * 0.35 + p2 * 0.2)), 0.018 + 0.012 * e1);
        const innerCore = peak(rw - 0.24, 0.022) * (0.45 + 0.4 * e0);
        const nodal = Math.pow(Math.max(0, 0.5 + 0.5 * wave1 * (0.65 + 0.35 * wave2)), 7.0) * (0.36 + 0.28 * e2);
        const envFade = smoothstep(1.06, 0.22, r) * smoothstep(0.01, 0.14, r);

        const lum = (causticRing * 0.42 + innerCore * 0.22 + nodal * 0.34) * envFade * pulse;
        const warmMix = clamp01(0.5 + 0.5 * Math.cos(th * 2 - t * 0.25));
        const lr = lum * (pCol[0] * (1 - warmMix * 0.35) + sCol[0] * (warmMix * 0.35) + (voiceActive ? cCol[0] * 0.35 : 0));
        const lg = lum * (pCol[1] * (1 - warmMix * 0.35) + sCol[1] * (warmMix * 0.35) + (voiceActive ? cCol[1] * 0.45 : 0));
        const lb = lum * (pCol[2] * (1 - warmMix * 0.35) + sCol[2] * (warmMix * 0.35) + (voiceActive ? cCol[2] * 0.55 : 0));

        data[off] = tonemapU8(lr);
        data[off + 1] = tonemapU8(lg);
        data[off + 2] = tonemapU8(lb);
        data[off + 3] = 255;
      }
    }

    this.bufCtx.putImageData(this.imgData, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(this.bufCanvas, 0, 0, width, height);
    ctx.restore();

    // Crisp hairline sovereign equatorial phase ring & harmonic nodes over the optical caustic
    const cx = width * 0.5;
    const cy = height * 0.5;
    const rEq = Math.min(width, height) * 0.29;
    const nNodes = Math.max(6, Math.min(16, sym));
    ctx.save();
    ctx.beginPath();
    for (let s = 0; s <= 144; s++) {
      const th = (s / 144) * TWO_PI;
      const rw = rEq * (1 + sharp * 0.06 * Math.cos(sym * (th * chiral + phaseBias) + t * 0.14 * chiral));
      const x = cx + Math.cos(th) * rw;
      const y = cy + Math.sin(th) * rw;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = `rgba(${Math.round(pCol[0] * 255)}, ${Math.round(pCol[1] * 255)}, ${Math.round(pCol[2] * 255)}, ${(0.20 + pointerEnergy * 0.15).toFixed(3)})`;
    ctx.lineWidth = 0.85;
    ctx.stroke();

    for (let k = 0; k < nNodes; k++) {
      const th = (k / nNodes) * TWO_PI * chiral + phaseBias + phases[k % 32] * 0.22 + t * 0.10 * chiral;
      const a = amps[k % 32] + acoustic[k % 32] * 0.8;
      const rad = rEq * (1 + sharp * 0.06 * Math.cos(sym * th) + (a - 0.35) * 0.14);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(th) * rad, cy + Math.sin(th) * rad, 1.0 + a * 1.4, 0, TWO_PI);
      ctx.fillStyle = `rgba(${Math.round(cCol[0] * 255)}, ${Math.round(cCol[1] * 255)}, ${Math.round(cCol[2] * 255)}, ${(0.25 + a * 0.45).toFixed(3)})`;
      ctx.fill();
    }
    ctx.restore();

    this.updateGovernor(performance.now() - t0);
  }

  /**
   * Universal Continuous Optical Field Renderer:
   * Splat -> Smooth Density/Depth Field -> Screen-Space Surface Normals ->
   * Unpolarized Fresnel + Panoramic Cobalt/Amber Softboxes + Beer-Lambert Volumetric Body +
   * Equal-Flux Refracted Floor Caustics + Analytical Glass Shell + ACES Filmic Tone Map.
   */
  renderField(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    params: OpticalRenderParams,
    qualityTier: 'kb-lite' | 'balanced' | 'photoreal' | '4k'
  ): void {
    const baseW =
      qualityTier === 'kb-lite' ? 168 :
      qualityTier === 'balanced' ? 236 :
      qualityTier === '4k' ? 384 :
      304;
    const fw = Math.max(128, Math.round(baseW * this.adaptiveScale));
    const fh = Math.max(72, Math.round((fw * height) / Math.max(1, width)));
    if (!this.ensureSize(fw, fh) || !this.imgData || !this.bufCanvas || !this.bufCtx) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);
      return;
    }

    const t0 = performance.now();
    const cam = this.buildCamera(params.yaw, params.pitch, params.zoom, fw, fh);
    const nPix = fw * fh;

    // 1. Clear zero-alloc optical field channels & caustic floor buffer
    this.weight.fill(0);
    this.depth.fill(0);
    this.frontZ.fill(1e6);
    this.energy.fill(0);
    this.crest.fill(0);
    this.caustic.fill(0);

    const { count, px, py, pz, vx, vy, vz, dens, splatRadius } = params;
    const cN = this.CAUSTIC_N;
    const cScale = (cN - 1) / 3.2; // maps world [-1.6, +1.6] -> [0, cN-1]

    // 2. Smooth Quartic Kernel Splatting + Equal-Flux Caustic Floor Deposition
    for (let i = 0; i < count; i++) {
      const wx = px[i];
      const wy = py[i];
      const wz = pz[i];

      // Deposit refracted key-light caustic photon onto studio floor y = 0
      const floorShiftX = wx + wy * 0.24;
      const floorShiftZ = wz + wy * 0.16;
      const cgx = (floorShiftX + 1.6) * cScale;
      const cgz = (floorShiftZ + 1.6) * cScale;
      if (cgx >= 0 && cgx < cN - 1 && cgz >= 0 && cgz < cN - 1) {
        const ix = cgx | 0;
        const iz = cgz | 0;
        const fu = cgx - ix;
        const fv = cgz - iz;
        const ci = iz * cN + ix;
        const flux = 0.22 + Math.min(0.65, dens[i] * 0.08);
        this.caustic[ci] += (1 - fu) * (1 - fv) * flux;
        this.caustic[ci + 1] += fu * (1 - fv) * flux;
        this.caustic[ci + cN] += (1 - fu) * fv * flux;
        this.caustic[ci + cN + 1] += fu * fv * flux;
      }

      // Camera-space projection
      const rx = wx - cam.eyeX;
      const ry = wy - cam.eyeY;
      const rz = wz - cam.eyeZ;
      const ez = rx * cam.fwdX + ry * cam.fwdY + rz * cam.fwdZ;
      if (ez < 0.35 || ez > 18.0) continue;

      const ex = rx * cam.rightX + ry * cam.rightY + rz * cam.rightZ;
      const ey = rx * cam.upX + ry * cam.upY + rz * cam.upZ;
      const invZ = cam.scale / ez;
      const su = cam.cx + ex * invZ;
      const sv = cam.cy - ey * invZ;

      const rad = Math.max(1.8, Math.min(13.5, splatRadius * invZ));
      const x0 = Math.max(1, Math.floor(su - rad));
      const x1 = Math.min(fw - 2, Math.ceil(su + rad));
      const y0 = Math.max(1, Math.floor(sv - rad));
      const y1 = Math.min(fh - 2, Math.ceil(sv + rad));
      if (x0 > x1 || y0 > y1) continue;

      const invR2 = 1 / (rad * rad);
      const spd = Math.hypot(vx[i], vy[i], vz[i]);
      const crVal = clamp01(spd * 0.26 + Math.max(0, dens[i] - 3.0) * 0.14);

      for (let iy = y0; iy <= y1; iy++) {
        const dy = iy + 0.5 - sv;
        const dy2 = dy * dy;
        const row = iy * fw;
        for (let ix = x0; ix <= x1; ix++) {
          const dx = ix + 0.5 - su;
          const k = 1 - (dx * dx + dy2) * invR2;
          if (k <= 0) continue;
          const w = k * k; // smooth C1 quartic kernel (1 - r^2/R^2)^2
          const idx = row + ix;
          this.weight[idx] += w;
          const surfZ = ez - splatRadius * 0.9 * k;
          this.depth[idx] += w * surfZ;
          if (surfZ < this.frontZ[idx]) this.frontZ[idx] = surfZ;
          this.energy[idx] += w * spd;
          this.crest[idx] += w * crVal;
        }
      }
    }

    // 3. Smooth separable blur on caustic map (exact 0.22 / 0.56 / 0.22 kernel from optics.c)
    for (let z = 0; z < cN; z++) {
      const row = z * cN;
      let prev = this.caustic[row];
      for (let x = 1; x < cN - 1; x++) {
        const cur = this.caustic[row + x];
        this.caustic[row + x] = 0.22 * (prev + this.caustic[row + x + 1]) + 0.56 * cur;
        prev = cur;
      }
    }
    for (let x = 0; x < cN; x++) {
      let prev = this.caustic[x];
      for (let z = 1; z < cN - 1; z++) {
        const idx = z * cN + x;
        const cur = this.caustic[idx];
        this.caustic[idx] = 0.22 * (prev + this.caustic[idx + cN]) + 0.56 * cur;
        prev = cur;
      }
    }

    // 4. Lightweight 1-pass separable smoothing on weight field for continuous liquid/glass normals
    if (params.surfaceCoherence > 0.35) {
      for (let y = 1; y < fh - 1; y++) {
        const row = y * fw;
        for (let x = 1; x < fw - 1; x++) {
          const i = row + x;
          this.blurTmp[i] = 0.25 * (this.weight[i - 1] + this.weight[i + 1]) + 0.50 * this.weight[i];
        }
      }
      for (let y = 1; y < fh - 1; y++) {
        const row = y * fw;
        for (let x = 1; x < fw - 1; x++) {
          const i = row + x;
          this.weight[i] = 0.25 * (this.blurTmp[i - fw] + this.blurTmp[i + fw]) + 0.50 * this.blurTmp[i];
        }
      }
    }

    // 5. Optical Material Constants & Shell Transform
    const med = params.medium;
    const [c0, c1, c2] = params.palette;
    const ior = Math.max(1.04, med.ior);
    const metal = clamp01(med.metallic);
    const emit = clamp01(med.emissive + params.emissiveBoost);
    const abR = Math.max(0.12, med.absorption[0]);
    const abG = Math.max(0.12, med.absorption[1]);
    const abB = Math.max(0.12, med.absorption[2]);
    const coh = params.surfaceCoherence;
    const warmCard: [number, number, number] = [
      0.95 * (0.65 + 0.35 * c1[0]),
      0.78 * (0.65 + 0.35 * c1[1]),
      0.46 * (0.65 + 0.35 * c1[2]),
    ];
    const coolCard: [number, number, number] = [
      0.45 + 0.55 * c0[0],
      0.55 + 0.45 * c0[1],
      0.65 + 0.35 * c0[2],
    ];

    const sh = params.shell;
    const shCos = Math.cos(sh.angle);
    const shSin = Math.sin(sh.angle);
    const shGx = sh.rBase - shCos * sh.rBase;
    const shGy = Math.max(0, shSin * sh.rBase + sh.liftY);

    const data = this.imgData.data;
    const invScale = 1 / cam.scale;
    const horizR = params.horizonRadius;

    // 6. Per-Pixel Optical Composition: Floor Caustic -> Far Shell -> Continuous Field -> Near Shell -> ACES
    for (let py = 0; py < fh; py++) {
      const syCam = (cam.cy - (py + 0.5)) * invScale;
      const row = py * fw;

      for (let px = 0; px < fw; px++) {
        const sxCam = (px + 0.5 - cam.cx) * invScale;
        let rdx = cam.fwdX + sxCam * cam.rightX + syCam * cam.upX;
        let rdy = cam.fwdY + sxCam * cam.rightY + syCam * cam.upY;
        let rdz = cam.fwdZ + sxCam * cam.rightZ + syCam * cam.upZ;
        const rdl = Math.hypot(rdx, rdy, rdz) || 1;
        rdx /= rdl; rdy /= rdl; rdz /= rdl;

        // Pure #000000 negative space backdrop with subtle dark studio plinth & projected floor caustics
        let bgR = 0.0;
        let bgG = 0.0;
        let bgB = 0.0;

        if (rdy < -0.002) {
          const tFloor = -cam.eyeY / rdy;
          if (tFloor > 0.1 && tFloor < 16.0) {
            const fx = cam.eyeX + rdx * tFloor;
            const fz = cam.eyeZ + rdz * tFloor;
            const fRad = Math.hypot(fx, fz);
            if (fRad < 2.25) {
              const vig = smoothstep(2.25, 0.55, fRad);
              // Sample refracted caustic flux on dark tabletop
              let caust = 0;
              const cgx = (fx + 1.6) * cScale;
              const cgz = (fz + 1.6) * cScale;
              if (cgx >= 0 && cgx < cN - 1 && cgz >= 0 && cgz < cN - 1) {
                const cix = cgx | 0;
                const ciz = cgz | 0;
                const cfu = cgx - cix;
                const cfv = cgz - ciz;
                const ci = ciz * cN + cix;
                caust =
                  (1 - cfu) * (1 - cfv) * this.caustic[ci] +
                  cfu * (1 - cfv) * this.caustic[ci + 1] +
                  (1 - cfu) * cfv * this.caustic[ci + cN] +
                  cfu * cfv * this.caustic[ci + cN + 1];
              }
              const focused = Math.min(2.4, caust * 0.65);
              // Subtle contact ambient occlusion shadow beneath vessel or field core
              const shadow = sh.visible
                ? 0.58 * peak(Math.max(0, Math.hypot(fx - shGx, fz) - sh.rBase * 0.92), 0.14)
                : 0.25 * peak(fRad, 0.55);
              const baseFloor = (0.022 + 0.028 * peak(fRad, 1.05)) * (1 - shadow);
              const cGlow = focused * 0.24 * (0.45 + 0.55 * coh);
              bgR = (baseFloor + cGlow * (0.35 + 0.65 * c0[0])) * vig;
              bgG = (baseFloor * 1.08 + cGlow * (0.40 + 0.60 * c0[1])) * vig;
              bgB = (baseFloor * 1.18 + cGlow * (0.45 + 0.55 * c0[2])) * vig;
            }
          }
        }

        // Optional dark gravitational event horizon core + Einstein photon ring
        let horizonMask = 0;
        if (horizR > 0.01) {
          const ocX = cam.eyeX;
          const ocY = cam.eyeY - 0.50;
          const ocZ = cam.eyeZ;
          const bDot = ocX * rdx + ocY * rdy + ocZ * rdz;
          const cDot = ocX * ocX + ocY * ocY + ocZ * ocZ - horizR * horizR;
          const disc = bDot * bDot - cDot;
          if (disc > 0 && -bDot > 0) {
            horizonMask = 1;
            bgR = 0; bgG = 0; bgB = 0;
          } else {
            const closest = Math.sqrt(Math.max(0, ocX * ocX + ocY * ocY + ocZ * ocZ - bDot * bDot));
            const ring = peak(closest - horizR * 1.09, 0.028);
            bgR += ring * 1.55 * c1[0];
            bgG += ring * 1.25 * c1[1];
            bgB += ring * 0.85 * c1[2];
          }
        }

        // Analytical thick-walled glass shell raycast (far & near walls) when visible
        let shellNearHit = false;
        let shellNearT = 1e6;
        let shellNearFres = 0;
        let shellNearRim = 0;
        let shellNearRefR = 0, shellNearRefG = 0, shellNearRefB = 0;

        if (sh.visible) {
          // Transform ray into vessel local frame
          const oX = cam.eyeX - shGx;
          const oY = cam.eyeY - shGy;
          const oZ = cam.eyeZ;
          const loX = shCos * oX - shSin * oY;
          const loY = shSin * oX + shCos * oY;
          const loZ = oZ;
          const ldX = shCos * rdx - shSin * rdy;
          const ldY = shSin * rdx + shCos * rdy;
          const ldZ = rdz;

          // Tapered outer glass frustum intersection (exact quadratic)
          const slope = (sh.rRim - sh.rBase) / Math.max(0.05, sh.height);
          const r0 = sh.rBase + slope * loY;
          const kA = ldX * ldX + ldZ * ldZ - slope * slope * ldY * ldY;
          const kB = 2 * (loX * ldX + loZ * ldZ - slope * r0 * ldY);
          const kC = loX * loX + loZ * loZ - r0 * r0;
          const disc = kB * kB - 4 * kA * kC;
          if (disc > 0 && Math.abs(kA) > 1e-7) {
            const sq = Math.sqrt(disc);
            const t1 = (-kB - sq) / (2 * kA);
            const t2 = (-kB + sq) / (2 * kA);
            // Far wall subtle frosted glass tint
            if (t2 > 0.1) {
              const fy2 = loY + ldY * t2;
              if (fy2 >= 0 && fy2 <= sh.height) {
                const fx2 = loX + ldX * t2;
                const fz2 = loZ + ldZ * t2;
                const flen = Math.hypot(fx2, fz2) || 1;
                const ndv2 = Math.abs((fx2 * ldX + fz2 * ldZ) / flen);
                const f2 = unpolarizedFresnel(ndv2, 1.50);
                bgR = bgR * 0.94 + 0.045 * f2;
                bgG = bgG * 0.97 + 0.070 * f2;
                bgB = bgB * 0.98 + 0.082 * f2;
              }
            }
            // Near wall Fresnel reflection + bevelled rim & base glass refraction
            if (t1 > 0.1) {
              const fy1 = loY + ldY * t1;
              if (fy1 >= -0.008 && fy1 <= sh.height + 0.015) {
                shellNearHit = true;
                shellNearT = t1;
                const fx1 = loX + ldX * t1;
                const fz1 = loZ + ldZ * t1;
                const flen = Math.hypot(fx1, fz1) || 1;
                let lnx = fx1 / flen;
                let lny = -slope;
                let lnz = fz1 / flen;
                const lnl = Math.hypot(lnx, lny, lnz) || 1;
                lnx /= lnl; lny /= lnl; lnz /= lnl;
                // Back to world space normal
                const wnx = shCos * lnx + shSin * lny;
                const wny = -shSin * lnx + shCos * lny;
                const wnz = lnz;
                const ndv = clamp01(-(rdx * wnx + rdy * wny + rdz * wnz));
                shellNearFres = unpolarizedFresnel(ndv, 1.50);
                const rimBand = peak(fy1 - sh.height, 0.014) + peak(fy1 - sh.base, 0.016) * 0.55;
                shellNearRim = clamp01(rimBand);
                const d2 = 2 * (rdx * wnx + rdy * wny + rdz * wnz);
                this.evalStudioEnv(rdx - d2 * wnx, rdy - d2 * wny, rdz - d2 * wnz, 0.03, warmCard, coolCard);
                shellNearRefR = this.envR;
                shellNearRefG = this.envG;
                shellNearRefB = this.envB;
              }
            }
          }
        }

        // 7. Continuous Splat Field Optical Shading (Normal Recovery + Fresnel + Beer-Lambert + Softboxes)
        const idx = row + px;
        const den = this.weight[idx];
        let rOut = bgR;
        let gOut = bgG;
        let bOut = bgB;

        if (den > 0.045 && (horizonMask === 0 || this.frontZ[idx] < Math.hypot(cam.eyeX, cam.eyeY - 0.5, cam.eyeZ) - horizR)) {
          const invDen = 1 / den;
          const alpha = smoothstep(0.045, 0.65 + 0.55 * coh, den);

          // Screen-space gradients of continuous density & depth field (aquarius_optics.h method)
          const gx = px > 0 && px < fw - 1 ? this.weight[idx + 1] - this.weight[idx - 1] : 0;
          const gy = py > 0 && py < fh - 1 ? this.weight[idx + fw] - this.weight[idx - fw] : 0;
          const zL = px > 0 && this.weight[idx - 1] > 0.05 ? this.depth[idx - 1] / this.weight[idx - 1] : this.depth[idx] * invDen;
          const zR = px < fw - 1 && this.weight[idx + 1] > 0.05 ? this.depth[idx + 1] / this.weight[idx + 1] : this.depth[idx] * invDen;
          const zU = py > 0 && this.weight[idx - fw] > 0.05 ? this.depth[idx - fw] / this.weight[idx - fw] : this.depth[idx] * invDen;
          const zD = py < fh - 1 && this.weight[idx + fw] > 0.05 ? this.depth[idx + fw] / this.weight[idx + fw] : this.depth[idx] * invDen;
          const zx = Math.max(-0.35, Math.min(0.35, zR - zL));
          const zy = Math.max(-0.35, Math.min(0.35, zD - zU));

          // Camera-space surface normal
          const cnx = -gx / (2.0 + den) + 3.2 * zx;
          const cny = gy / (2.0 + den) - 3.2 * zy;
          const cnz = 1.0;
          const cnl = Math.hypot(cnx, cny, cnz) || 1;
          const snx = cnx / cnl;
          const sny = cny / cnl;
          const snz = cnz / cnl;

          // Transform normal to world space
          const wnx = snx * cam.rightX + sny * cam.upX - snz * cam.fwdX;
          const wny = snx * cam.rightY + sny * cam.upY - snz * cam.fwdY;
          const wnz = snx * cam.rightZ + sny * cam.upZ - snz * cam.fwdZ;

          const cosV = clamp01(-(rdx * wnx + rdy * wny + rdz * wnz));
          const fres = unpolarizedFresnel(cosV, ior);
          const metalFres = metal + (1 - metal) * fres;

          // Reflection vector into panoramic studio softboxes
          const dot2 = 2 * (rdx * wnx + rdy * wny + rdz * wnz);
          const rfx = rdx - dot2 * wnx;
          const rfy = rdy - dot2 * wny;
          const rfz = rdz - dot2 * wnz;
          const surfRough = clamp01(0.05 + (1 - coh) * 0.24 + med.viscosity * 0.14);
          this.evalStudioEnv(rfx, rfy, rfz, surfRough, warmCard, coolCard);

          // Volumetric Beer-Lambert optical thickness & subsurface scatter
          const thickness = Math.min(2.6, den * 0.24);
          const trR = expMinus(abR * thickness);
          const trG = expMinus(abG * thickness);
          const trB = expMinus(abB * thickness);

          const crestN = clamp01(this.crest[idx] * invDen);
          const speedN = clamp01(this.energy[idx] * invDen * 0.35);
          const rim = Math.pow(1 - cosV, 2.4);

          // Refracted body light (studio background transmitted through Beer-Lambert medium + deep scatter)
          const deepTintR = c0[0] * 0.22 + c2[0] * 0.08;
          const deepTintG = c0[1] * 0.26 + c2[1] * 0.10;
          const deepTintB = c0[2] * 0.30 + c2[2] * 0.14;
          const bodyR = (bgR + 0.28 * c0[0] + 0.16 * crestN) * trR + deepTintR * (1 - trR);
          const bodyG = (bgG + 0.30 * c0[1] + 0.18 * crestN) * trG + deepTintG * (1 - trG);
          const bodyB = (bgB + 0.32 * c0[2] + 0.20 * crestN) * trB + deepTintB * (1 - trB);

          // Metallic reflection tinting (mercury / molten gold) vs pure white dielectric reflection
          const reflTintR = (1 - metal) + metal * c0[0];
          const reflTintG = (1 - metal) + metal * c0[1];
          const reflTintB = (1 - metal) + metal * c0[2];

          // Crisp key-light specular glint + foam/crest subsurface glow + emissive radiance
          const keyGlint = peak(snx * 0.82 + sny * 0.56 - 0.34, 0.14) * peak(sny - 0.28, 0.34) * (1.2 + 0.8 * coh);
          const emissiveScale = emit * (0.42 + 0.65 * speedN + 0.48 * crestN);
          const crestFoam = smoothstep(0.32, 0.88, crestN) * (0.35 * coh);

          const matR =
            bodyR * (1 - metalFres) +
            this.envR * reflTintR * metalFres +
            keyGlint * c1[0] +
            crestFoam * c1[0] +
            rim * 0.28 * c0[0] +
            emissiveScale * (c0[0] * 0.65 + c1[0] * 0.35);
          const matG =
            bodyG * (1 - metalFres) +
            this.envG * reflTintG * metalFres +
            keyGlint * c1[1] +
            crestFoam * c1[1] +
            rim * 0.32 * c0[1] +
            emissiveScale * (c0[1] * 0.65 + c1[1] * 0.35);
          const matB =
            bodyB * (1 - metalFres) +
            this.envB * reflTintB * metalFres +
            keyGlint * c1[2] +
            crestFoam * c1[2] +
            rim * 0.36 * c0[2] +
            emissiveScale * (c0[2] * 0.65 + c1[2] * 0.35);

          rOut = bgR * (1 - alpha) + matR * alpha;
          gOut = bgG * (1 - alpha) + matG * alpha;
          bOut = bgB * (1 - alpha) + matB * alpha;
        }

        // 8. Near Analytical Glass Shell Composite (with wet-contact index matching!)
        if (shellNearHit && shellNearT < this.frontZ[idx] + 0.08) {
          // Wet contact lowers internal air/glass Fresnel cleanly wherever liquid touches inner wall
          const wetFactor = den > 0.25 ? 0.55 : 1.0;
          const glassF = clamp01(shellNearFres * wetFactor);
          // Subtle green-cyan soda-lime glass absorption + sharp rim meniscus highlight
          rOut = rOut * 0.94 + shellNearRefR * glassF * 0.78 + shellNearRim * 0.36;
          gOut = gOut * 0.97 + shellNearRefG * glassF * 0.84 + shellNearRim * 0.44;
          bOut = bOut * 0.98 + shellNearRefB * glassF * 0.88 + shellNearRim * 0.48;
        }

        const off = idx * 4;
        data[off] = tonemapU8(rOut);
        data[off + 1] = tonemapU8(gOut);
        data[off + 2] = tonemapU8(bOut);
        data[off + 3] = 255;
      }
    }

    this.bufCtx.putImageData(this.imgData, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(this.bufCanvas, 0, 0, width, height);
    ctx.restore();

    this.updateGovernor(performance.now() - t0);
  }

  private updateGovernor(frameMs: number): void {
    this.avgRenderMs = this.avgRenderMs * 0.86 + frameMs * 0.14;
    if (this.avgRenderMs > 20.0 && this.adaptiveScale > 0.62) {
      this.adaptiveScale = Math.max(0.62, this.adaptiveScale * 0.94);
    } else if (this.avgRenderMs < 10.5 && this.adaptiveScale < 1.15) {
      this.adaptiveScale = Math.min(1.15, this.adaptiveScale * 1.02);
    }
  }
}
