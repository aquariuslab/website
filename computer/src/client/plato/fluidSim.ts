// plato/fluidSim.ts — Real-Time 3D Full-Contact Softspace Fluid & Vessel Solver
//
// Zero-dependency, zero-per-frame-allocation 3D spatial-hash SPH/PBF solver coupled to an
// interactive analytical thick-walled vessel (tumbler, goblet, bowl, flask, or open void)
// resting on a table at y = 0, plus an in-RAM reversible time ring for smooth N3b rewind
// (unspilling liquid right back into the glass on scroll or "reverse").

import {
  FLUID_MATERIALS,
  VESSEL_SHAPES,
  type FluidMaterialSpec,
  type VesselDimensions,
} from './compiler';

export interface GlassPose3D {
  pos: [number, number, number];
  rot: number[]; // column-major 3x3 for WebGL mat3
  rBase: number;
  rRim: number;
  height: number;
  base: number;
  wall: number;
  bevel: number;
  visible: boolean;
}

export interface FluidFramePacket {
  points: Float32Array; // [x, y, z, speed] * count (in normalized [0..1] domain coords)
  count: number;
  min: [number, number, number];
  ext: [number, number, number];
  vscale: number;
  radius: number;
  spacing: number;
  speedRef: number;
  fill: number;
  cap: number | null;
  glass: GlassPose3D;
  angleRad: number;
}

const DOMAIN_MIN: [number, number, number] = [-2.4, -0.04, -2.4];
const DOMAIN_MAX: [number, number, number] = [2.4, 2.1, 2.4];
const DOMAIN_EXT: [number, number, number] = [
  DOMAIN_MAX[0] - DOMAIN_MIN[0],
  DOMAIN_MAX[1] - DOMAIN_MIN[1],
  DOMAIN_MAX[2] - DOMAIN_MIN[2],
];

const HASH_SIZE = 4096;
const HASH_MASK = HASH_SIZE - 1;
const RING_CAP = 360; // 6 seconds of full reversible snapshots at 60 Hz

function hashCell(cx: number, cy: number, cz: number): number {
  return (Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663) ^ Math.imul(cz, 83492791)) & HASH_MASK;
}

export class PlatoFluidSim {
  readonly count: number;
  material: FluidMaterialSpec;
  vessel: VesselDimensions;

  // Particle SoA state in world picture units (tumbler height = 1.0, table at y = 0)
  private px: Float32Array;
  private py: Float32Array;
  private pz: Float32Array;
  private vx: Float32Array;
  private vy: Float32Array;
  private vz: Float32Array;
  private dens: Float32Array;
  private nearDens: Float32Array;
  private insideFlag: Uint8Array;

  // Zero-alloc spatial hash linked list
  private head: Int32Array;
  private next: Int32Array;

  // Packed upload buffer for WebGL2 [nx, ny, nz, nspeed] * count
  private outPts: Float32Array;

  // Vessel rigid-body state
  angle = 0;         // tilt angle around z-axis in radians (0 upright .. 1.56 poured)
  angleTarget = 0;
  angVel = 0;
  liftY = 0;
  liftTarget = 0;
  shiftX = 0;
  shiftZ = 0;

  // Time control
  timeDirection: 1 | -1 = 1;
  timeScale = 1.0;
  stepIndex = 0;

  // Reversible quantized history ring (N2/N3b smooth rewind)
  private ringPos: Uint16Array[];
  private ringAngle: Float32Array;
  private ringLift: Float32Array;
  private ringHead = 0;
  private ringLen = 0;

  // Cached vessel transform
  private gPos: [number, number, number] = [0, 0, 0];
  private gRot: number[] = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  private cosA = 1;
  private sinA = 0;
  private firstInside = 1;

  // Kernel parameters tuned for smooth, dense, zero-jitter full-contact fluid
  private readonly h = 0.088;
  private readonly h2 = 0.088 * 0.088;
  private readonly invH = 1 / 0.088;

  constructor(count = 2800) {
    this.count = count;
    this.material = { ...FLUID_MATERIALS.water };
    this.vessel = { ...VESSEL_SHAPES.tumbler };

    this.px = new Float32Array(count);
    this.py = new Float32Array(count);
    this.pz = new Float32Array(count);
    this.vx = new Float32Array(count);
    this.vy = new Float32Array(count);
    this.vz = new Float32Array(count);
    this.dens = new Float32Array(count);
    this.nearDens = new Float32Array(count);
    this.insideFlag = new Uint8Array(count);

    this.head = new Int32Array(HASH_SIZE);
    this.next = new Int32Array(count);
    this.outPts = new Float32Array(count * 4);

    this.ringPos = [];
    for (let i = 0; i < RING_CAP; i++) {
      this.ringPos.push(new Uint16Array(count * 3));
    }
    this.ringAngle = new Float32Array(RING_CAP);
    this.ringLift = new Float32Array(RING_CAP);

    this.reset();
  }

  private updateVesselTransform(): void {
    const c = Math.cos(this.angle);
    const s = Math.sin(this.angle);
    this.cosA = c;
    this.sinA = s;
    const pivotX = this.vessel.rBase;
    // Tip toward +X around pivot (rBase, 0, 0):
    // local y axis tilts to (sinA, cosA, 0); local x axis tilts to (cosA, -sinA, 0)
    // Column-major 3x3: col0 = (c, -s, 0), col1 = (s, c, 0), col2 = (0, 0, 1)
    this.gRot[0] = c;  this.gRot[1] = -s; this.gRot[2] = 0;
    this.gRot[3] = s;  this.gRot[4] = c;  this.gRot[5] = 0;
    this.gRot[6] = 0;  this.gRot[7] = 0;  this.gRot[8] = 1;

    // Base center world position when pivoting around (pivotX, 0, 0)
    const bx = pivotX - c * pivotX + this.shiftX;
    const by = s * pivotX + this.liftY;
    this.gPos[0] = bx;
    this.gPos[1] = Math.max(0, by);
    this.gPos[2] = this.shiftZ;
  }

  reset(material?: FluidMaterialSpec, vessel?: VesselDimensions): void {
    if (material) this.material = { ...material };
    if (vessel) this.vessel = { ...vessel };

    this.angle = 0;
    this.angleTarget = 0;
    this.angVel = 0;
    this.liftY = 0;
    this.liftTarget = 0;
    this.shiftX = 0;
    this.shiftZ = 0;
    this.timeDirection = 1;
    this.timeScale = 1.0;
    this.stepIndex = 0;
    this.ringHead = 0;
    this.ringLen = 0;
    this.updateVesselTransform();

    const v = this.vessel;
    const yMin = v.visible ? v.base + 0.025 : 0.34;
    const yMax = v.visible ? v.base + (v.height - v.base) * 0.78 : 1.02;
    const golden = Math.PI * (3 - Math.sqrt(5));
    let rng = 0x51a70123;
    const rand = () => {
      rng ^= rng << 13;
      rng ^= rng >>> 17;
      rng ^= rng << 5;
      return ((rng >>> 0) & 0xffff) / 65536;
    };

    for (let i = 0; i < this.count; i++) {
      const f = (i + 0.5) / this.count;
      let x = 0;
      let y = 0;
      let z = 0;
      if (!v.visible) {
        // Coherent levitating sphere in open negative space
        const phi = Math.acos(1 - 2 * f);
        const theta = golden * i;
        const r = 0.34 * Math.cbrt(0.15 + 0.85 * rand());
        x = r * Math.sin(phi) * Math.cos(theta);
        y = 0.62 + r * Math.cos(phi);
        z = r * Math.sin(phi) * Math.sin(theta);
      } else {
        const yFrac = f;
        y = yMin + yFrac * (yMax - yMin);
        const t = Math.max(0, Math.min(1, y / v.height));
        const rInner = Math.max(0.06, v.rBase + (v.rRim - v.rBase) * t - v.wall - 0.024);
        const rad = rInner * Math.sqrt(rand() * 0.96);
        const ang = golden * i + rand() * 0.4;
        x = Math.cos(ang) * rad;
        z = Math.sin(ang) * rad;
      }
      this.px[i] = x;
      this.py[i] = y;
      this.pz[i] = z;
      this.vx[i] = 0;
      this.vy[i] = 0;
      this.vz[i] = 0;
      this.insideFlag[i] = v.visible ? 1 : 0;
    }

    this.firstInside = this.count;
    // Brief initial relaxation so molecules settle cleanly inside the glass
    for (let k = 0; k < 6; k++) {
      this.substep(0.008);
    }
    this.vx.fill(0);
    this.vy.fill(0);
    this.vz.fill(0);
    this.pushRingSnapshot();
  }

  applyMaterial(mat: FluidMaterialSpec): void {
    this.material = { ...mat };
  }

  applyVessel(vessel: VesselDimensions): void {
    const wasVisible = this.vessel.visible;
    this.vessel = { ...vessel };
    if (wasVisible && !vessel.visible) {
      // Shatter/remove glass: impart subtle radial outward release
      for (let i = 0; i < this.count; i++) {
        this.vx[i] += this.px[i] * 0.65;
        this.vz[i] += this.pz[i] * 0.65;
        this.insideFlag[i] = 0;
      }
    } else if (!wasVisible && vessel.visible) {
      this.reset(this.material, vessel);
    }
  }

  /** Direct user touch/pointer splash, stir, or push at world coordinate (wx, wy, wz) */
  applyPointerImpulse(
    wx: number,
    wy: number,
    wz: number,
    dvx: number,
    dvy: number,
    dvz: number,
    radius = 0.34
  ): void {
    const r2 = radius * radius;
    const invR = 1 / radius;
    for (let i = 0; i < this.count; i++) {
      const dx = this.px[i] - wx;
      const dy = this.py[i] - wy;
      const dz = this.pz[i] - wz;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 >= r2) continue;
      const w = 1 - Math.sqrt(d2) * invR;
      const s = w * w;
      this.vx[i] += dvx * s;
      this.vy[i] += dvy * s;
      this.vz[i] += dvz * s;
    }
  }

  setTiltTarget(rad: number): void {
    this.angleTarget = Math.max(-1.54, Math.min(1.54, rad));
  }

  /** Step backward k snapshots along the reversible ring (N3b unspill) */
  rewindSteps(k = 1): boolean {
    if (this.ringLen <= 1) return false;
    const take = Math.min(k, this.ringLen - 1);
    this.ringHead = (this.ringHead - take + RING_CAP) % RING_CAP;
    this.ringLen -= take;
    const slot = (this.ringHead - 1 + RING_CAP) % RING_CAP;
    const snap = this.ringPos[slot];
    const ex = DOMAIN_EXT[0] / 65535;
    const ey = DOMAIN_EXT[1] / 65535;
    const ez = DOMAIN_EXT[2] / 65535;
    const mx = DOMAIN_MIN[0];
    const my = DOMAIN_MIN[1];
    const mz = DOMAIN_MIN[2];
    for (let i = 0; i < this.count; i++) {
      const nx = mx + snap[i * 3] * ex;
      const ny = my + snap[i * 3 + 1] * ey;
      const nz = mz + snap[i * 3 + 2] * ez;
      this.vx[i] = (nx - this.px[i]) * 24;
      this.vy[i] = (ny - this.py[i]) * 24;
      this.vz[i] = (nz - this.pz[i]) * 24;
      this.px[i] = nx;
      this.py[i] = ny;
      this.pz[i] = nz;
    }
    this.angle = this.ringAngle[slot];
    this.angleTarget = this.angle;
    this.liftY = this.ringLift[slot];
    this.liftTarget = this.liftY;
    this.angVel = 0;
    this.stepIndex = Math.max(0, this.stepIndex - take);
    this.updateVesselTransform();
    return true;
  }

  private pushRingSnapshot(): void {
    const slot = this.ringHead;
    const snap = this.ringPos[slot];
    const ix = 65535 / DOMAIN_EXT[0];
    const iy = 65535 / DOMAIN_EXT[1];
    const iz = 65535 / DOMAIN_EXT[2];
    const mx = DOMAIN_MIN[0];
    const my = DOMAIN_MIN[1];
    const mz = DOMAIN_MIN[2];
    for (let i = 0; i < this.count; i++) {
      const qx = Math.max(0, Math.min(65535, ((this.px[i] - mx) * ix) | 0));
      const qy = Math.max(0, Math.min(65535, ((this.py[i] - my) * iy) | 0));
      const qz = Math.max(0, Math.min(65535, ((this.pz[i] - mz) * iz) | 0));
      snap[i * 3] = qx;
      snap[i * 3 + 1] = qy;
      snap[i * 3 + 2] = qz;
    }
    this.ringAngle[slot] = this.angle;
    this.ringLift[slot] = this.liftY;
    this.ringHead = (this.ringHead + 1) % RING_CAP;
    if (this.ringLen < RING_CAP) this.ringLen++;
  }

  stepFrame(): void {
    if (this.timeScale <= 0.001) {
      this.updateVesselTransform();
      return;
    }
    if (this.timeDirection < 0) {
      const rewound = this.rewindSteps(Math.max(1, Math.round(this.timeScale)));
      if (!rewound) {
        this.timeDirection = 1;
      }
      return;
    }

    const prevA = this.angle;
    const ease = 0.14 * Math.min(1.5, this.timeScale);
    this.angle += (this.angleTarget - this.angle) * ease;
    this.liftY += (this.liftTarget - this.liftY) * 0.16;
    this.angVel = (this.angle - prevA) * 60;
    this.updateVesselTransform();

    const dt = 0.011 * Math.min(1.8, this.timeScale);
    this.substep(dt * 0.5);
    this.substep(dt * 0.5);
    this.stepIndex++;
    this.pushRingSnapshot();
  }

  private substep(dt: number): void {
    const n = this.count;
    const px = this.px;
    const py = this.py;
    const pz = this.pz;
    const vx = this.vx;
    const vy = this.vy;
    const vz = this.vz;
    const dens = this.dens;
    const nearDens = this.nearDens;
    const head = this.head;
    const next = this.next;

    const h = this.h;
    const h2 = this.h2;
    const invH = this.invH;
    const mat = this.material;
    const gravY = -9.2 * mat.gravityScale;
    const damp = Math.max(0.84, 1 - mat.viscosity * dt * 14);
    const jitter = mat.thermalJitter;

    // 1. Gravity + thermal motion + zero-g cohesive pull
    for (let i = 0; i < n; i++) {
      vy[i] += gravY * dt;
      if (Math.abs(mat.gravityScale) < 0.05) {
        // Gentle central microgravity cohesion so weightless water forms a shimmering floating orb
        vx[i] -= px[i] * 0.85 * dt;
        vy[i] -= (py[i] - 0.65) * 0.85 * dt;
        vz[i] -= pz[i] * 0.85 * dt;
      }
      if (jitter > 0.001) {
        const s = Math.sin(i * 12.9898 + this.stepIndex * 0.37) * 43758.5453;
        const r1 = s - Math.floor(s) - 0.5;
        const r2 = ((s * 1.37) - Math.floor(s * 1.37)) - 0.5;
        vx[i] += r1 * jitter * 4.0 * dt;
        vy[i] += (r2 + (mat.gravityScale < 0 ? 0.35 : 0)) * jitter * 4.0 * dt;
        vz[i] += (r1 - r2) * jitter * 4.0 * dt;
      }
      vx[i] *= damp;
      vy[i] *= damp;
      vz[i] *= damp;
    }

    // 2. Build spatial hash grid
    head.fill(-1);
    for (let i = 0; i < n; i++) {
      const cx = Math.floor(px[i] * invH);
      const cy = Math.floor(py[i] * invH);
      const cz = Math.floor(pz[i] * invH);
      const bucket = hashCell(cx, cy, cz);
      next[i] = head[bucket];
      head[bucket] = i;
    }

    // 3. Density & near-density estimation (Double-Density Relaxation, Clavet et al.)
    dens.fill(0);
    nearDens.fill(0);
    for (let i = 0; i < n; i++) {
      const xi = px[i];
      const yi = py[i];
      const zi = pz[i];
      const cx0 = Math.floor(xi * invH);
      const cy0 = Math.floor(yi * invH);
      const cz0 = Math.floor(zi * invH);
      let dSum = 0;
      let ndSum = 0;
      for (let dz = -1; dz <= 1; dz++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            let j = head[hashCell(cx0 + dx, cy0 + dy, cz0 + dz)];
            let guard = 0;
            while (j !== -1 && guard++ < 28) {
              if (j > i) {
                const rx = px[j] - xi;
                const ry = py[j] - yi;
                const rz = pz[j] - zi;
                const r2 = rx * rx + ry * ry + rz * rz;
                if (r2 < h2 && r2 > 1e-8) {
                  const q = 1 - Math.sqrt(r2) * invH;
                  const q2 = q * q;
                  const q3 = q2 * q;
                  dSum += q2;
                  ndSum += q3;
                  dens[j] += q2;
                  nearDens[j] += q3;
                }
              }
              j = next[j];
            }
          }
        }
      }
      dens[i] += dSum;
      nearDens[i] += ndSum;
    }

    // 4. Full-contact pair pressure + viscosity + surface tension cohesion
    const restD = 4.6;
    const kPress = 0.082 * mat.stiffness;
    const kNear = 0.145 * mat.stiffness;
    const kVisc = mat.viscosity * 0.42;
    const kCoh = mat.cohesion * 0.04;

    for (let i = 0; i < n; i++) {
      const xi = px[i];
      const yi = py[i];
      const zi = pz[i];
      const vxi = vx[i];
      const vyi = vy[i];
      const vzi = vz[i];
      const pi = kPress * (dens[i] - restD);
      const npi = kNear * nearDens[i];
      const cx0 = Math.floor(xi * invH);
      const cy0 = Math.floor(yi * invH);
      const cz0 = Math.floor(zi * invH);

      for (let dz = -1; dz <= 1; dz++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            let j = head[hashCell(cx0 + dx, cy0 + dy, cz0 + dz)];
            let guard = 0;
            while (j !== -1 && guard++ < 24) {
              if (j > i) {
                const rx = px[j] - xi;
                const ry = py[j] - yi;
                const rz = pz[j] - zi;
                const r2 = rx * rx + ry * ry + rz * rz;
                if (r2 < h2 && r2 > 1e-8) {
                  const dist = Math.sqrt(r2);
                  const invDist = 1 / dist;
                  const q = 1 - dist * invH;
                  const pj = kPress * (dens[j] - restD);
                  const npj = kNear * nearDens[j];
                  const fMag = ((pi + pj) * q + (npi + npj) * q * q - kCoh * (1 - q)) * invDist;
                  const fx = rx * fMag;
                  const fy = ry * fMag;
                  const fz = rz * fMag;

                  // Relative velocity viscosity
                  const dvx = (vx[j] - vxi) * kVisc * q;
                  const dvy = (vy[j] - vyi) * kVisc * q;
                  const dvz = (vz[j] - vzi) * kVisc * q;

                  vx[i] += -fx + dvx;
                  vy[i] += -fy + dvy;
                  vz[i] += -fz + dvz;
                  vx[j] += fx - dvx;
                  vy[j] += fy - dvy;
                  vz[j] += fz - dvz;
                }
              }
              j = next[j];
            }
          }
        }
      }
    }

    // 5. Advect & enforce exact analytical vessel + table contact
    const c = this.cosA;
    const s = this.sinA;
    const gx = this.gPos[0];
    const gy = this.gPos[1];
    const gz = this.gPos[2];
    const v = this.vessel;
    const H = v.height;
    const slope = (v.rRim - v.rBase) / H;
    const pRad = 0.022;
    const maxV = 4.8;
    const floorFric = mat.id === 'sand' ? 0.62 : Math.max(0.72, 0.96 - mat.viscosity * 0.4);

    for (let i = 0; i < n; i++) {
      let vxi = vx[i];
      let vyi = vy[i];
      let vzi = vz[i];
      const sp2 = vxi * vxi + vyi * vyi + vzi * vzi;
      if (sp2 > maxV * maxV) {
        const sc = maxV / Math.sqrt(sp2);
        vxi *= sc;
        vyi *= sc;
        vzi *= sc;
      }

      let x = px[i] + vxi * dt;
      let y = py[i] + vyi * dt;
      let z = pz[i] + vzi * dt;
      let isIn = 0;

      // Exact analytical tumbler collision in vessel-local frame
      if (v.visible) {
        const wx = x - gx;
        const wy = y - gy;
        const wz = z - gz;
        // local = R^T * (world - gPos)
        let lx = c * wx - s * wy;
        let ly = s * wx + c * wy;
        let lz = wz;

        const r = Math.hypot(lx, lz);
        const t = Math.max(0, Math.min(1, ly / H));
        const rOut = v.rBase + (v.rRim - v.rBase) * t;
        const rIn = rOut - v.wall;
        const rMid = rIn + v.wall * 0.5;

        let touchedVessel = false;
        let lvx = c * vxi - s * vyi;
        let lvy = s * vxi + c * vyi;
        let lvz = vzi;

        if (ly >= -pRad && ly < H) {
          if (r < rMid && ly > v.base * 0.5) {
            // Inside cavity!
            isIn = 1;
            const maxR = rIn - pRad;
            if (r > maxR && r > 1e-6) {
              const nx = lx / r;
              const nz = lz / r;
              lx = nx * maxR;
              lz = nz * maxR;
              const vn = lvx * nx + lvz * nz;
              if (vn > 0) {
                lvx -= 1.18 * vn * nx;
                lvz -= 1.18 * vn * nz;
              }
              // Wall drag along inner glass
              lvy *= 0.985;
              touchedVessel = true;
            }
            const minY = v.base + pRad;
            if (ly < minY) {
              ly = minY;
              if (lvy < 0) lvy = -lvy * 0.12;
              lvx *= 0.92;
              lvz *= 0.92;
              touchedVessel = true;
            }
          } else if (r >= rMid && r < rOut + pRad && ly >= 0) {
            // Outside wall collision
            const minR = rOut + pRad;
            if (r > 1e-6) {
              const nx = lx / r;
              const nz = lz / r;
              lx = nx * minR;
              lz = nz * minR;
              const vn = lvx * nx + lvz * nz;
              if (vn < 0) {
                lvx -= 1.2 * vn * nx;
                lvz -= 1.2 * vn * nz;
              }
              touchedVessel = true;
            }
          }
        } else if (ly >= H && ly < H + pRad * 1.4 && r >= rIn - pRad && r <= rOut + pRad) {
          // Rounded rim lip collision (allows smooth pouring over the rim!)
          const rimR = rIn + v.wall * 0.5;
          const dr = r - rimR;
          const dy = ly - H;
          const d = Math.hypot(dr, dy);
          const minD = v.wall * 0.5 + pRad;
          if (d < minD && d > 1e-6) {
            const push = (minD - d) / d;
            const nr = dr / d;
            const ny = dy / d;
            const newR = r + dr * push;
            if (r > 1e-6) {
              lx = (lx / r) * newR;
              lz = (lz / r) * newR;
            }
            ly += dy * push;
            const vr = r > 1e-6 ? (lvx * lx + lvz * lz) / r : 0;
            const vn = vr * nr + lvy * ny;
            if (vn < 0) {
              if (r > 1e-6) {
                lvx -= 1.12 * vn * nr * (lx / r);
                lvz -= 1.12 * vn * nr * (lz / r);
              }
              lvy -= 1.12 * vn * ny;
            }
            touchedVessel = true;
          }
        }

        if (touchedVessel) {
          // Transform back to world + impart gentle angular velocity carry from tilting glass
          x = c * lx + s * ly + gx;
          y = -s * lx + c * ly + gy;
          z = lz + gz;
          vxi = c * lvx + s * lvy + this.angVel * ly * 0.25;
          vyi = -s * lvx + c * lvy - this.angVel * lx * 0.25;
          vzi = lvz;
        }
        // Check if particle sits inside the inner glass frustum (used by optical renderer)
        if (!touchedVessel && ly > v.base - 0.01 && ly < H && r < v.rBase + slope * ly - v.wall + 0.01) {
          isIn = 1;
        }
      }

      // Table collision at y = 0 (spilled liquid wets & spreads cleanly across the dark studio table!)
      if (y < pRad) {
        y = pRad;
        if (vyi < 0) vyi = -vyi * 0.08;
        vxi *= floorFric;
        vzi *= floorFric;
      }

      // Soft outer bounds of the studio table
      const maxX = 2.25;
      if (x < -maxX) { x = -maxX; vxi = Math.abs(vxi) * 0.25; }
      else if (x > maxX) { x = maxX; vxi = -Math.abs(vxi) * 0.25; }
      if (z < -maxX) { z = -maxX; vzi = Math.abs(vzi) * 0.25; }
      else if (z > maxX) { z = maxX; vzi = -Math.abs(vzi) * 0.25; }
      if (y > DOMAIN_MAX[1] - 0.05) { y = DOMAIN_MAX[1] - 0.05; vyi = -Math.abs(vyi) * 0.3; }

      px[i] = x;
      py[i] = y;
      pz[i] = z;
      vx[i] = vxi;
      vy[i] = vyi;
      vz[i] = vzi;
      this.insideFlag[i] = isIn;
    }
  }

  getFramePacket(): FluidFramePacket {
    const n = this.count;
    const out = this.outPts;
    const ix = 1 / DOMAIN_EXT[0];
    const iy = 1 / DOMAIN_EXT[1];
    const iz = 1 / DOMAIN_EXT[2];
    const mx = DOMAIN_MIN[0];
    const my = DOMAIN_MIN[1];
    const mz = DOMAIN_MIN[2];
    const vscale = 5.0;
    const invV = 1 / vscale;

    let insideCount = 0;
    let maxInsideY = 0;
    for (let i = 0; i < n; i++) {
      const o = i * 4;
      out[o] = (this.px[i] - mx) * ix;
      out[o + 1] = (this.py[i] - my) * iy;
      out[o + 2] = (this.pz[i] - mz) * iz;
      const sp = Math.hypot(this.vx[i], this.vy[i], this.vz[i]);
      out[o + 3] = Math.min(1, sp * invV);
      if (this.insideFlag[i]) {
        insideCount++;
        if (this.py[i] > maxInsideY) maxInsideY = this.py[i];
      }
    }

    const fill = Math.min(1, insideCount / Math.max(1, this.firstInside)) * 0.8;
    const isStillUpright = this.vessel.visible && Math.abs(this.angle) < 0.035 && Math.abs(this.angVel) < 0.05;
    const cap = isStillUpright && insideCount > 120 ? maxInsideY + 0.008 : null;

    return {
      points: out,
      count: n,
      min: DOMAIN_MIN,
      ext: DOMAIN_EXT,
      vscale,
      radius: 0.052,
      spacing: 0.036,
      speedRef: 1.8,
      fill,
      cap,
      glass: {
        pos: [this.gPos[0], this.gPos[1], this.gPos[2]],
        rot: this.gRot.slice(),
        rBase: this.vessel.rBase,
        rRim: this.vessel.rRim,
        height: this.vessel.height,
        base: this.vessel.base,
        wall: this.vessel.wall,
        bevel: this.vessel.bevel,
        visible: this.vessel.visible,
      },
      angleRad: this.angle,
    };
  }
}
