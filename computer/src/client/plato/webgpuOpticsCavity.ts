// plato/webgpuOpticsCavity.ts — pure GPU-softspace WebGPU WGSL optical compute cavity
//
// Keeps uniforms (256 B), entity descriptors (48 KiB), lattice (8 KiB), harmonics/crystalField96
// (384 B), Hilbert N2 dirty-tile schedule, output RGBA8888 plate, and 16-shard optical digest
// (64 B) 100% resident in GPU VRAM:
//   - persistent pre-allocated GPU buffers (zero per-frame createBuffer / destroy)
//   - zero per-frame CPU<->GPU pixel transfer on the live WebGPU canvas presentation path
//   - inner_loop_pcie_transfers == 0
//   - 32x32 Hilbert-ordered N2 dirty-tile scheduling:
//       * static camera/scene frames dispatch 0 optical tile workgroups (re-presenting the
//         resident VRAM plate at 0 shader compute work and 0 B RGBA D2H)
//       * partial entity/glyph updates dispatch ONLY dirty Hilbert tiles while maintaining a
//         bit-exact full-plate 16-shard digest via wrapping modular u32 delta updates
//   - INV-003 optimal trust-seam framing: bare-metal optical WGSL compute kernel (zero per-pixel
//     Pass-H / INV-015 M1 encoding inside the optical shader), sealed at coarse frame/wave
//     boundaries with a 160 B HWM1-ORACLE commit over a 16-shard Merkle root reduced on GPU
//     into a persistent double-buffered 64 B MAP_READ staging ring.
//   - clean capability detection (`isWebGpuOpticsAvailable()`), native local desktop `denserender`
//     (`wgpu`) 4K handshake (`probeNativeDenserenderBridge()`), and automatic seamless fallback
//     to `softspace_optics.wasm` when WebGPU is absent or a device is lost.

import {
  GPU_BUF,
  GPU_MAP_READ,
  type WgAdapter,
  type WgAdapterInfo,
  type WgAdapterLimits,
  type WgBuffer,
  type WgDevice,
  type WgDeviceLostInfo,
} from '../array/webgpuBitSlicedArray';
import { IncrementalSha256 } from '../runtime/engine/browserSha256';

// ============================================================================
// Constants & Contract Envelopes
// ============================================================================

export const OPTICS_CAVITY_UNIFORM_SLOTS = 64;
export const OPTICS_CAVITY_UNIFORM_BYTES = OPTICS_CAVITY_UNIFORM_SLOTS * 4; // 256 B
export const OPTICS_CAVITY_MAX_PARCELS = 2048;
export const OPTICS_CAVITY_ENTITIES_BYTES = OPTICS_CAVITY_MAX_PARCELS * 6 * 4; // 49,152 B
/** Mode 3 EWA anisotropic Gaussian macro-splat stride (16 floats = 64 B; 768 splats fit in 49,152 B). */
export const OPTICS_SPLAT_STRIDE_FLOATS = 16;
export const OPTICS_CAVITY_MAX_SPLATS = (OPTICS_CAVITY_MAX_PARCELS * 6) / OPTICS_SPLAT_STRIDE_FLOATS; // 768
export const OPTICS_VALID_MAX_MODE = 3;
/** Golden-angle divergence 2*pi*(1 - 1/phi) matching Cycle 91 c91-phyllotaxis-macro-morphology. */
export const PMM_GOLDEN_ANGLE = 2.3999632297286533;
export const OPTICS_CAVITY_LATTICE_WORDS = 2048;
export const OPTICS_CAVITY_LATTICE_BYTES = OPTICS_CAVITY_LATTICE_WORDS * 4; // 8,192 B
export const OPTICS_CAVITY_HARMONICS_FLOATS = 96;
export const OPTICS_CAVITY_HARMONICS_BYTES = OPTICS_CAVITY_HARMONICS_FLOATS * 4; // 384 B

export type SoftspaceOpticsMode = 0 | 1 | 2 | 3;

/** Strict fail-closed mode validator accepting only softspace Modes 0..3. */
export function isValidOpticsMode(mode: number): mode is SoftspaceOpticsMode {
  return Number.isInteger(mode) && mode >= 0 && mode <= OPTICS_VALID_MAX_MODE;
}

/** 16-shard GPU-reduced optical digest (16 x u32 = 64 B; never full RGBA D2H). */
export const OPTICS_SHARD_COUNT = 16;
export const OPTICS_DIGEST_READBACK_BYTES = OPTICS_SHARD_COUNT * 4; // 64 B

/** Canonical 160 B HWM1-ORACLE boundary frame size (INV-003 coarse commit seam). */
export const OPTICS_HWM1_FRAME_BYTES = 160;
export const OPTICS_HWM1_FLAG_REV1 = 0x0001;
export const OPTICS_HWM1_FLAG_MODE1 = 0x0010;
export const OPTICS_HWM1_FLAG_QPC_VALID = 0x0020;
export const OPTICS_HWM1_N3A_SHIFT = 7;

export const OPTICS_CAVITY_WORKGROUP_X = 8;
export const OPTICS_CAVITY_WORKGROUP_Y = 8;

/** 32x32 Hilbert-ordered optical tiles (4x4 workgroups of 8x8 threads per tile). */
export const OPTICS_HILBERT_TILE_SIZE = 32;
export const OPTICS_HILBERT_SUB_WG = OPTICS_HILBERT_TILE_SIZE / OPTICS_CAVITY_WORKGROUP_X; // 4
export const OPTICS_TILE_SCHEDULE_HEADER_WORDS = 3; // [flags, dirtyTileCount, bitmaskWordCount]

export const OPTICS_CAVITY_DEFAULT_MAX_W = 1920;
export const OPTICS_CAVITY_DEFAULT_MAX_H = 1080;

/** Native local desktop `denserender` (`wgpu`) capability handshake schema identifier. */
export const DENSERENDER_BRIDGE_SCHEMA = 'softspace.denserender.bridge.v1';

/** Dirty-input bitmask matching `OPTICS_DIRTY` in `softspaceWasmOptics.ts`. */
export const OPTICS_CAVITY_DIRTY = {
  NONE: 0,
  UNIFORMS: 1,
  ENTITIES: 2,
  LATTICE: 4,
  HARMONICS: 8,
  ALL: 15,
} as const;

const DEFAULT_OPTICS_HOP_KEY = new Uint8Array([
  0x41, 0x51, 0x55, 0x41, 0x52, 0x49, 0x55, 0x53,
  0x48, 0x57, 0x4d, 0x31, 0x32, 0x30, 0x32, 0x36,
]); // "AQUARIUSHWM12026"
const DEFAULT_OPTICS_COMMIT_KEY = new Uint8Array([
  0x53, 0x4f, 0x46, 0x54, 0x53, 0x50, 0x41, 0x43,
  0x45, 0x4f, 0x50, 0x54, 0x49, 0x43, 0x53, 0x31,
]); // "SOFTSPACEOPTICS1"
const HWM1_TAG_PREFIX = new Uint8Array([0x48, 0x57, 0x4d, 0x31, 0x2d, 0x54, 0x41, 0x47]); // "HWM1-TAG"
const ZERO_DIGEST_BYTES = new Uint8Array(OPTICS_DIGEST_READBACK_BYTES);

// ============================================================================
// Portable WebGPU Optics Device & Canvas Interfaces (zero @webgpu/types)
// ============================================================================

export interface WgOpticsRenderPass {
  setPipeline(pipeline: unknown): void;
  setBindGroup(index: number, bindGroup: unknown): void;
  draw(vertexCount: number, instanceCount?: number, firstVertex?: number, firstInstance?: number): void;
  end(): void;
}

export interface WgOpticsCommandEncoder {
  beginComputePass(): {
    setBindGroup(index: number, bindGroup: unknown): void;
    setPipeline(pipeline: unknown): void;
    dispatchWorkgroups(x: number, y?: number, z?: number): void;
    end(): void;
  };
  beginRenderPass?: (desc: {
    colorAttachments: Array<{
      view: unknown;
      loadOp: 'clear' | 'load';
      storeOp: 'store' | 'discard';
      clearValue?: { r: number; g: number; b: number; a: number };
    }>;
  }) => WgOpticsRenderPass;
  copyBufferToBuffer(src: WgBuffer, srcOff: number, dst: WgBuffer, dstOff: number, size: number): void;
  finish(): unknown;
}

export interface WgOpticsDevice extends Omit<WgDevice, 'createCommandEncoder'> {
  createCommandEncoder(): WgOpticsCommandEncoder;
  createRenderPipeline?: (desc: unknown) => unknown;
}

export interface WgOpticsTexture {
  createView(): unknown;
}

export interface WgOpticsCanvasContext {
  configure(desc: { device: unknown; format: string; alphaMode?: 'opaque' | 'premultiplied' }): void;
  getCurrentTexture(): WgOpticsTexture;
  unconfigure?: () => void;
}

export interface WebGpuOpticsDeviceProbe {
  readonly available: boolean;
  readonly isFallbackAdapter: boolean;
  readonly adapterName: string;
  readonly preferredCanvasFormat: string;
  readonly reason: string;
  readonly adapter: WgAdapter | null;
  readonly device: WgOpticsDevice | null;
}

// ============================================================================
// Hilbert N2 Dirty-Tile Ordering & Bitmask Scheduling
// ============================================================================

export interface OpticsDirtyRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface HilbertTilePlan {
  readonly width: number;
  readonly height: number;
  readonly tileSize: number;
  readonly tilesX: number;
  readonly tilesY: number;
  readonly totalTiles: number;
  readonly hilbertOrder: number;
  readonly bitmaskWordCount: number;
  readonly dirtyTileCount: number;
  readonly isPartialDelta: boolean;
  /** Compact N2 dirty-tile bitmask indexed by compact Hilbert rank `[0..totalTiles)`. */
  readonly dirtyBitmask: Uint32Array;
  /** Packed GPU schedule buffer: `[flags, dirtyCount, maskWords, ...bitmask, ...(tileXY, rank)]`. */
  readonly scheduleWords: Uint32Array;
  /** Number of active u32 words to upload to GPU `dirtyTileSchedule`. */
  readonly scheduleWordCount: number;
}

/** Smallest power-of-two side length `n >= max(tilesX, tilesY, 1)` for a 2D Hilbert curve. */
export function hilbertGridOrder(tilesX: number, tilesY: number): number {
  const m = Math.max(1, tilesX | 0, tilesY | 0);
  let n = 1;
  while (n < m) n <<= 1;
  return n;
}

/** Standard 2D Hilbert curve distance `d in [0, n*n)` for `(x, y)` inside an `n x n` grid. */
export function xyToHilbert(n: number, xIn: number, yIn: number): number {
  let x = xIn | 0;
  let y = yIn | 0;
  let d = 0;
  for (let s = n >>> 1; s > 0; s >>>= 1) {
    const rx = (x & s) > 0 ? 1 : 0;
    const ry = (y & s) > 0 ? 1 : 0;
    d += s * s * ((3 * rx) ^ ry);
    if (ry === 0) {
      if (rx === 1) {
        x = s - 1 - x;
        y = s - 1 - y;
      }
      const t = x;
      x = y;
      y = t;
    }
  }
  return d >>> 0;
}

/** Inverse 2D Hilbert curve mapping `d in [0, n*n)` back to `[x, y]`. */
export function hilbertToXy(n: number, dIn: number): [number, number] {
  let t = dIn >>> 0;
  let x = 0;
  let y = 0;
  for (let s = 1; s < n; s <<= 1) {
    const rx = 1 & (t >>> 1);
    const ry = 1 & (t ^ rx);
    if (ry === 0) {
      if (rx === 1) {
        x = s - 1 - x;
        y = s - 1 - y;
      }
      const tmp = x;
      x = y;
      y = tmp;
    }
    x += s * rx;
    y += s * ry;
    t >>>= 2;
  }
  return [x, y];
}

function calcMaxTileScheduleWords(maxW: number, maxH: number, tileSize = OPTICS_HILBERT_TILE_SIZE): number {
  const tx = Math.max(1, Math.ceil(maxW / tileSize));
  const ty = Math.max(1, Math.ceil(maxH / tileSize));
  const total = tx * ty;
  const maskWords = Math.max(1, Math.ceil(total / 32));
  return OPTICS_TILE_SCHEDULE_HEADER_WORDS + maskWords + total * 2;
}

interface CachedHilbertPlateMap {
  tilesX: number;
  tilesY: number;
  totalTiles: number;
  hilbertOrder: number;
  bitmaskWordCount: number;
  /** Compact Hilbert rank `0..totalTiles-1` -> packed `(tileX | (tileY << 16))`. */
  rankToTileXY: Uint32Array;
  /** Row-major tile index `ty * tilesX + tx` -> compact Hilbert rank `0..totalTiles-1`. */
  rowMajorToRank: Uint32Array;
}

function buildCachedHilbertPlateMap(tilesX: number, tilesY: number): CachedHilbertPlateMap {
  const totalTiles = tilesX * tilesY;
  const hilbertOrder = hilbertGridOrder(tilesX, tilesY);
  const bitmaskWordCount = Math.max(1, Math.ceil(totalTiles / 32));
  const rankToTileXY = new Uint32Array(totalTiles);
  const rowMajorToRank = new Uint32Array(totalTiles);
  const orderPairs: Array<{ d: number; tx: number; ty: number }> = new Array(totalTiles);
  let k = 0;
  for (let ty = 0; ty < tilesY; ty++) {
    for (let tx = 0; tx < tilesX; tx++) {
      orderPairs[k++] = { d: xyToHilbert(hilbertOrder, tx, ty), tx, ty };
    }
  }
  orderPairs.sort((a, b) => a.d - b.d);
  for (let rank = 0; rank < totalTiles; rank++) {
    const entry = orderPairs[rank];
    rankToTileXY[rank] = ((entry.tx & 0xffff) | ((entry.ty & 0xffff) << 16)) >>> 0;
    rowMajorToRank[entry.ty * tilesX + entry.tx] = rank >>> 0;
  }
  return { tilesX, tilesY, totalTiles, hilbertOrder, bitmaskWordCount, rankToTileXY, rowMajorToRank };
}

/**
 * Builds a Hilbert-ordered N2 dirty-tile plan for a plate of `(width, height)`.
 * - `mode: 'full'` marks every tile dirty (`isPartialDelta = false`).
 * - `mode: 'static'` marks 0 tiles dirty (`dirtyTileCount = 0`).
 * - `mode: 'partial'` marks only tiles overlapping `dirtyRects` or set in `dirtyBitmask`
 *   (`isPartialDelta = true`).
 */
export function buildHilbertTilePlan(
  width: number,
  height: number,
  opts: {
    mode?: 'full' | 'static' | 'partial';
    dirtyRects?: ReadonlyArray<OpticsDirtyRect>;
    dirtyBitmask?: Uint32Array;
    tileSize?: number;
    reuseScheduleWords?: Uint32Array;
    cachedMap?: CachedHilbertPlateMap;
  } = {}
): HilbertTilePlan {
  const tileSize = Math.max(8, (opts.tileSize ?? OPTICS_HILBERT_TILE_SIZE) | 0);
  const w = Math.max(1, Math.floor(width));
  const h = Math.max(1, Math.floor(height));
  const tilesX = Math.max(1, Math.ceil(w / tileSize));
  const tilesY = Math.max(1, Math.ceil(h / tileSize));
  const map =
    opts.cachedMap && opts.cachedMap.tilesX === tilesX && opts.cachedMap.tilesY === tilesY
      ? opts.cachedMap
      : buildCachedHilbertPlateMap(tilesX, tilesY);

  const { totalTiles, hilbertOrder, bitmaskWordCount, rankToTileXY, rowMajorToRank } = map;
  const mode = opts.mode ?? 'full';
  const isPartialDelta = mode === 'partial';
  const neededWords = OPTICS_TILE_SCHEDULE_HEADER_WORDS + bitmaskWordCount + totalTiles * 2;
  const scheduleWords =
    opts.reuseScheduleWords && opts.reuseScheduleWords.length >= neededWords
      ? opts.reuseScheduleWords
      : new Uint32Array(neededWords);
  const dirtyBitmask = scheduleWords.subarray(
    OPTICS_TILE_SCHEDULE_HEADER_WORDS,
    OPTICS_TILE_SCHEDULE_HEADER_WORDS + bitmaskWordCount
  );
  dirtyBitmask.fill(0);

  if (mode === 'full') {
    for (let rank = 0; rank < totalTiles; rank++) {
      dirtyBitmask[rank >>> 5] |= 1 << (rank & 31);
    }
  } else if (mode === 'partial') {
    if (opts.dirtyBitmask) {
      const copyWords = Math.min(bitmaskWordCount, opts.dirtyBitmask.length);
      for (let i = 0; i < copyWords; i++) dirtyBitmask[i] |= opts.dirtyBitmask[i] >>> 0;
      // Clear out-of-range tail bits in final mask word
      const remBits = totalTiles & 31;
      if (remBits > 0) {
        dirtyBitmask[bitmaskWordCount - 1] &= ((1 << remBits) - 1) >>> 0;
      }
    }
    if (opts.dirtyRects) {
      for (let r = 0; r < opts.dirtyRects.length; r++) {
        const rect = opts.dirtyRects[r];
        if (rect.width <= 0 || rect.height <= 0) continue;
        const x0 = Math.max(0, Math.floor(rect.x));
        const y0 = Math.max(0, Math.floor(rect.y));
        const x1 = Math.min(w - 1, Math.floor(rect.x + rect.width - 1e-4));
        const y1 = Math.min(h - 1, Math.floor(rect.y + rect.height - 1e-4));
        if (x1 < x0 || y1 < y0) continue;
        const tx0 = Math.floor(x0 / tileSize);
        const tx1 = Math.min(tilesX - 1, Math.floor(x1 / tileSize));
        const ty0 = Math.floor(y0 / tileSize);
        const ty1 = Math.min(tilesY - 1, Math.floor(y1 / tileSize));
        for (let ty = ty0; ty <= ty1; ty++) {
          const rowBase = ty * tilesX;
          for (let tx = tx0; tx <= tx1; tx++) {
            const rank = rowMajorToRank[rowBase + tx];
            dirtyBitmask[rank >>> 5] |= 1 << (rank & 31);
          }
        }
      }
    }
  }

  let dirtyTileCount = 0;
  const listOffset = OPTICS_TILE_SCHEDULE_HEADER_WORDS + bitmaskWordCount;
  for (let wordIdx = 0; wordIdx < bitmaskWordCount; wordIdx++) {
    let word = dirtyBitmask[wordIdx] >>> 0;
    while (word !== 0) {
      const lsb = (word & -word) >>> 0;
      const bit = 31 - Math.clz32(lsb);
      const rank = (wordIdx << 5) + bit;
      if (rank < totalTiles) {
        const dst = listOffset + dirtyTileCount * 2;
        scheduleWords[dst] = rankToTileXY[rank];
        scheduleWords[dst + 1] = rank >>> 0;
        dirtyTileCount++;
      }
      word = (word ^ lsb) >>> 0;
    }
  }

  const flags =
    ((isPartialDelta ? 1 : 0) | ((tilesX & 0x7fff) << 1) | ((tilesY & 0xffff) << 16)) >>> 0;
  scheduleWords[0] = flags;
  scheduleWords[1] = dirtyTileCount >>> 0;
  scheduleWords[2] = bitmaskWordCount >>> 0;

  return {
    width: w,
    height: h,
    tileSize,
    tilesX,
    tilesY,
    totalTiles,
    hilbertOrder,
    bitmaskWordCount,
    dirtyTileCount,
    isPartialDelta,
    dirtyBitmask: dirtyBitmask.slice(),
    scheduleWords,
    scheduleWordCount: listOffset + dirtyTileCount * 2,
  };
}

/**
 * Projects changed Mode-1 entity positions or Mode-3 EWA anisotropic Gaussian macro-splats
 * (both old and new coordinates, padded by splat radius) into screen-space dirty rectangles
 * so partial entity/splat updates dispatch only affected Hilbert tiles.
 */
export function projectEntitiesToDirtyRects(
  width: number,
  height: number,
  uniforms: Float32Array,
  prevEntities: Float32Array,
  prevCount: number,
  nextEntities: Float32Array,
  nextCount: number
): OpticsDirtyRect[] {
  const mode = Math.round(uniforms[0] || 0);
  const yaw = mode === 0 ? 0.22 : uniforms[4] || 0;
  const pitch = mode === 0 ? 0.54 : uniforms[5] || 0;
  const zoom = mode === 0 ? 1.08 : uniforms[6] > 0.35 ? uniforms[6] : 1.0;
  const dist = (mode === 3 ? 2.75 : 3.15) / zoom;
  const targetY = mode === 0 ? 0.34 : mode === 3 ? 0.0 : 0.48;
  const cy = mode === 3 ? refCos(yaw) : Math.cos(yaw);
  const sy = mode === 3 ? refSin(yaw) : Math.sin(yaw);
  const cp = mode === 3 ? refCos(pitch) : Math.cos(pitch);
  const sp = mode === 3 ? refSin(pitch) : Math.sin(pitch);
  const eyeX = dist * sy * cp;
  const eyeY = targetY + dist * sp;
  const eyeZ = dist * cy * cp;
  const fx = -eyeX;
  const fy = targetY - eyeY;
  const fz = -eyeZ;
  const fLen = Math.hypot(fx, fy, fz) || 1;
  const fwdX = fx / fLen;
  const fwdY = fy / fLen;
  const fwdZ = fz / fLen;
  const rxRaw = -fwdZ;
  const rzRaw = fwdX;
  const rLen = Math.hypot(rxRaw, rzRaw);
  const rightX = rLen > 1e-6 ? rxRaw / rLen : 1;
  const rightZ = rLen > 1e-6 ? rzRaw / rLen : 0;
  const upX = -rightZ * fwdY;
  const upY = rightZ * fwdX - rightX * fwdZ;
  const upZ = rightX * fwdY;
  const lens = 0.55;
  const aspect = width / Math.max(1, height);

  const rects: OpticsDirtyRect[] = [];

  if (mode === 3) {
    const focal = (0.5 * Math.min(width, height)) / lens;
    const hw = 0.5 * width;
    const hh = 0.5 * height;
    const projectSplat = (buf: Float32Array, off: number) => {
      const alpha = buf[off + 12];
      if (alpha < 0.025) return;
      const dx = buf[off] - eyeX;
      const dy = buf[off + 1] - eyeY;
      const dz = buf[off + 2] - eyeZ;
      const vz = dx * fwdX + dy * fwdY + dz * fwdZ;
      if (vz <= 0.15 || vz >= 16.0) return;
      const vx = dx * rightX + dz * rightZ;
      const vy = dx * upX + dy * upY + dz * upZ;
      const invz = focal / vz;
      const sx = hw + vx * invz;
      const syScreen = hh - vy * invz;
      if (sx < -48 || sx > width + 48 || syScreen < -48 || syScreen > height + 48) return;

      const c00 = buf[off + 3], c01 = buf[off + 4], c02 = buf[off + 5];
      const c11 = buf[off + 6], c12 = buf[off + 7], c22 = buf[off + 8];
      const rx = rightX * invz, ry = 0, rz = rightZ * invz;
      const ux = -upX * invz, uy = -upY * invz, uz = -upZ * invz;
      const sr0 = c00 * rx + c01 * ry + c02 * rz;
      const sr1 = c01 * rx + c11 * ry + c12 * rz;
      const sr2 = c02 * rx + c12 * ry + c22 * rz;
      const su0 = c00 * ux + c01 * uy + c02 * uz;
      const su1 = c01 * ux + c11 * uy + c12 * uz;
      const su2 = c02 * ux + c12 * uy + c22 * uz;
      const e00 = rx * sr0 + ry * sr1 + rz * sr2 + 0.30;
      const e01 = rx * su0 + ry * su1 + rz * su2;
      const e11 = ux * su0 + uy * su1 + uz * su2 + 0.30;
      const det = e00 * e11 - e01 * e01;
      if (det <= 1e-6) return;
      const mid = 0.5 * (e00 + e11);
      const disc = Math.sqrt(Math.max(0, mid * mid - det));
      const rad = Math.min(36.0, 2.6 * Math.sqrt(mid + disc));
      if (rad < 0.35) return;
      const x0 = Math.max(0, Math.floor(sx - rad) - 1);
      const y0 = Math.max(0, Math.floor(syScreen - rad) - 1);
      const x1 = Math.min(width, Math.floor(sx + rad) + 2);
      const y1 = Math.min(height, Math.floor(syScreen + rad) + 2);
      if (x1 > x0 && y1 > y0) {
        rects.push({ x: x0, y: y0, width: x1 - x0, height: y1 - y0 });
      }
    };

    const maxSplats = Math.min(OPTICS_CAVITY_MAX_SPLATS, Math.max(prevCount, nextCount));
    for (let i = 0; i < maxSplats; i++) {
      const o = i * OPTICS_SPLAT_STRIDE_FLOATS;
      const hadPrev = i < prevCount && o + 12 < prevEntities.length;
      const hasNext = i < nextCount && o + 12 < nextEntities.length;
      if (!hadPrev && hasNext) {
        projectSplat(nextEntities, o);
      } else if (hadPrev && !hasNext) {
        projectSplat(prevEntities, o);
      } else if (hadPrev && hasNext) {
        let changed = false;
        for (let k = 0; k < 13; k++) {
          if (prevEntities[o + k] !== nextEntities[o + k]) {
            changed = true;
            break;
          }
        }
        if (changed) {
          projectSplat(prevEntities, o);
          projectSplat(nextEntities, o);
        }
      }
    }
    return rects;
  }

  // Generous influence radius matching Gaussian splat support (~3.5 * splatR)
  const worldPad = Math.max(0.06, uniforms[16] || 0.088) * 4.0;
  const projectPoint = (px: number, py: number, pz: number) => {
    const dx = px - eyeX;
    const dy = py - eyeY;
    const dz = pz - eyeZ;
    const ez = dx * fwdX + dy * fwdY + dz * fwdZ;
    if (ez <= 0.15) return;
    const u = (dx * rightX + dz * rightZ) / (ez * lens * aspect);
    const v = (dx * upX + dy * upY + dz * upZ) / (ez * lens);
    const sx = (u * 0.5 + 0.5) * width;
    const syScreen = (0.5 - v * 0.5) * height;
    const radPxX = Math.max(8, (worldPad / (ez * lens * aspect)) * width * 0.5 + 4);
    const radPxY = Math.max(8, (worldPad / (ez * lens)) * height * 0.5 + 4);
    const x0 = Math.max(0, Math.floor(sx - radPxX));
    const y0 = Math.max(0, Math.floor(syScreen - radPxY));
    const x1 = Math.min(width, Math.ceil(sx + radPxX));
    const y1 = Math.min(height, Math.ceil(syScreen + radPxY));
    if (x1 > x0 && y1 > y0) {
      rects.push({ x: x0, y: y0, width: x1 - x0, height: y1 - y0 });
    }
  };

  const maxCount = Math.min(OPTICS_CAVITY_MAX_PARCELS, Math.max(prevCount, nextCount));
  for (let i = 0; i < maxCount; i++) {
    const o = i * 6;
    const hadPrev = i < prevCount;
    const hasNext = i < nextCount;
    if (!hadPrev && hasNext) {
      projectPoint(nextEntities[o], nextEntities[o + 1], nextEntities[o + 2]);
    } else if (hadPrev && !hasNext) {
      projectPoint(prevEntities[o], prevEntities[o + 1], prevEntities[o + 2]);
    } else if (hadPrev && hasNext) {
      if (
        prevEntities[o] !== nextEntities[o] ||
        prevEntities[o + 1] !== nextEntities[o + 1] ||
        prevEntities[o + 2] !== nextEntities[o + 2]
      ) {
        projectPoint(prevEntities[o], prevEntities[o + 1], prevEntities[o + 2]);
        projectPoint(nextEntities[o], nextEntities[o + 1], nextEntities[o + 2]);
      }
    }
  }
  return rects;
}

// ============================================================================
// Cycle 91 Mode 3: Phyllotaxis Macro-Morphology & SSPL EWA Splat Codec
// ============================================================================

export interface PhyllotaxisSplatOptions {
  readonly count?: number;
  readonly radius?: number;
  readonly dome?: number;
  readonly divAngle?: number;
  readonly flat?: number;
  readonly elong?: number;
}

export interface SsplMacroSplatFixture {
  readonly count: number;
  readonly ssplBytes: Uint8Array;
  readonly entities: Float32Array;
}

function hilbert48Compact3(v: bigint): number {
  let x = v & 0x1249249249249249n;
  x = (x | (x >> 2n)) & 0x10c30c30c30c30c3n;
  x = (x | (x >> 4n)) & 0x100f00f00f00f00fn;
  x = (x | (x >> 8n)) & 0x001f0000ff0000ffn;
  x = (x | (x >> 16n)) & 0x001f00000000ffffn;
  x = (x | (x >> 32n)) & 0x000000000000ffffn;
  return Number(x) & 0xffff;
}

function hilbert48Decode(key48: bigint): [number, number, number] {
  const x = [
    hilbert48Compact3(key48 >> 2n),
    hilbert48Compact3(key48 >> 1n),
    hilbert48Compact3(key48),
  ];
  const t = x[2] >>> 1;
  x[2] ^= x[1];
  x[1] ^= x[0];
  x[0] ^= t;
  for (let q = 2; q !== 1 << 16; q <<= 1) {
    const p = q - 1;
    for (let i = 2; i >= 0; i--) {
      if ((x[i] & q) !== 0) {
        x[0] ^= p;
      } else {
        const sw = (x[0] ^ x[i]) & p;
        x[0] ^= sw;
        x[i] ^= sw;
      }
    }
  }
  return [x[0] & 0xffff, x[1] & 0xffff, x[2] & 0xffff];
}

function hilbert48Encode(qx: number, qy: number, qz: number): bigint {
  const x = [qx & 0xffff, qy & 0xffff, qz & 0xffff];
  for (let q = 1 << 15; q >= 2; q >>>= 1) {
    const p = q - 1;
    for (let i = 0; i < 3; i++) {
      if ((x[i] & q) !== 0) {
        x[0] ^= p;
      } else {
        const sw = (x[0] ^ x[i]) & p;
        x[0] ^= sw;
        x[i] ^= sw;
      }
    }
  }
  // Exact inverse of (b2 = a2 ^ a1; b1 = a1 ^ a0; b0 = a0 ^ (a2 >> 1))
  const g = (x[0] ^ x[1] ^ x[2]) & 0xffff;
  let a2 = g;
  a2 ^= a2 >>> 1;
  a2 ^= a2 >>> 2;
  a2 ^= a2 >>> 4;
  a2 ^= a2 >>> 8;
  a2 &= 0xffff;
  const a1 = (x[2] ^ a2) & 0xffff;
  const a0 = (x[1] ^ a1) & 0xffff;
  let key = 0n;
  for (let b = 15; b >= 0; b--) {
    const bits = (((a0 >>> b) & 1) << 2) | (((a1 >>> b) & 1) << 1) | ((a2 >>> b) & 1);
    key = (key << 3n) | BigInt(bits);
  }
  return key;
}

function ssplExpF32(xIn: number): number {
  let x = f32(xIn);
  if (x < -25.0) return 0;
  if (x > 10.0) x = 10.0;
  const kf = Math.floor(f32(f32(x * 1.4426950408889634) + 0.5));
  const r = f32(x - f32(kf * 0.6931471805599453));
  const p = f32(
    1.0 +
      f32(
        r *
          f32(
            1.0 +
              f32(
                r *
                  f32(
                    0.5 +
                      f32(
                        r * f32(0.16666667 + f32(r * f32(0.04166667 + f32(r * 0.00833333))))
                      )
                  )
              )
          )
      )
  );
  return f32(p * Math.pow(2, kf));
}

function rotMat3ToQuat(
  r00: number, r01: number, r02: number,
  r10: number, r11: number, r12: number,
  r20: number, r21: number, r22: number
): [number, number, number, number] {
  const tr = r00 + r11 + r22;
  let qw: number, qx: number, qy: number, qz: number;
  if (tr > 0) {
    const s = Math.sqrt(tr + 1.0) * 2.0;
    qw = 0.25 * s;
    qx = (r21 - r12) / s;
    qy = (r02 - r20) / s;
    qz = (r10 - r01) / s;
  } else if (r00 > r11 && r00 > r22) {
    const s = Math.sqrt(1.0 + r00 - r11 - r22) * 2.0;
    qw = (r21 - r12) / s;
    qx = 0.25 * s;
    qy = (r01 + r10) / s;
    qz = (r02 + r20) / s;
  } else if (r11 > r22) {
    const s = Math.sqrt(1.0 + r11 - r00 - r22) * 2.0;
    qw = (r02 - r20) / s;
    qx = (r01 + r10) / s;
    qy = 0.25 * s;
    qz = (r12 + r21) / s;
  } else {
    const s = Math.sqrt(1.0 + r22 - r00 - r11) * 2.0;
    qw = (r10 - r01) / s;
    qx = (r02 + r20) / s;
    qy = (r12 + r21) / s;
    qz = 0.25 * s;
  }
  const n = Math.hypot(qw, qx, qy, qz) || 1;
  return [qw / n, qx / n, qy / n, qz / n];
}

function packQuatSmallestThree(qIn: [number, number, number, number]): [number, number, number] {
  const q = [...qIn];
  let best = 0;
  for (let i = 1; i < 4; i++) if (Math.abs(q[i]) > Math.abs(q[best])) best = i;
  if (q[best] < 0) for (let i = 0; i < 4; i++) q[i] = -q[i];
  const invSqrt2 = 0.7071067811865475;
  const comp: number[] = [];
  for (let i = 0; i < 4; i++) {
    if (i === best) continue;
    const u = Math.max(0, Math.min(1, 0.5 * (q[i] / invSqrt2 + 1.0)));
    comp.push(Math.min(16383, Math.floor(u * 16383.0 + 0.5)));
  }
  return [((best & 3) << 14) | (comp[0] & 0x3fff), comp[1] & 0x3fff, comp[2] & 0x3fff];
}

/**
 * Decodes a Cycle 91 binary SSPL macro-splat container (`'SSPL'` + Hilbert-48 delta-varint
 * coordinates + 16 B `SplatCore16` entries) identically to `ss_opt_load_splat` in
 * `native/softspace_optics_wasm.c`, packing 16 floats per splat for GPU VRAM `entitiesBuf`.
 */
export function decodeSsplToOpticsEntities(ssplBytes: Uint8Array): { count: number; entities: Float32Array } {
  if (ssplBytes.byteLength < 64) return { count: 0, entities: new Float32Array(0) };
  if (ssplBytes[0] !== 0x53 || ssplBytes[1] !== 0x53 || ssplBytes[2] !== 0x50 || ssplBytes[3] !== 0x4c) {
    return { count: 0, entities: new Float32Array(0) };
  }
  const dv = new DataView(ssplBytes.buffer, ssplBytes.byteOffset, ssplBytes.byteLength);
  const count = dv.getUint32(8, true);
  const hilbLen = dv.getUint32(12, true);
  const coreBytes = dv.getUint32(16, true);
  if (count === 0 || count > OPTICS_CAVITY_MAX_SPLATS || coreBytes !== count * 16 || 64 + hilbLen + coreBytes > ssplBytes.byteLength) {
    return { count: 0, entities: new Float32Array(0) };
  }
  const bbMin = [dv.getFloat32(20, true), dv.getFloat32(24, true), dv.getFloat32(28, true)];
  const bbMax = [dv.getFloat32(32, true), dv.getFloat32(36, true), dv.getFloat32(40, true)];
  const sMin = dv.getFloat32(44, true);
  const sMax = dv.getFloat32(48, true);
  const span = [f32(bbMax[0] - bbMin[0]), f32(bbMax[1] - bbMin[1]), f32(bbMax[2] - bbMin[2])];
  const inv65535 = f32(1.0 / 65535.0);

  const entities = new Float32Array(count * OPTICS_SPLAT_STRIDE_FLOATS);
  let hpos = 0;
  let hkey = 0n;
  const hpOff = 64;
  const cpOff = 64 + hilbLen;

  let cx = 0, cy = 0, cz = 0, wsum = 0;
  for (let i = 0; i < count; i++) {
    let delta = 0n;
    let shift = 0n;
    while (hpos < hilbLen) {
      const b = ssplBytes[hpOff + hpos++];
      delta |= BigInt(b & 0x7f) << shift;
      if ((b & 0x80) === 0) break;
      shift += 7n;
    }
    hkey += delta;
    const [qx, qy, qz] = hilbert48Decode(hkey);
    const wx = f32(bbMin[0] + f32(f32(qx * inv65535) * span[0]));
    const wy = f32(-(f32(bbMin[1] + f32(f32(qy * inv65535) * span[1]))));
    const wz = f32(bbMin[2] + f32(f32(qz * inv65535) * span[2]));
    const o = i * OPTICS_SPLAT_STRIDE_FLOATS;
    entities[o + 0] = wx;
    entities[o + 1] = wy;
    entities[o + 2] = wz;

    const cOff = cpOff + i * 16;
    const al = f32(ssplBytes[cOff + 3] * f32(1.0 / 255.0));
    entities[o + 9] = f32(ssplBytes[cOff + 0] * f32(1.0 / 255.0));
    entities[o + 10] = f32(ssplBytes[cOff + 1] * f32(1.0 / 255.0));
    entities[o + 11] = f32(ssplBytes[cOff + 2] * f32(1.0 / 255.0));
    entities[o + 12] = al;
    if (al >= 0.12) {
      cx += al * wx;
      cy += al * wy;
      cz += al * wz;
      wsum += al;
    }
  }
  if (wsum > 0) {
    cx /= wsum;
    cy /= wsum;
    cz /= wsum;
  }

  let r2Sum = 0;
  for (let i = 0; i < count; i++) {
    const o = i * OPTICS_SPLAT_STRIDE_FLOATS;
    const al = entities[o + 12];
    if (al < 0.12) continue;
    const dx = entities[o + 0] - cx;
    const dy = entities[o + 1] - cy;
    const dz = entities[o + 2] - cz;
    r2Sum += al * (dx * dx + dy * dy + dz * dz);
  }
  let rRms = f32(Math.sqrt(f32(r2Sum / (wsum > 0 ? wsum : 1.0))));
  if (rRms < 1e-4) rRms = 1.0;
  const invR = f32(1.0 / rRms);
  const fcx = f32(cx), fcy = f32(cy), fcz = f32(cz);

  for (let i = 0; i < count; i++) {
    const o = i * OPTICS_SPLAT_STRIDE_FLOATS;
    entities[o + 0] = f32(f32(entities[o + 0] - fcx) * invR);
    entities[o + 1] = f32(f32(entities[o + 1] - fcy) * invR);
    entities[o + 2] = f32(f32(entities[o + 2] - fcz) * invR);

    const cOff = cpOff + i * 16;
    const sc = [0, 0, 0];
    for (let a = 0; a < 3; a++) {
      const qs = dv.getUint16(cOff + 4 + a * 2, true);
      const ls = f32(sMin + f32(f32(qs * inv65535) * f32(sMax - sMin)));
      let sv = f32(ssplExpF32(ls) * invR);
      if (sv > 0.45) sv = f32(0.45);
      sc[a] = sv;
    }
    const qp0 = dv.getUint16(cOff + 10, true);
    const qp1 = dv.getUint16(cOff + 12, true);
    const qp2 = dv.getUint16(cOff + 14, true);
    const best = (qp0 >>> 14) & 3;
    const comps = [qp0 & 0x3fff, qp1, qp2];
    const q = [0, 0, 0, 0];
    let sum2 = 0;
    let k = 0;
    for (let j = 0; j < 4; j++) {
      if (j === best) continue;
      const v = f32(f32(f32(comps[k++] * f32(2.0 / 16383.0)) - 1.0) * f32(0.70710678));
      q[j] = v;
      sum2 = f32(sum2 + f32(v * v));
    }
    q[best] = f32(Math.sqrt(Math.max(0, f32(1.0 - sum2))));

    const qw = q[0], qx = q[1], qy = q[2], qz = q[3];
    const m00 = f32(f32(1.0 - f32(2.0 * f32(f32(qy * qy) + f32(qz * qz)))) * sc[0]);
    const m01 = f32(f32(2.0 * f32(f32(qx * qy) - f32(qw * qz))) * sc[1]);
    const m02 = f32(f32(2.0 * f32(f32(qx * qz) + f32(qw * qy))) * sc[2]);
    const m10 = f32(-f32(f32(2.0 * f32(f32(qx * qy) + f32(qw * qz))) * sc[0]));
    const m11 = f32(-f32(f32(1.0 - f32(2.0 * f32(f32(qx * qx) + f32(qz * qz)))) * sc[1]));
    const m12 = f32(-f32(f32(2.0 * f32(f32(qy * qz) - f32(qw * qx))) * sc[2]));
    const m20 = f32(f32(2.0 * f32(f32(qx * qz) - f32(qw * qy))) * sc[0]);
    const m21 = f32(f32(2.0 * f32(f32(qy * qz) + f32(qw * qx))) * sc[1]);
    const m22 = f32(f32(1.0 - f32(2.0 * f32(f32(qx * qx) + f32(qy * qy)))) * sc[2]);

    entities[o + 3] = f32(f32(m00 * m00) + f32(m01 * m01) + f32(m02 * m02));
    entities[o + 4] = f32(f32(m00 * m10) + f32(m01 * m11) + f32(m02 * m12));
    entities[o + 5] = f32(f32(m00 * m20) + f32(m01 * m21) + f32(m02 * m22));
    entities[o + 6] = f32(f32(m10 * m10) + f32(m11 * m11) + f32(m12 * m12));
    entities[o + 7] = f32(f32(m10 * m20) + f32(m11 * m21) + f32(m12 * m22));
    entities[o + 8] = f32(f32(m20 * m20) + f32(m21 * m21) + f32(m22 * m22));
  }

  return { count, entities };
}

/**
 * Constructs a deterministic Cycle 91 phyllotaxis botanical dome (golden-angle Vogel spiral,
 * oriented tangent-plane anisotropic surfels matching `c91-phyllotaxis-macro-morphology.kernel.c`
 * and `c91-anisotropic-gaussian-ewa-optics.kernel.c`), encodes it into a valid SSPL binary
 * container for `softspace_optics.wasm` Mode 3, and decodes the matching VRAM `entities` buffer.
 */
export function buildPhyllotaxisSsplFixture(opts: PhyllotaxisSplatOptions = {}): SsplMacroSplatFixture {
  const count = Math.max(16, Math.min(OPTICS_CAVITY_MAX_SPLATS, Math.floor(opts.count ?? 144)));
  const radius = opts.radius ?? 1.0;
  const dome = opts.dome ?? 0.42;
  const divAngle = opts.divAngle ?? PMM_GOLDEN_ANGLE;
  const flat = opts.flat ?? 3.6;
  const elong = opts.elong ?? 8.5;

  const c = radius / Math.sqrt(count);
  const sBase = 0.28 * c;

  interface RawSurfel {
    x: number;
    y: number; // OpenCV +Y down before ss_opt_load_splat flips Y
    z: number;
    s: [number, number, number];
    q: [number, number, number, number];
    r8: number;
    g8: number;
    b8: number;
    a8: number;
    hkey: bigint;
  }

  const raw: RawSurfel[] = [];
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  let sMin = Infinity, sMax = -Infinity;

  for (let k = 0; k < count; k++) {
    const rk = c * Math.sqrt(k + 0.5);
    const th = k * divAngle;
    const ct = Math.cos(th);
    const st = Math.sin(th);
    const rn = rk / radius;
    const yPlato = dome * (1.0 - rn * rn);
    const dydr = (-2.0 * dome * rk) / (radius * radius);

    // Outward dome normal in Plato (+Y up) coordinates, then tangent & bitangent
    let nx = -dydr * ct, ny = 1.0, nz = -dydr * st;
    const nLen = Math.hypot(nx, ny, nz) || 1;
    nx /= nLen; ny /= nLen; nz /= nLen;

    let tx = ct, ty = dydr, tz = st;
    const tLen = Math.hypot(tx, ty, tz) || 1;
    tx /= tLen; ty /= tLen; tz /= tLen;

    // Bitangent b = cross(n, t) -> right-handed basis [n, b, t] with det = +1
    const bx = ny * tz - nz * ty;
    const by = nz * tx - nx * tz;
    const bz = nx * ty - ny * tx;

    // Reflect Y row for OpenCV-convention SSPL storage (ss_opt_load_splat flips Y back)
    const q = rotMat3ToQuat(nx, bx, tx, -ny, -by, -ty, nz, bz, tz);
    const whorlGain = 1.0 + 0.4 * rn * rn;
    const s0 = sBase;
    const s1 = sBase * flat;
    const s2 = sBase * elong * whorlGain;

    const wx = rk * ct;
    const wyOpenCv = -yPlato;
    const wz = rk * st;

    if (wx < minX) minX = wx; if (wx > maxX) maxX = wx;
    if (wyOpenCv < minY) minY = wyOpenCv; if (wyOpenCv > maxY) maxY = wyOpenCv;
    if (wz < minZ) minZ = wz; if (wz > maxZ) maxZ = wz;
    for (const sv of [s0, s1, s2]) {
      const ls = Math.log(Math.max(1e-6, sv));
      if (ls < sMin) sMin = ls;
      if (ls > sMax) sMax = ls;
    }

    // Botanical coloration: golden disc florets at center transitioning to cool-ivory/cyan outer petals
    const tCol = Math.min(1, rn * rn);
    const r8 = Math.round((0.92 * (1 - tCol) + 0.26 * tCol) * 255);
    const g8 = Math.round((0.68 * (1 - tCol) + 0.84 * tCol) * 255);
    const b8 = Math.round((0.18 * (1 - tCol) + 0.96 * tCol) * 255);
    const a8 = Math.round((0.88 - 0.14 * tCol) * 255);

    raw.push({ x: wx, y: wyOpenCv, z: wz, s: [s0, s1, s2], q, r8, g8, b8, a8, hkey: 0n });
  }

  const pad = 0.01;
  minX -= pad; maxX += pad;
  minY -= pad; maxY += pad;
  minZ -= pad; maxZ += pad;
  sMin -= 0.05;
  sMax += 0.05;

  for (const item of raw) {
    const qx = Math.max(0, Math.min(65535, Math.round(((item.x - minX) / (maxX - minX)) * 65535)));
    const qy = Math.max(0, Math.min(65535, Math.round(((item.y - minY) / (maxY - minY)) * 65535)));
    const qz = Math.max(0, Math.min(65535, Math.round(((item.z - minZ) / (maxZ - minZ)) * 65535)));
    item.hkey = hilbert48Encode(qx, qy, qz);
  }
  raw.sort((a, b) => (a.hkey < b.hkey ? -1 : a.hkey > b.hkey ? 1 : 0));

  const hilbBytes: number[] = [];
  let prevKey = 0n;
  for (const item of raw) {
    let delta = item.hkey - prevKey;
    prevKey = item.hkey;
    while (delta >= 0x80n) {
      hilbBytes.push(Number(delta & 0x7fn) | 0x80);
      delta >>= 7n;
    }
    hilbBytes.push(Number(delta & 0x7fn));
  }

  const coreBytes = count * 16;
  const totalBytes = 64 + hilbBytes.length + coreBytes;
  const ssplBytes = new Uint8Array(totalBytes);
  const dv = new DataView(ssplBytes.buffer);
  ssplBytes[0] = 0x53; ssplBytes[1] = 0x53; ssplBytes[2] = 0x50; ssplBytes[3] = 0x4c; // "SSPL"
  dv.setUint32(4, 1, true);
  dv.setUint32(8, count, true);
  dv.setUint32(12, hilbBytes.length, true);
  dv.setUint32(16, coreBytes, true);
  dv.setFloat32(20, minX, true); dv.setFloat32(24, minY, true); dv.setFloat32(28, minZ, true);
  dv.setFloat32(32, maxX, true); dv.setFloat32(36, maxY, true); dv.setFloat32(40, maxZ, true);
  dv.setFloat32(44, sMin, true); dv.setFloat32(48, sMax, true);

  for (let i = 0; i < hilbBytes.length; i++) ssplBytes[64 + i] = hilbBytes[i];
  const cpOff = 64 + hilbBytes.length;
  for (let i = 0; i < count; i++) {
    const item = raw[i];
    const o = cpOff + i * 16;
    ssplBytes[o + 0] = item.r8 & 0xff;
    ssplBytes[o + 1] = item.g8 & 0xff;
    ssplBytes[o + 2] = item.b8 & 0xff;
    ssplBytes[o + 3] = item.a8 & 0xff;
    for (let a = 0; a < 3; a++) {
      const ls = Math.log(Math.max(1e-6, item.s[a]));
      const qs = Math.max(0, Math.min(65535, Math.round(((ls - sMin) / (sMax - sMin)) * 65535)));
      dv.setUint16(o + 4 + a * 2, qs, true);
    }
    const [qp0, qp1, qp2] = packQuatSmallestThree(item.q);
    dv.setUint16(o + 10, qp0, true);
    dv.setUint16(o + 12, qp1, true);
    dv.setUint16(o + 14, qp2, true);
  }

  const decoded = decodeSsplToOpticsEntities(ssplBytes);
  return { count: decoded.count, ssplBytes, entities: decoded.entities };
}

interface RawSsplSurfel {
  x: number;
  y: number;
  z: number;
  s: [number, number, number];
  q: [number, number, number, number];
  r8: number;
  g8: number;
  b8: number;
  a8: number;
  hkey: bigint;
}

function packRawSurfelsToSspl(raw: RawSsplSurfel[]): SsplMacroSplatFixture {
  const count = Math.min(raw.length, OPTICS_CAVITY_MAX_SPLATS);
  const items = raw.length > count ? raw.slice(0, count) : raw;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  let sMin = Infinity, sMax = -Infinity;

  for (const item of items) {
    if (item.x < minX) minX = item.x; if (item.x > maxX) maxX = item.x;
    if (item.y < minY) minY = item.y; if (item.y > maxY) maxY = item.y;
    if (item.z < minZ) minZ = item.z; if (item.z > maxZ) maxZ = item.z;
    for (let a = 0; a < 3; a++) {
      const ls = Math.log(Math.max(1e-6, item.s[a]));
      if (ls < sMin) sMin = ls;
      if (ls > sMax) sMax = ls;
    }
  }
  const pad = 0.01;
  minX -= pad; maxX += pad;
  minY -= pad; maxY += pad;
  minZ -= pad; maxZ += pad;
  sMin -= 0.05;
  sMax += 0.05;

  for (const item of items) {
    const qx = Math.max(0, Math.min(65535, Math.round(((item.x - minX) / (maxX - minX)) * 65535)));
    const qy = Math.max(0, Math.min(65535, Math.round(((item.y - minY) / (maxY - minY)) * 65535)));
    const qz = Math.max(0, Math.min(65535, Math.round(((item.z - minZ) / (maxZ - minZ)) * 65535)));
    item.hkey = hilbert48Encode(qx, qy, qz);
  }
  items.sort((a, b) => (a.hkey < b.hkey ? -1 : a.hkey > b.hkey ? 1 : 0));

  const hilbBytes: number[] = [];
  let prevKey = 0n;
  for (const item of items) {
    let delta = item.hkey - prevKey;
    prevKey = item.hkey;
    while (delta >= 0x80n) {
      hilbBytes.push(Number(delta & 0x7fn) | 0x80);
      delta >>= 7n;
    }
    hilbBytes.push(Number(delta & 0x7fn));
  }

  const coreBytes = count * 16;
  const totalBytes = 64 + hilbBytes.length + coreBytes;
  const ssplBytes = new Uint8Array(totalBytes);
  const dv = new DataView(ssplBytes.buffer);
  ssplBytes[0] = 0x53; ssplBytes[1] = 0x53; ssplBytes[2] = 0x50; ssplBytes[3] = 0x4c; // "SSPL"
  dv.setUint32(4, 1, true);
  dv.setUint32(8, count, true);
  dv.setUint32(12, hilbBytes.length, true);
  dv.setUint32(16, coreBytes, true);
  dv.setFloat32(20, minX, true); dv.setFloat32(24, minY, true); dv.setFloat32(28, minZ, true);
  dv.setFloat32(32, maxX, true); dv.setFloat32(36, maxY, true); dv.setFloat32(40, maxZ, true);
  dv.setFloat32(44, sMin, true); dv.setFloat32(48, sMax, true);

  for (let i = 0; i < hilbBytes.length; i++) ssplBytes[64 + i] = hilbBytes[i];
  const cpOff = 64 + hilbBytes.length;
  for (let i = 0; i < count; i++) {
    const item = items[i];
    const o = cpOff + i * 16;
    ssplBytes[o + 0] = item.r8 & 0xff;
    ssplBytes[o + 1] = item.g8 & 0xff;
    ssplBytes[o + 2] = item.b8 & 0xff;
    ssplBytes[o + 3] = item.a8 & 0xff;
    for (let a = 0; a < 3; a++) {
      const ls = Math.log(Math.max(1e-6, item.s[a]));
      const qs = Math.max(0, Math.min(65535, Math.round(((ls - sMin) / (sMax - sMin)) * 65535)));
      dv.setUint16(o + 4 + a * 2, qs, true);
    }
    const [qp0, qp1, qp2] = packQuatSmallestThree(item.q);
    dv.setUint16(o + 10, qp0, true);
    dv.setUint16(o + 12, qp1, true);
    dv.setUint16(o + 14, qp2, true);
  }

  const decoded = decodeSsplToOpticsEntities(ssplBytes);
  return { count: decoded.count, ssplBytes, entities: decoded.entities };
}

function surfelAlongAxis(
  wx: number,
  wyPlato: number,
  wz: number,
  ax: number,
  ay: number,
  az: number,
  s0: number,
  s1: number,
  s2: number,
  r: number,
  g: number,
  b: number,
  alpha: number
): RawSsplSurfel {
  const aLen = Math.hypot(ax, ay, az) || 1;
  const tx = ax / aLen, ty = ay / aLen, tz = az / aLen;
  const rx = Math.abs(ty) < 0.9 ? 0 : 1;
  const ry = Math.abs(ty) < 0.9 ? 1 : 0;
  const rz = 0;
  let bx = ty * rz - tz * ry;
  let by = tz * rx - tx * rz;
  let bz = tx * ry - ty * rx;
  const bLen = Math.hypot(bx, by, bz) || 1;
  bx /= bLen; by /= bLen; bz /= bLen;
  const nx = by * tz - bz * ty;
  const ny = bz * tx - bx * tz;
  const nz = bx * ty - by * tx;
  // Reflect Y row for OpenCV-convention SSPL storage (ss_opt_load_splat flips Y back to +Y up)
  const q = rotMat3ToQuat(nx, bx, tx, -ny, -by, -ty, nz, bz, tz);
  const clamp255 = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)));
  return {
    x: wx,
    y: -wyPlato,
    z: wz,
    s: [s0, s1, s2],
    q,
    r8: clamp255(r),
    g8: clamp255(g),
    b8: clamp255(b),
    a8: clamp255(alpha),
    hkey: 0n,
  };
}

export interface VascularTreeOptions {
  readonly seed?: number;
  readonly species?: 'broadleaf' | 'conifer' | 'autumn' | 'blossom' | 'willow' | 'birch';
}

/**
 * Constructs a living 3D Murray's-law vascular branching tree (r_parent^3 = sum r_child^3) with
 * golden-angle azimuthal limb divergence, phototropic upward growth, tapered anisotropic bark
 * surfels, grounded root flare, and sunlit translucent phyllotaxis foliage clusters.
 * Fits cleanly within OPTICS_CAVITY_MAX_SPLATS (768) for 100% WebGPU + softspace_optics.wasm parity.
 */
export function buildVascularTreeSsplFixture(opts: VascularTreeOptions = {}): SsplMacroSplatFixture {
  let state = ((opts.seed ?? 0x54524545) >>> 0) || 1;
  const rnd = (): number => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) & 0xffffff) / 0x1000000;
  };

  const species = opts.species ?? 'broadleaf';
  const isConifer = species === 'conifer';
  const isWillow = species === 'willow';
  const isBirch = species === 'birch';

  // Upper-right sunlit direction for physically grounded foliage & bark shading
  const sunX = 0.52, sunY = 0.74, sunZ = 0.42;

  const barkDark: [number, number, number] = isBirch ? [0.58, 0.57, 0.54] : [0.22, 0.14, 0.09];
  const barkLit: [number, number, number] = isBirch ? [0.89, 0.87, 0.82] : [0.46, 0.31, 0.20];

  const leafShadow: [number, number, number] =
    species === 'autumn' ? [0.48, 0.14, 0.06] :
    species === 'blossom' ? [0.68, 0.34, 0.44] :
    isConifer ? [0.07, 0.20, 0.12] :
    [0.10, 0.28, 0.13];
  const leafMid: [number, number, number] =
    species === 'autumn' ? [0.82, 0.34, 0.08] :
    species === 'blossom' ? [0.92, 0.64, 0.72] :
    isConifer ? [0.15, 0.39, 0.22] :
    species === 'birch' ? [0.34, 0.62, 0.20] :
    [0.24, 0.55, 0.22];
  const leafSun: [number, number, number] =
    species === 'autumn' ? [0.97, 0.68, 0.16] :
    species === 'blossom' ? [0.99, 0.88, 0.91] :
    isConifer ? [0.32, 0.60, 0.32] :
    species === 'birch' ? [0.74, 0.84, 0.28] :
    [0.58, 0.78, 0.30];

  const raw: RawSsplSurfel[] = [];

  const emitBarkSeg = (
    x0: number, y0: number, z0: number,
    x1: number, y1: number, z1: number,
    r0: number, r1: number,
    steps: number
  ) => {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const len = Math.hypot(dx, dy, dz) || 1e-4;
    const segStep = len / Math.max(1, steps);
    for (let i = 0; i < steps; i++) {
      const t = (i + 0.5) / steps;
      const px = x0 + dx * t;
      const py = y0 + dy * t;
      const pz = z0 + dz * t;
      const rad = r0 * (1 - t) + r1 * t;
      const side = Math.max(0, Math.min(1, 0.48 + 0.35 * ((px * sunX + py * sunY + pz * sunZ) / (Math.hypot(px, py, pz) + 0.4))));
      const grain = isBirch && ((i + Math.floor(rnd() * 3)) % 4 === 0) ? 0.22 : 1.0;
      const cr = (barkDark[0] * (1 - side) + barkLit[0] * side) * grain;
      const cg = (barkDark[1] * (1 - side) + barkLit[1] * side) * grain;
      const cb = (barkDark[2] * (1 - side) + barkLit[2] * side) * grain;
      raw.push(surfelAlongAxis(px, py, pz, dx, dy, dz, rad * 1.08, rad * 1.08, Math.max(rad * 1.1, segStep * 0.72), cr, cg, cb, 0.96));
    }
  };

  const emitCanopyCluster = (
    cx: number, cy: number, cz: number,
    spread: number,
    nLeaves: number,
    tierT: number
  ) => {
    for (let k = 0; k < nLeaves; k++) {
      if (raw.length >= OPTICS_CAVITY_MAX_SPLATS - 2) return;
      const frac = (k + 0.5) / nLeaves;
      const phi = k * PMM_GOLDEN_ANGLE + cx * 3.1 + cz * 2.7;
      const elev = Math.asin(Math.max(-0.92, Math.min(0.95, (1 - 2 * frac) * 0.78 + 0.12)));
      const rad = spread * (0.28 + 0.76 * Math.sqrt(frac));
      const ox = Math.cos(elev) * Math.cos(phi) * rad;
      const oy = Math.sin(elev) * rad * (isConifer ? 0.48 : isWillow ? 0.95 : 0.68);
      const oz = Math.cos(elev) * Math.sin(phi) * rad;
      const px = cx + ox;
      const py = cy + oy - (isWillow ? 0.14 * frac : 0);
      const pz = cz + oz;

      // Orient leaf blade tangentially outward with slight droop
      const dirX = ox + (rnd() - 0.5) * 0.08;
      const dirY = (isWillow ? -0.35 : 0.22) * rad + oy * 0.5;
      const dirZ = oz + (rnd() - 0.5) * 0.08;

      const dLen = Math.hypot(ox, oy, oz) || 1;
      const sunDot = (ox * sunX + oy * sunY + oz * sunZ) / dLen;
      const lit = Math.max(0, Math.min(1, 0.32 + 0.36 * tierT + 0.42 * sunDot + (rnd() - 0.5) * 0.12));

      let cr: number, cg: number, cb: number;
      if (lit < 0.52) {
        const u = lit / 0.52;
        cr = leafShadow[0] * (1 - u) + leafMid[0] * u;
        cg = leafShadow[1] * (1 - u) + leafMid[1] * u;
        cb = leafShadow[2] * (1 - u) + leafMid[2] * u;
      } else {
        const u = (lit - 0.52) / 0.48;
        cr = leafMid[0] * (1 - u) + leafSun[0] * u;
        cg = leafMid[1] * (1 - u) + leafSun[1] * u;
        cb = leafMid[2] * (1 - u) + leafSun[2] * u;
      }

      // Flattened translucent anisotropic leaf surfels calibrated to macro botanical specimens
      const leafBase = spread * (0.14 + 0.07 * (1 - frac));
      const s0 = leafBase * 0.26;
      const s1 = leafBase * (isConifer ? 0.62 : 0.92);
      const s2 = leafBase * (isConifer ? 1.85 : 1.55);
      const alpha = 0.68 + 0.24 * lit;
      raw.push(surfelAlongAxis(px, py, pz, dirX, dirY, dirZ, s0, s1, s2, cr, cg, cb, alpha));
    }
  };

  // 1. Grounded moss / soil pad & flared root buttresses at base (y = -1.06)
  const baseY = -1.06;
  for (let i = 0; i < 16; i++) {
    const a = i * PMM_GOLDEN_ANGLE;
    const r = 0.14 + 0.42 * Math.sqrt((i + 0.5) / 16);
    const mx = Math.cos(a) * r;
    const mz = Math.sin(a) * r;
    const fade = 1 - r / 0.62;
    raw.push(
      surfelAlongAxis(
        mx, baseY - 0.02, mz,
        Math.cos(a), 0.03, Math.sin(a),
        0.022, 0.11, 0.15,
        0.10 + 0.08 * fade, 0.15 + 0.10 * fade, 0.08 + 0.04 * fade,
        0.48 + 0.22 * fade
      )
    );
  }
  for (let b = 0; b < 5; b++) {
    const a = b * ((2 * Math.PI) / 5) + 0.22;
    const rx = Math.cos(a) * 0.28;
    const rz = Math.sin(a) * 0.28;
    emitBarkSeg(0, baseY + 0.18, 0, rx, baseY - 0.01, rz, 0.068, 0.024, 3);
  }

  interface Tip { x: number; y: number; z: number; spread: number; tier: number; }
  const tips: Tip[] = [];

  if (isConifer) {
    // Central tapered conifer trunk from baseY to +1.15 with 7 golden-angle bough whorls
    emitBarkSeg(0, baseY, 0, 0.02, 0.05, -0.01, 0.095, 0.052, 12);
    emitBarkSeg(0.02, 0.05, -0.01, 0.0, 1.12, 0.0, 0.052, 0.014, 10);

    const whorls = 7;
    for (let w = 0; w < whorls; w++) {
      const t = w / (whorls - 1); // 0 = bottom, 1 = top spire
      const y = -0.52 + t * 1.48;
      const boughLen = (0.78 - 0.62 * t) * (0.94 + 0.12 * rnd());
      const branches = t > 0.75 ? 4 : 5;
      for (let k = 0; k < branches; k++) {
        const az = w * PMM_GOLDEN_ANGLE + (k * 2 * Math.PI) / branches + (rnd() - 0.5) * 0.2;
        const ex = Math.cos(az) * boughLen;
        const ey = y - (1 - t) * 0.14 + t * 0.09;
        const ez = Math.sin(az) * boughLen;
        const rStart = 0.032 * (1 - 0.55 * t);
        emitBarkSeg(0, y, 0, ex, ey, ez, rStart, rStart * 0.35, 3);
        tips.push({ x: ex * 0.72, y: (y + ey) * 0.5 + 0.04, z: ez * 0.72, spread: 0.26 * (1 - 0.45 * t), tier: t });
        tips.push({ x: ex, y: ey + 0.03, z: ez, spread: 0.23 * (1 - 0.5 * t), tier: t });
      }
    }
    tips.push({ x: 0, y: 1.15, z: 0, spread: 0.16, tier: 1.0 });
  } else {
    // Broadleaf organic S-curved trunk splitting at y = -0.16 into Murray's-law recursive limbs
    emitBarkSeg(0, baseY, 0, -0.03, -0.58, 0.02, 0.105, 0.084, 8);
    emitBarkSeg(-0.03, -0.58, 0.02, 0.01, -0.16, -0.01, 0.084, 0.072, 8);

    const growLimb = (
      x0: number, y0: number, z0: number,
      dx: number, dy: number, dz: number,
      len: number,
      rad: number,
      depth: number
    ) => {
      const dLen = Math.hypot(dx, dy, dz) || 1;
      const ux = dx / dLen, uy = dy / dLen, uz = dz / dLen;
      const x1 = x0 + ux * len;
      const y1 = y0 + uy * len;
      const z1 = z0 + uz * len;
      const rEnd = rad * 0.74;
      emitBarkSeg(x0, y0, z0, x1, y1, z1, rad, rEnd, depth === 0 ? 6 : depth === 1 ? 4 : 3);

      if (depth >= 2) {
        const tier = Math.max(0, Math.min(1, (y1 + 0.1) / 1.15));
        tips.push({ x: x1, y: y1 + 0.05, z: z1, spread: 0.28 + 0.08 * rnd(), tier });
        return;
      }

      // Mid-limb foliage accent at depth 1 for fuller inner crown volume
      if (depth === 1) {
        const tier = Math.max(0, Math.min(1, (y1 + 0.1) / 1.15));
        tips.push({ x: x1, y: y1 + 0.06, z: z1, spread: 0.24, tier: tier * 0.8 });
      }

      // Murray's law: r_parent^3 = sum r_child^3 (2 or 3 children)
      const nKids = depth === 0 ? 3 : 2;
      const wBase = 1 / nKids;
      for (let k = 0; k < nKids; k++) {
        const az = (depth * 3 + k) * PMM_GOLDEN_ANGLE + x1 * 2.1 + z1 * 1.9 + (rnd() - 0.5) * 0.35;
        const spreadAngle = depth === 0 ? 0.52 + 0.14 * rnd() : 0.44 + 0.16 * rnd();
        const photoY = isWillow ? -0.18 * depth : 0.34;
        const cx = ux * 0.56 + Math.cos(az) * Math.sin(spreadAngle) * 0.72;
        const cy = uy * 0.58 + Math.cos(spreadAngle) * 0.42 + photoY;
        const cz = uz * 0.56 + Math.sin(az) * Math.sin(spreadAngle) * 0.72;
        // Exact Murray cube-root radius conservation
        const share = wBase * (0.85 + 0.3 * rnd());
        const rChild = rEnd * Math.cbrt(share);
        const lChild = len * (0.68 + 0.10 * rnd());
        growLimb(x1, y1, z1, cx, cy, cz, lChild, rChild, depth + 1);
      }
    };

    const primaryCount = 4;
    const rTrunkTop = 0.072;
    const rPrimary = rTrunkTop * Math.cbrt(1 / primaryCount);
    for (let i = 0; i < primaryCount; i++) {
      const az = i * PMM_GOLDEN_ANGLE + 0.45;
      const tilt = i === 0 ? 0.28 : 0.50 + 0.08 * (i % 2);
      const dx = Math.cos(az) * Math.sin(tilt);
      const dy = Math.cos(tilt) + 0.28;
      const dz = Math.sin(az) * Math.sin(tilt);
      growLimb(0.01, -0.16, -0.01, dx, dy, dz, 0.50 + 0.06 * rnd(), rPrimary, 0);
    }
  }

  // Distribute remaining surfel budget evenly across all crown tips (strictly <= OPTICS_CAVITY_MAX_SPLATS)
  const remaining = Math.max(0, OPTICS_CAVITY_MAX_SPLATS - 4 - raw.length);
  const perTip = Math.max(4, Math.floor(remaining / Math.max(1, tips.length)));
  for (const tip of tips) {
    emitCanopyCluster(tip.x, tip.y, tip.z, tip.spread, perTip, tip.tier);
  }

  return packRawSurfelsToSspl(raw);
}

export interface MobiusStripOptions {
  readonly majorRadius?: number;
  readonly halfWidth?: number;
  readonly halfTwists?: number;
}

/**
 * Constructs a living 3D non-orientable Möbius half-twist band as anisotropic Gaussian surfels:
 *   r(u, v) = ((R + v cos(k u / 2)) cos u, v sin(k u / 2), (R + v cos(k u / 2)) sin u)
 * tilted gracefully in 3D so the single continuous boundary loop (4*pi circuit) and Z/2Z
 * normal inversion are immediately legible across the obsidian viewport.
 */
export function buildMobiusStripSsplFixture(opts: MobiusStripOptions = {}): SsplMacroSplatFixture {
  const R = opts.majorRadius ?? 0.78;
  const W = opts.halfWidth ?? 0.30;
  const k = opts.halfTwists ?? 1;
  const a = 0.5 * k;

  // 72 stations around u in [0, 2*pi) x 9 cross-strip ribbons (648 surfels <= 768 budget)
  const nU = 72;
  const nV = 9;
  const raw: RawSsplSurfel[] = [];

  // Gentle 3D presentation tilt (~26 deg around X) so the half-twist reads immediately head-on
  const tilt = 0.46;
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const sunX = 0.45, sunY = 0.72, sunZ = 0.52;

  for (let iu = 0; iu < nU; iu++) {
    const u = (iu / nU) * 2 * Math.PI;
    const cu = Math.cos(u), su = Math.sin(u);
    const ca = Math.cos(a * u), sa = Math.sin(a * u);

    for (let iv = 0; iv < nV; iv++) {
      const sNorm = (iv / (nV - 1)) * 2 - 1; // [-1, +1] across width
      const v = sNorm * W;
      const rho = R + v * ca;

      // Parametric point in (X, Y, Z) with strip standing cleanly around Y axis
      const px0 = rho * cu;
      const py0 = v * sa;
      const pz0 = rho * su;

      // Apply presentation tilt around X
      const wx = px0;
      const wy = py0 * ct - pz0 * st;
      const wz = py0 * st + pz0 * ct;

      // Exact tangent vectors r_u and r_v
      const drho = -a * v * sa;
      const rux0 = drho * cu - rho * su;
      const ruy0 = a * v * ca;
      const ruz0 = drho * su + rho * cu;
      const rux = rux0;
      const ruy = ruy0 * ct - ruz0 * st;
      const ruz = ruy0 * st + ruz0 * ct;

      const rvx0 = ca * cu;
      const rvy0 = sa;
      const rvz0 = ca * su;
      const rvx = rvx0;
      const rvy = rvy0 * ct - rvz0 * st;
      const rvz = rvy0 * st + rvz0 * ct;

      // Unit frame (tU, tV, n) for crisp flattened ribbon surfels
      const lu = Math.hypot(rux, ruy, ruz) || 1;
      const tx = rux / lu, ty = ruy / lu, tz = ruz / lu;
      let bx = rvx, by = rvy, bz = rvz;
      const dotTV = bx * tx + by * ty + bz * tz;
      bx -= dotTV * tx; by -= dotTV * ty; bz -= dotTV * tz;
      const lb = Math.hypot(bx, by, bz) || 1;
      bx /= lb; by /= lb; bz /= lb;
      const nx = by * tz - bz * ty;
      const ny = bz * tx - bx * tz;
      const nz = bx * ty - by * tx;

      // Two-sided illumination: |n . sun| so the single non-orientable surface catches light seamlessly across the twist
      const ndotl = Math.abs(nx * sunX + ny * sunY + nz * sunZ);
      const rim = Math.pow(1 - Math.min(1, Math.abs(nz)), 1.6);
      const isEdge = iv === 0 || iv === nV - 1;
      const phaseHue = 0.5 + 0.5 * Math.cos(u * 0.5);

      let r: number, g: number, b: number, alpha: number;
      if (isEdge) {
        // Luminous continuous single-boundary rim tracing the 4*pi Möbius edge in warm titanium-gold
        r = 0.86 + 0.14 * ndotl;
        g = 0.68 + 0.22 * ndotl;
        b = 0.42 + 0.24 * ndotl;
        alpha = 0.96;
      } else {
        // Cool metallic obsidian-silver interior with subtle phase shift across the half-twist
        const lit = 0.26 + 0.56 * ndotl + 0.22 * rim;
        r = Math.min(1, (0.44 + 0.14 * phaseHue) * lit);
        g = Math.min(1, (0.56 + 0.08 * phaseHue) * lit);
        b = Math.min(1, (0.68 - 0.08 * phaseHue) * lit);
        alpha = 0.88;
      }

      const duArc = (lu * 2 * Math.PI) / nU;
      const dvArc = (2 * W) / (nV - 1);
      const sN = isEdge ? 0.015 : 0.012;
      const sV = dvArc * (isEdge ? 0.55 : 0.72);
      const sU = duArc * 0.82;

      const q = rotMat3ToQuat(nx, bx, tx, -ny, -by, -ty, nz, bz, tz);
      const c255 = (val: number) => Math.max(0, Math.min(255, Math.round(val * 255)));
      raw.push({
        x: wx,
        y: -wy,
        z: wz,
        s: [sN, sV, sU],
        q,
        r8: c255(r),
        g8: c255(g),
        b8: c255(b),
        a8: c255(alpha),
        hkey: 0n,
      });
    }
  }

  return packRawSurfelsToSspl(raw);
}

const MOBIUS_MORPHOLOGY_RE =
  /\b(?:m[oö]bius(?:\s+strip|\s+band)?|half[-\s]?twist|non[-\s]?orientable|one[-\s]?sided\s+(?:strip|band|surface|loop)|stiefel[-\s]?whitney|torsion\s+ring)\b/i;

const TREE_MORPHOLOGY_RE =
  /\b(tree|trees|oak|maple|birch|aspen|willow|cedar|pine|redwood|spruce|fir|evergreen|bonsai|cherry\s*blossom|sakura|forest|grove|woods|canopy|sapling|bough|foliage)\b/i;

const MACRO_MORPHOLOGY_RE =
  /\b(m[oö]bius(?:\s+strip|\s+band)?|half[-\s]?twist|non[-\s]?orientable|one[-\s]?sided\s+(?:strip|band|surface|loop)|stiefel[-\s]?whitney|torsion\s+ring|tree|trees|oak|maple|birch|aspen|willow|cedar|pine|redwood|spruce|fir|evergreen|bonsai|cherry\s*blossom|sakura|forest|grove|woods|canopy|sapling|daisy|daisies|sunflower|lotus|flower|floral|blossom|petal|petals|phyllotaxis|fibonacci\s+spiral|pine\s*cone|pinecone|succulent|rosette|botanical|anemone|coral|fern|seed\s*head|poppy\s*seed|macro\s*(?:splat|surfel|morphology)|anisotropic\s+surfel|ewa\s+splat|gaussian\s+splat)\b/i;

const MACRO_MORPHOLOGY_OPS = new Set([
  'op_c91_phyllotaxis_macro_morphology',
  'op_c91_anisotropic_gaussian_ewa_optics',
  'c91-phyllotaxis-macro-morphology',
  'c91-anisotropic-gaussian-ewa-optics',
]);

const CS_DATA_STRUCT_TREE_RE =
  /\b(?:binary|red[- ]?black|avl|b[- ]?tree|merkle|syntax|parse|decision|spanning|gomory[- ]?hu|suffix|segment|fenwick|kd|quad|oct|trie|heap|c11|rust|python|typescript|javascript|algorithm|code|function|struct)\b/i;

/**
 * Returns true when an open utterance calls for living botanical / organic anisotropic surfel
 * synthesis (Cycle 91/92 Mode 3 constructible morphology instead of static asset playback).
 */
export function isMacroMorphologyQuery(prompt: string, matchedOperators: readonly string[] = []): boolean {
  if (CS_DATA_STRUCT_TREE_RE.test(prompt)) return false;
  if (MACRO_MORPHOLOGY_RE.test(prompt)) return true;
  if (matchedOperators.length > 0 && MACRO_MORPHOLOGY_OPS.has(matchedOperators[0])) return true;
  return false;
}

export interface MacroMorphologySynthesis extends SsplMacroSplatFixture {
  readonly title: string;
  readonly lawLine: string;
  readonly dome: number;
  readonly flat: number;
  readonly elong: number;
}

/**
 * Synthesizes a deterministic Mode 3 anisotropic Gaussian surfel plate directly from an open
 * botanical/organic utterance. Trees construct 3D Murray's-law vascular branching + backlit
 * phyllotaxis foliage crowns; floral/rosette prompts construct golden-angle Vogel phyllotaxis
 * domes calibrated to macro-splat covariance moments. Emits both the binary `SSPL` Hilbert-48
 * plate (for `softspace_optics.wasm`) and the 16-float/splat GPU VRAM slab (for `WebGpuOpticsCavity`).
 */
export function synthesizeMacroMorphologySspl(prompt: string): MacroMorphologySynthesis {
  const clean = prompt.trim();
  let h = 0x811c9dc5 >>> 0;
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  const u0 = ((h >>> 0) & 0xff) / 255;
  const u1 = ((h >>> 8) & 0xff) / 255;
  const u2 = ((h >>> 16) & 0xff) / 255;

  const isCone = /\b(pine\s*cone|pinecone|succulent|rosette|artichoke)\b/i.test(clean);
  if (MOBIUS_MORPHOLOGY_RE.test(clean)) {
    const twists = /\b(triple|three|3)[-\s]?half/i.test(clean) ? 3 : 1;
    const fixture = buildMobiusStripSsplFixture({ majorRadius: 0.78, halfWidth: 0.30, halfTwists: twists });
    return {
      ...fixture,
      title: clean.length > 0 ? clean.slice(0, 48) : 'Möbius Half-Twist Band',
      lawLine: 'One half-twist joins two rings into one side.',
      dome: 0.5,
      flat: 5.0,
      elong: 6.0,
    };
  }
  if (!isCone && TREE_MORPHOLOGY_RE.test(clean)) {
    const species: VascularTreeOptions['species'] =
      /\b(pine|cedar|redwood|spruce|fir|evergreen)\b/i.test(clean) ? 'conifer' :
      /\b(maple|autumn|fall)\b/i.test(clean) ? 'autumn' :
      /\b(cherry|sakura|blossom)\b/i.test(clean) ? 'blossom' :
      /\b(willow|weeping)\b/i.test(clean) ? 'willow' :
      /\b(birch|aspen)\b/i.test(clean) ? 'birch' :
      'broadleaf';
    const fixture = buildVascularTreeSsplFixture({ seed: h, species });
    return {
      ...fixture,
      title: clean.length > 0 ? clean.slice(0, 48) : 'Vascular Branching Tree',
      lawLine: "Murray's law branches living form.",
      dome: 0.65,
      flat: 3.4,
      elong: 6.2,
    };
  }

  const isFlatPetal = /\b(daisy|daisies|sunflower|lotus|petal|flower|blossom)\b/i.test(clean);

  const count = isCone ? 377 : isFlatPetal ? 233 : Math.round(144 + u0 * 144);
  const dome = isCone ? 0.68 : isFlatPetal ? 0.28 + u1 * 0.16 : 0.34 + u1 * 0.26;
  const flat = isFlatPetal ? 3.8 + u2 * 1.4 : 3.0 + u2 * 1.6;
  const elong = isFlatPetal ? 9.5 + u0 * 5.0 : 7.5 + u0 * 4.5;

  const fixture = buildPhyllotaxisSsplFixture({
    count,
    radius: 1.0,
    dome,
    divAngle: PMM_GOLDEN_ANGLE,
    flat,
    elong,
  });
  return {
    ...fixture,
    title: clean.length > 0 ? clean.slice(0, 48) : 'Golden-Angle Phyllotaxis',
    lawLine: 'Golden angle packs living forms evenly.',
    dome,
    flat,
    elong,
  };
}

// ============================================================================
// Bare-Metal GPU-softspace WGSL Optical Compute & Present Shaders (INV-003)
// ============================================================================

/**
 * Pure GPU-softspace WGSL optical compute kernel.
 *
 * Strictly obeys INV-003 optimal trust-seam framing:
 *   - Bare-metal optical raytracing in VRAM across all 4 softspace modes aligned with
 *     `native/softspace_optics_wasm.c`:
 *       mode 0 = sovereign stillness meniscus lens (cymatic U(32) facets + Cauchy dispersion)
 *       mode 1 = 3D revolved glass vessel / continuous physical matter + horizon lensing
 *       mode 2 = universal crystal field bytecode (96-float analytical SDF world)
 *       mode 3 = Cycle 91 EWA anisotropic Gaussian macro-splats + phyllotaxis morphology (SSPL)
 *   - 32x32 Hilbert-ordered N2 dirty-tile dispatch (`dirtyTileSchedule` at binding 6):
 *       * full redraw writes pixels and accumulates fresh 16-shard digest
 *       * partial dirty-tile redraw updates only dirty Hilbert tiles and applies exact
 *         modular u32 delta `(newDigest - oldDigest)` to `shardDigests[0..15]` so full-plate
 *         INV-003 sealing remains bit-identical to a full render
 *   - Zero per-pixel Pass-H / INV-015 M1 swirl encoding or per-pixel crypto inside the shader.
 *   - Workgroup-reduced 16-shard optical digest (`shardDigests[0..15]`, 64 B total) computed in
 *     uniform control flow for coarse INV-003 HWM1-ORACLE frame-boundary sealing.
 */
export const SOFTSPACE_OPTICS_WGSL = /* wgsl */ `
const SS_PI: f32 = 3.141592653589793;
const SS_TWO_PI: f32 = 6.283185307179586;
const SS_INV_2PI: f32 = 0.15915494309189534;
const SS_GOLDEN_ANGLE: f32 = 2.3999632297286533;
const SS_FLOOR_R: f32 = 1.95;
const SS_AP_FLAT: f32 = 0.70;
const SS_AP_INV_BAND: f32 = 1.9607843137254901; // 1 / (1 - 0.70^2)
const SS_N_GLASS: f32 = 1.50;
const SS_TILE_SIZE: u32 = 32u;
const SS_SPLAT_MAX: u32 = 768u;
const SS_SPLAT_STRIDE: u32 = 16u;

// 64-float flat uniform block (16 x vec4<f32> = 256 B, WGSL 16-byte uniform alignment)
@group(0) @binding(0) var<uniform> uBlocks: array<vec4<f32>, 16>;
// Mode 1: 2048 parcels x 6 floats; Mode 3: up to 768 EWA macro-splats x 16 floats (49,152 B)
@group(0) @binding(1) var<storage, read> entities: array<f32>;
// 32x32 wave lattice: field[1024], mom[1024]
@group(0) @binding(2) var<storage, read> lattice: array<i32>;
// 96 floats: amps[32], phases[32], acoustic[32] or crystalField96
@group(0) @binding(3) var<storage, read> harmonics: array<f32>;
// VRAM-resident packed RGBA8888 output plate (0xff000000 | (b << 16) | (g << 8) | r)
@group(0) @binding(4) var<storage, read_write> rgbaPlate: array<u32>;
// 16-shard GPU-reduced optical digest (64 B total) for INV-003 HWM1-ORACLE boundary commits
@group(0) @binding(5) var<storage, read_write> shardDigests: array<atomic<u32>, 16>;
// Hilbert N2 dirty-tile schedule: [flags, dirtyCount, maskWords, ...bitmask, ...(tileXY, rank)]
@group(0) @binding(6) var<storage, read> dirtyTileSchedule: array<u32>;

var<workgroup> wgDigest: atomic<u32>;
// Workgroup-tiled Mode 3 projected EWA Gaussian batch cache (3,328 B <= 4 KiB)
var<workgroup> wgSpPosRad: array<vec4<f32>, 64>;
var<workgroup> wgSpConic: array<vec4<f32>, 64>;
var<workgroup> wgSpCol: array<vec4<f32>, 64>;
var<workgroup> wgSpKey: array<u32, 64>;

fn uSlot(idx: u32) -> f32 {
  let v = uBlocks[idx >> 2u];
  let lane = idx & 3u;
  if (lane == 0u) { return v.x; }
  if (lane == 1u) { return v.y; }
  if (lane == 2u) { return v.z; }
  return v.w;
}

fn sat(x: f32) -> f32 {
  return clamp(x, 0.0, 1.0);
}

// Direction-safe cubic Hermite ramp matching ss_ramp(a, b, x) in softspace_optics_wasm.c
// (WGSL smoothstep is undefined when edge0 >= edge1).
fn ssRamp(a: f32, b: f32, x: f32) -> f32 {
  let v = sat((x - a) / (b - a));
  return v * v * (3.0 - 2.0 * v);
}

fn peak(x: f32, w: f32) -> f32 {
  let d = x / max(w, 1e-4);
  return 1.0 / (1.0 + d * d);
}

fn ssSinTurns(turns: f32) -> f32 {
  let x = turns - floor(turns + 0.5);
  let y = 16.0 * x * (0.5 - abs(x));
  return y * (0.775 + 0.225 * abs(y));
}

fn ssSin(rad: f32) -> f32 {
  return ssSinTurns(rad * SS_INV_2PI);
}

fn ssCos(rad: f32) -> f32 {
  return ssSinTurns(rad * SS_INV_2PI + 0.25);
}

fn expMinus(x: f32) -> f32 {
  let u = max(x, 0.0);
  return 1.0 / (1.0 + u * (1.0 + u * (0.5 + u * (0.16666667 + u * 0.04166667))));
}

fn ssNorm(v: vec3<f32>) -> vec3<f32> {
  let l2 = dot(v, v);
  return v * inverseSqrt(max(l2, 1e-12));
}

fn fresnelDielectric(cosI: f32, etaRel: f32) -> f32 {
  let c = sat(cosI);
  let eta = max(etaRel, 1.01);
  let sinT2 = (1.0 - c * c) / (eta * eta);
  if (sinT2 >= 1.0) { return 1.0; }
  let t = sqrt(1.0 - sinT2);
  let rs = (c - eta * t) / (c + eta * t);
  let rp = (eta * c - t) / (eta * c + t);
  return 0.5 * (rs * rs + rp * rp);
}

fn refractRay(ray: vec3<f32>, n: vec3<f32>, eta: f32) -> vec3<f32> {
  let c = max(0.0, -dot(n, ray));
  let k = 1.0 - eta * eta * (1.0 - c * c);
  if (k <= 1e-6) {
    return reflect(ray, n);
  }
  return ray * eta + n * (eta * c - sqrt(k));
}

fn ssBox(x: f32, c: f32, hw: f32, invSoft: f32) -> f32 {
  let v = sat((hw - abs(x - c)) * invSoft + 0.5);
  return v * v * (3.0 - 2.0 * v);
}

// Exact gnomonic studio environment matching ss_studio_environment in softspace_optics_wasm.c
fn evalStudioEnv(d: vec3<f32>, rough: f32, skyGain: f32, mode: u32, pal0: vec3<f32>, pal1: vec3<f32>) -> vec3<f32> {
  let invSoft = 1.0 / (0.014 + 0.60 * max(0.0, rough));
  let sky = ssRamp(-0.05, 0.84, d.y);
  var col = mix(vec3<f32>(0.004, 0.011, 0.020), vec3<f32>(0.066, 0.100, 0.148), sky) * skyGain;
  let keyU = select(-0.55, -0.16, mode == 0u);
  let keyW = select(-0.45, -0.11, mode == 0u);

  if (d.y > 0.10) {
    let iy = 1.0 / d.y;
    let m = ssBox(d.x * iy, keyU, 0.46, invSoft) * ssBox(d.z * iy, keyW, 0.32, invSoft);
    col = col + vec3<f32>(2.70, 2.62, 2.48) * m;
  }
  if (d.z < -0.10) {
    let iz = -1.0 / d.z;
    let u = d.x * iz;
    let w = d.y * iz;
    let m = (ssBox(u, -0.52, 0.40, invSoft) + ssBox(u, 0.36, 0.34, invSoft)) * ssBox(w, 0.60, 0.075, invSoft);
    col = col + vec3<f32>(2.60, 3.10, 3.30) * m;
  }
  if (d.x < -0.10) {
    let ix = -1.0 / d.x;
    let u = d.z * ix;
    let w = d.y * ix;
    let m = (ssBox(u, -0.02, 0.20, invSoft) + ssBox(u, 0.52, 0.16, invSoft)) * ssBox(w, 0.40, 1.05, invSoft);
    col = col + vec3<f32>(
      2.30 * (0.55 + 0.45 * pal0.x),
      2.90 * (0.55 + 0.45 * pal0.y),
      3.30 * (0.55 + 0.45 * pal0.z)
    ) * m;
  } else if (d.x > 0.10) {
    let ix = 1.0 / d.x;
    let u = d.z * ix;
    let w = d.y * ix;
    let m = ssBox(u, 0.12, 0.25, invSoft * 0.5) * ssBox(w, 0.25, 0.85, invSoft * 0.5);
    col = col + vec3<f32>(
      1.30 * (0.60 + 0.40 * pal1.x),
      0.80 * (0.60 + 0.40 * pal1.y),
      0.36 * (0.60 + 0.40 * pal1.z)
    ) * m;
  }
  return col;
}

// Exact thin-film interference matching ss_thin_film / ss_film_tint in softspace_optics_wasm.c
fn filmTint(env: vec3<f32>, cosV: f32, waves: f32, strength: f32) -> vec3<f32> {
  if (strength <= 0.004) { return env; }
  let opd = waves * (0.42 + 0.58 * cosV);
  let f = vec3<f32>(
    0.5 + 0.5 * ssSinTurns(opd * 0.846 + 0.25),
    0.5 + 0.5 * ssSinTurns(opd + 0.25),
    0.5 + 0.5 * ssSinTurns(opd * 1.222 + 0.25)
  );
  return vec3<f32>(
    env.x * mix(1.0, 2.0 * f.x, strength),
    env.y * mix(1.0, 2.0 * f.y, strength),
    env.z * mix(1.0, 2.0 * f.z, strength)
  );
}

fn floorKey(r: f32) -> f32 {
  return 0.014 + 0.024 * peak(r, 0.92);
}

fn floorAo(r: f32, vesselOn: bool, vesselSeated: bool, vesselRb: f32) -> f32 {
  if (vesselOn) {
    if (!vesselSeated) { return 0.0; }
    let d = r - vesselRb;
    if (d <= 0.0) { return 0.46; }
    return 0.46 * peak(d, 0.055);
  }
  return 0.26 * peak(r, 0.52);
}

// Exact studio plinth floor matching ss_studio_floor / ss_plinth_radiance in softspace_optics_wasm.c
fn evalStudioFloor(
  eye: vec3<f32>,
  ray: vec3<f32>,
  mode: u32,
  pal0: vec3<f32>,
  pal1: vec3<f32>,
  vesselOn: bool,
  vesselSeated: bool,
  vesselRb: f32,
  vesselK: f32,
  vesselYto: f32
) -> vec3<f32> {
  if (ray.y >= -1e-4) {
    return vec3<f32>(0.0, 0.0, 0.0);
  }
  let t = -eye.y / ray.y;
  if (t <= 0.0 || t >= 18.0) {
    return vec3<f32>(0.0, 0.0, 0.0);
  }
  let px = eye.x + ray.x * t;
  let pz = eye.z + ray.z * t;
  let r2 = px * px + pz * pz;
  if (r2 >= SS_FLOOR_R * SS_FLOOR_R) {
    return vec3<f32>(0.0, 0.0, 0.0);
  }
  let r = sqrt(r2);
  let key = floorKey(r);
  let gx = abs(fract(px * 5.0 + 0.5) - 0.5);
  let gz = abs(fract(pz * 5.0 + 0.5) - 0.5);
  let grid = max(peak(gx, 0.012), peak(gz, 0.012));
  let lit = key * (1.0 - floorAo(r, vesselOn, vesselSeated, vesselRb)) * (1.0 - 0.12 * grid);
  var col = vec3<f32>(lit * 0.88, lit * 0.98, lit * 1.08);

  if (vesselOn && vesselSeated && r2 > vesselRb * vesselRb) {
    let dx = ray.x;
    let dy = -ray.y;
    let dz = ray.z;
    let A = dx * dx + dz * dz - vesselK * vesselK * dy * dy;
    let B = 2.0 * (px * dx + pz * dz - vesselK * vesselRb * dy);
    let C = r2 - vesselRb * vesselRb;
    let disc = B * B - 4.0 * A * C;
    if (disc > 0.0 && A > 1e-6) {
      let tm = (-B - sqrt(disc)) / (2.0 * A);
      let yq = tm * dy;
      if (tm > 0.0 && yq < 0.60 && yq < vesselYto) {
        let qx = px + dx * tm;
        let qz = pz + dz * tm;
        let iq = 1.0 / (sqrt(qx * qx + qz * qz) + 1e-9);
        let iw = inverseSqrt(1.0 + vesselK * vesselK);
        let ca = iw;
        let sa = vesselK * iw;
        let n = vec3<f32>(qx * iq * ca, -sa, qz * iq * ca);
        let rd = ssNorm(vec3<f32>(dx, dy, dz));
        let fg = fresnelDielectric(sat(-dot(rd, n)), SS_N_GLASS);
        let e = evalStudioEnv(reflect(rd, n), 0.42, 1.0, mode, pal0, pal1);
        let om = 1.0 - sat(rd.y);
        let fade = ssRamp(0.60, 0.0, yq) * (0.025 + 0.26 * om * om * om * om * om);
        col = col + vec3<f32>((e.x * fg + 0.008) * fade, (e.y * fg + 0.011) * fade, (e.z * fg + 0.014) * fade);
      }
    }
  }
  return col * ssRamp(1.95, 0.48, r);
}

fn shadeStillnessRay(eye: vec3<f32>, ray: vec3<f32>, pal0In: vec3<f32>, pal1In: vec3<f32>, pal2In: vec3<f32>) -> vec3<f32> {
  var pal0 = pal0In;
  var pal1 = pal1In;
  var pal2 = pal2In;
  if (pal0.x + pal0.y + pal0.z < 0.05) {
    pal0 = vec3<f32>(0.78, 0.90, 1.00);
    pal1 = vec3<f32>(0.97, 0.96, 0.93);
    pal2 = vec3<f32>(0.45, 0.78, 0.98);
  }

  let sym = select(12.0, uSlot(36u), uSlot(36u) >= 3.0);
  let rings = select(6.0, uSlot(37u), uSlot(37u) >= 3.0);
  let chiral = select(1.0, -1.0, uSlot(38u) < 0.0);
  let sharp = sat(uSlot(39u));
  let hPhase = uSlot(40u);
  let ior = select(1.62, uSlot(41u), uSlot(41u) > 1.1);
  let timeS = uSlot(3u);
  let pulse = 1.0 + uSlot(43u) * 0.40 + uSlot(42u) * 0.35;

  let ud = uSlot(44u);
  let spread = clamp(select(1.0, ud / 0.018, ud > 0.0), 0.4, 2.7);
  let lensDr = 0.026 * spread;
  let lensDb = 0.032 * spread;
  let ur = select(0.035, uSlot(45u), uSlot(45u) > 0.0);
  let uc = select(0.94, sat(uSlot(15u)), uSlot(15u) > 0.0);
  let skin = sat(ur + (1.0 - uc) * 0.16);
  let skinRef = 0.035 + (1.0 - 0.94) * 0.16;
  let lensRough = (skin - skinRef) * 1.6;
  let irid = sat(uSlot(46u));

  // Pre-summed U(32) harmonic wheel channels matching ss_opt_prepare_scene
  var hE1: f32 = 0.0;
  var hP0: f32 = 0.0;
  var hP1: f32 = 0.0;
  for (var k: u32 = 0u; k < 4u; k = k + 1u) {
    hP0 = hP0 + harmonics[32u + k];
    hP1 = hP1 + harmonics[36u + k];
    hE1 = hE1 + (harmonics[4u + k] + harmonics[68u + k] * 0.95);
  }
  hP0 = hP0 * 0.25;
  hP1 = hP1 * 0.25;
  hE1 = hE1 * 0.25;

  let bg = evalStudioFloor(eye, ray, 0u, pal0, pal1, false, false, 0.0, 0.0, 0.0);
  let oc = eye - vec3<f32>(0.0, 0.38, 0.0);
  let scO = vec3<f32>(oc.x, oc.y * 2.45, oc.z);
  let scD = vec3<f32>(ray.x, ray.y * 2.45, ray.z);
  let a = dot(scD, scD);
  let b = 2.0 * dot(scO, scD);
  let c = dot(scO, scO) - 0.78 * 0.78;
  let disc = b * b - 4.0 * a * c;
  if (disc <= 0.0) { return bg; }

  let sq = sqrt(disc);
  let t1 = (-b - sq) / (2.0 * a);
  let t2 = (-b + sq) / (2.0 * a);
  if (t1 <= 0.05) { return bg; }

  let hit = eye + ray * t1;
  let rXz = sqrt(hit.x * hit.x + hit.z * hit.z);
  let invR = 1.0 / (rXz + 1e-5);
  let cs = hit.x * invR;
  let sn = hit.z * invR;
  let ang = select(-1.0, 1.0, sn >= 0.0) * (1.0 - cs) * 1.5707963;
  let th = ang * chiral + hPhase;

  let cym1 = ssSin(rXz * rings * SS_PI * 1.55 - timeS * 0.44 + hP0);
  let cym2 = ssCos(sym * th + rXz * 7.5 + timeS * 0.26 * chiral + hP1);
  let facet = sharp * 0.16 * ssSin(sym * th + timeS * 0.14 * chiral);
  let waveSlope = (0.09 * cym1 + 0.06 * cym2 + facet) * pulse * ssRamp(0.80, 0.08, rXz);

  let baseN = ssNorm(vec3<f32>(hit.x, (hit.y - 0.38) * 6.0, hit.z));
  let n = ssNorm(vec3<f32>(baseN.x - cs * waveSlope, baseN.y, baseN.z - sn * waveSlope));
  let cosV = sat(-dot(n, ray));
  let F = fresnelDielectric(cosV, ior);

  let trR = refractRay(ray, n, 1.0 / max(1.05, ior - lensDr));
  let trG = refractRay(ray, n, 1.0 / ior);
  let trB = refractRay(ray, n, 1.0 / (ior + lensDb));
  let chord = max(0.05, (t2 - t1) * 0.85);
  let exitP = hit + trG * chord;

  let bgR = evalStudioFloor(exitP, trR, 0u, pal0, pal1, false, false, 0.0, 0.0, 0.0);
  let bgG = evalStudioFloor(exitP, trG, 0u, pal0, pal1, false, false, 0.0, 0.0, 0.0);
  let bgB = evalStudioFloor(exitP, trB, 0u, pal0, pal1, false, false, 0.0, 0.0, 0.0);
  var refr = vec3<f32>(bgR.x, bgG.y, bgB.z);
  refr = refr * vec3<f32>(
    expMinus((1.05 - pal0.x) * 0.42 * chord),
    expMinus((1.05 - pal0.y) * 0.42 * chord),
    expMinus((1.05 - pal0.z) * 0.42 * chord)
  );
  let eqRing = peak(rXz - 0.55, 0.020) * (0.14 + 0.22 * hE1) * pulse;
  refr = refr + pal2 * eqRing;

  let env = filmTint(
    evalStudioEnv(reflect(ray, n), 0.30 + (1.0 - sharp) * 0.08 + lensRough, 1.0, 0u, pal0, pal1),
    cosV,
    1.6 + 2.6 * rXz,
    0.5 * irid
  );
  let edgeFade = ssRamp(0.79, 0.64, rXz);
  return mix(bg, mix(refr, env, F), edgeFade);
}

// Revolved tapered glass vessel outer/inner frustum intersection matching ss_vessel_hit
struct VesselHit {
  hit: u32,
  tNear: f32,
  tFar: f32,
  n: vec3<f32>,
};

fn intersectTaperedVessel(o: vec3<f32>, d: vec3<f32>, rb: f32, k: f32, yHi: f32) -> VesselHit {
  var res: VesselHit;
  res.hit = 0u;
  res.tNear = 1e30;
  res.tFar = 0.0;
  res.n = vec3<f32>(0.0, 1.0, 0.0);

  let dd = d.x * d.x + d.z * d.z;
  let od = o.x * d.x + o.z * d.z;
  let oo = o.x * o.x + o.z * o.z;
  let A = dd - k * k * d.y * d.y;
  let rr = rb + k * o.y;
  let B = 2.0 * (od - k * rr * d.y);
  let C = oo - rr * rr;

  let iw = inverseSqrt(1.0 + k * k);
  let ca = iw;
  let sa = k * iw;

  if (abs(A) >= 1e-9) {
    let disc = B * B - 4.0 * A * C;
    if (disc >= 0.0) {
      let sq = sqrt(disc);
      let inv2A = 0.5 / A;
      let t0 = (-B - sq) * inv2A;
      let t1 = (-B + sq) * inv2A;
      if (t0 > 0.04) {
        let y0 = o.y + t0 * d.y;
        if (y0 >= 0.0 && y0 <= yHi) {
          res.hit = 1u;
          res.tNear = t0;
          res.tFar = max(t0 + 0.04, t1);
          let px = o.x + t0 * d.x;
          let pz = o.z + t0 * d.z;
          let ir = 1.0 / (sqrt(px * px + pz * pz) + 1e-9);
          res.n = ssNorm(vec3<f32>(px * ir * ca, -sa, pz * ir * ca));
        }
      }
      if (t1 > 0.04 && t1 < res.tNear) {
        let y1 = o.y + t1 * d.y;
        if (y1 >= 0.0 && y1 <= yHi) {
          res.hit = 1u;
          res.tNear = t1;
          res.tFar = max(t1 + 0.04, t0);
          let px = o.x + t1 * d.x;
          let pz = o.z + t1 * d.z;
          let ir = 1.0 / (sqrt(px * px + pz * pz) + 1e-9);
          res.n = ssNorm(vec3<f32>(px * ir * ca, -sa, pz * ir * ca));
        }
      }
    }
  }
  if (abs(d.y) > 1e-6) {
    let tBase = -o.y / d.y;
    if (tBase > 0.04 && tBase < res.tNear) {
      let bx = o.x + tBase * d.x;
      let bz = o.z + tBase * d.z;
      if (bx * bx + bz * bz <= rb * rb) {
        res.hit = 1u;
        res.tNear = tBase;
        res.n = vec3<f32>(0.0, -1.0, 0.0);
      }
    }
  }
  return res;
}

fn shadeWorldRay(eye: vec3<f32>, rayIn: vec3<f32>, pal0: vec3<f32>, pal1: vec3<f32>, pal2: vec3<f32>) -> vec3<f32> {
  var ray = rayIn;
  let horizR = uSlot(17u);
  if (horizR > 0.01) {
    let oc = eye - vec3<f32>(0.0, 0.50, 0.0);
    let b = dot(oc, ray);
    let c = dot(oc, oc) - horizR * horizR;
    let d2 = dot(oc, oc) - b * b;
    if (b < 0.0 && b * b - c > 0.0) {
      return vec3<f32>(0.0, 0.0, 0.0);
    }
    let impact = sqrt(max(0.001, d2));
    let closest = oc + ray * (-b);
    let bendAmt = (horizR * horizR * 0.42) / (impact * impact + 0.02);
    ray = ssNorm(ray - ssNorm(closest) * bendAmt);
  }

  let rawIor = uSlot(9u);
  let ior = select(1.333, clamp(rawIor, 1.03, 2.6), rawIor > 1.03);
  let metallic = sat(uSlot(10u));
  let emissive = sat(uSlot(11u));
  let absRgb = vec3<f32>(max(0.0, uSlot(12u)), max(0.0, uSlot(13u)), max(0.0, uSlot(14u)));
  let sigA = absRgb * 1.45;
  let sigS = 0.10 + 0.06 * min(4.0, (absRgb.x + absRgb.y + absRgb.z) * 0.33333334);
  let coh = sat(uSlot(15u));
  let rough = sat(uSlot(45u) + (1.0 - coh) * 0.16);
  let irid = sat(uSlot(46u));
  let shellOn = uSlot(18u) >= 0.5;
  let rb = clamp(select(0.05, uSlot(20u), uSlot(20u) > 0.05), 0.05, 4.0);
  let rr = clamp(select(0.05, uSlot(21u), uSlot(21u) > 0.05), 0.05, 4.0);
  let sHeight = clamp(select(0.10, uSlot(22u), uSlot(22u) > 0.10), 0.10, 6.0);
  let angle = select(0.0, uSlot(25u), abs(uSlot(25u)) < 3.2);
  let liftY = select(0.0, uSlot(26u), abs(uSlot(26u)) < 4.0);
  let cAng = ssCos(angle);
  let sAng = ssSin(angle);
  let gx = rb - cAng * rb;
  let gy = max(0.0, sAng * rb + liftY);
  let seated = shellOn && abs(angle) < 1e-4 && gy < 1e-4;
  let kWall = (rr - rb) / sHeight;
  let wall = clamp(select(0.006, uSlot(24u), uSlot(24u) > 0.006), 0.006, 0.45 * min(rb, rr));
  let iw = inverseSqrt(1.0 + kWall * kWall);
  let rho = 0.5 * wall * iw;
  let yTo = sHeight - rho * kWall * iw;
  let law = u32(max(0.0, floor(uSlot(8u) + 0.5)));
  let parcelCount = min(u32(max(0.0, uSlot(7u))), 2048u);

  var col = evalStudioFloor(eye, ray, 1u, pal0, pal1, shellOn, seated, rb, kWall, yTo);

  // Tapered revolved glass vessel intersection (outer frustum + Fresnel/refraction + Beer-Lambert interior)
  if (shellOn) {
    let ol = vec3<f32>(
      cAng * (eye.x - gx) - sAng * (eye.y - gy),
      sAng * (eye.x - gx) + cAng * (eye.y - gy),
      eye.z
    );
    let dl = vec3<f32>(cAng * ray.x - sAng * ray.y, sAng * ray.x + cAng * ray.y, ray.z);
    let vh = intersectTaperedVessel(ol, dl, rb, kWall, sHeight);
    if (vh.hit != 0u) {
      let nWorld = ssNorm(vec3<f32>(cAng * vh.n.x + sAng * vh.n.y, -sAng * vh.n.x + cAng * vh.n.y, vh.n.z));
      let hitP = eye + ray * vh.tNear;
      let faceN = select(nWorld, -nWorld, dot(nWorld, ray) > 0.0);
      let cosV = sat(-dot(faceN, ray));
      let F = fresnelDielectric(cosV, SS_N_GLASS);
      let refl = filmTint(evalStudioEnv(reflect(ray, faceN), 0.02 + rough * 0.15, 1.0, 1u, pal0, pal1), cosV, 2.0 + hitP.y * 2.5, irid * 0.4);
      let tr = ssNorm(refractRay(ray, faceN, 1.0 / ior));
      let chord = clamp(vh.tFar - vh.tNear, 0.04, 2.0 * max(rb, rr));
      let exitP = hitP + tr * chord;
      var behind = evalStudioFloor(exitP, tr, 1u, pal0, pal1, false, false, 0.0, 0.0, 0.0);
      if (tr.y >= 0.0) {
        behind = behind + evalStudioEnv(tr, 0.03, 0.35, 1u, pal0, pal1);
      }
      let stX = sigA.x + sigS;
      let stY = sigA.y + sigS;
      let stZ = sigA.z + sigS;
      let trX = expMinus(stX * chord * 0.55);
      let trY = expMinus(stY * chord * 0.55);
      let trZ = expMinus(stZ * chord * 0.55);
      let body = vec3<f32>(
        behind.x * trX + (sigS / stX) * (1.0 - trX) * 0.55 * pal0.x,
        behind.y * trY + (sigS / stY) * (1.0 - trY) * 0.55 * pal0.y,
        behind.z * trZ + (sigS / stZ) * (1.0 - trZ) * 0.55 * pal0.z
      ) * (1.0 - metallic * 0.85);
      col = mix(body, refl * mix(vec3<f32>(1.0), pal0, metallic), mix(F, 0.82, metallic));
    }
  }

  // Resident VRAM entity / wave lattice volumetric radiance accumulation
  var fieldAccum = 0.0;
  let splatR = max(0.04, uSlot(16u));
  let invR2 = 1.0 / (splatR * splatR * 2.2);
  for (var i: u32 = 0u; i < parcelCount; i = i + 1u) {
    let base = i * 6u;
    let pp = vec3<f32>(entities[base], entities[base + 1u], entities[base + 2u]);
    let rel = pp - eye;
    let proj = dot(rel, ray);
    if (proj > 0.05) {
      let closest = rel - ray * proj;
      let d2 = dot(closest, closest);
      fieldAccum = fieldAccum + expMinus(d2 * invR2) * 0.09;
    }
  }
  if (law == 2u) {
    let hitY = (0.32 - eye.y) / select(ray.y, -0.001, abs(ray.y) < 0.001);
    if (hitY > 0.05 && hitY < 10.0) {
      let wp = eye + ray * hitY;
      if (abs(wp.x) <= 1.05 && abs(wp.z) <= 1.05) {
        let lx = clamp(i32((wp.x + 1.05) / 2.10 * 31.0), 0, 31);
        let lz = clamp(i32((wp.z + 1.05) / 2.10 * 31.0), 0, 31);
        let hCell = f32(lattice[u32(lz * 32 + lx)]) * 9.5367432e-7 * 0.42;
        fieldAccum = fieldAccum + (0.28 + abs(hCell) * 2.2);
      }
    }
  }
  if (fieldAccum > 1e-4) {
    let w = sat(fieldAccum);
    let matterCol = mix(pal0, pal2, sat(w * 0.65)) * (0.26 + emissive * 0.85);
    col = mix(col, matterCol, w * 0.55);
  }

  if (horizR > 0.01) {
    let oc = eye - vec3<f32>(0.0, 0.50, 0.0);
    let b = dot(oc, ray);
    let impact = sqrt(max(0.0, dot(oc, oc) - b * b));
    let photonRing = peak(impact - horizR * 1.07, 0.020);
    col = col + pal1 * photonRing * 1.85;
  }
  return col;
}

// ============================================================================
// Mode 2: Exact Universal Crystal Field Bytecode (96-float harmonics[])
// ============================================================================

fn cfHash2(ix: i32, iz: i32) -> f32 {
  var h = bitcast<u32>(ix) * 374761393u + bitcast<u32>(iz) * 668265263u + 0x27d4eb2du;
  h = (h ^ (h >> 13u)) * 1274126177u;
  h = h ^ (h >> 16u);
  return f32(h >> 8u) * (1.0 / 16777216.0);
}

fn cfNoise2(x: f32, z: f32) -> f32 {
  let fxFloor = floor(x);
  let fzFloor = floor(z);
  let ix = i32(fxFloor);
  let iz = i32(fzFloor);
  let fx = x - fxFloor;
  let fz = z - fzFloor;
  let ux = fx * fx * (3.0 - 2.0 * fx);
  let uz = fz * fz * (3.0 - 2.0 * fz);
  let a = cfHash2(ix, iz);
  let b = cfHash2(ix + 1, iz);
  let c = cfHash2(ix, iz + 1);
  let d = cfHash2(ix + 1, iz + 1);
  return mix(mix(a, b, ux), mix(c, d, ux), uz);
}

fn cfFbm2(xIn: f32, zIn: f32, ridge: f32, octaves: u32) -> f32 {
  var x = xIn;
  var z = zIn;
  var sum: f32 = 0.0;
  var amp: f32 = 0.52;
  var freq: f32 = 1.0;
  for (var i: u32 = 0u; i < octaves; i = i + 1u) {
    var n = cfNoise2(x * freq, z * freq);
    if (ridge > 0.01) {
      let rn = 1.0 - abs(2.0 * n - 1.0);
      n = mix(n, rn * rn, ridge);
    }
    sum = sum + amp * n;
    let nx = 0.80 * x - 0.60 * z + 13.7;
    let nz = 0.60 * x + 0.80 * z + 7.3;
    x = nx;
    z = nz;
    freq = freq * 2.03;
    amp = amp * 0.49;
  }
  return sum;
}

fn cfTerrainH(x: f32, z: f32, timeS: f32, detailed: bool) -> f32 {
  if (harmonics[16u] < 0.5) { return -10.0; }
  let freq = select(0.30, harmonics[18u], harmonics[18u] > 0.01);
  let ridge = sat(harmonics[19u]);
  let amp2 = 2.0 * harmonics[17u];
  let ox = harmonics[47u] * 0.25;
  let oz = -(harmonics[47u] * 0.18);
  var h = (cfFbm2(x * freq + ox, z * freq + oz, ridge, select(2u, 4u, detailed)) - 0.46) * amp2;
  if (detailed) {
    let cov = sat(harmonics[26u]);
    if (cov > 0.05) {
      let ch = harmonics[27u];
      let wind = harmonics[28u];
      let wave = ssSin(x * 1.8 + z * 1.1 + timeS * (1.2 + wind * 0.9)) * 0.5 + 0.5;
      let tuft = cfNoise2(x * 6.5 + wave * 0.35, z * 6.5 - timeS * wind * 0.45);
      h = h + cov * ch * (0.35 + 0.65 * tuft);
    }
  }
  return h;
}

fn cfSmin(a: f32, b: f32, k: f32) -> f32 {
  if (k <= 0.0001) { return min(a, b); }
  let h = sat(0.5 + 0.5 * (b - a) / k);
  return mix(b, a, h) - k * h * (1.0 - h);
}

struct CfPrimEval {
  d: f32,
  mat: u32,
  hue: f32,
};

fn cfPrimsSdf(p: vec3<f32>, detailed: bool) -> CfPrimEval {
  var best: f32 = 1e6;
  var mat: u32 = 0u;
  var hue: f32 = 0.0;
  for (var i: u32 = 0u; i < 4u; i = i + 1u) {
    let o = 48u + i * 8u;
    let kind = i32(floor(harmonics[o] + 0.5));
    if (kind <= 0) { continue; }
    let sc = select(0.4, harmonics[o + 4u], harmonics[o + 4u] > 0.04);
    let sm = harmonics[o + 5u];
    let m6 = harmonics[o + 6u];
    let q = p - vec3<f32>(harmonics[o + 1u], harmonics[o + 2u], harmonics[o + 3u]);
    var d: f32 = 1e6;
    if (kind == 1) {
      var r = length(q) - sc;
      if (detailed && r < sc * 0.35 && m6 > 0.5 && m6 < 1.5) {
        r = r + (cfNoise2(q.x * 4.2 + q.y * 2.7, q.z * 4.2) - 0.5) * sc * 0.22;
      }
      d = r;
    } else if (kind == 2) {
      let a = abs(q) - vec3<f32>(sc * 1.4, sc * 0.65, sc * 0.85);
      let o3 = max(a, vec3<f32>(0.0));
      d = length(o3) + min(max(a.x, max(a.y, a.z)), 0.0) - 0.05;
    } else if (kind == 3) {
      let dr = sqrt(q.x * q.x + q.z * q.z) - sc;
      let dy = abs(q.y) - sc * 4.5;
      let o2 = max(vec2<f32>(dr, dy), vec2<f32>(0.0));
      d = length(o2) + min(max(dr, dy), 0.0);
    } else {
      let rXy = sqrt(q.x * q.x + q.y * q.y) - sc;
      d = sqrt(rXy * rXy + q.z * q.z) - sc * 0.16;
    }
    if (d < best) {
      mat = u32(max(0.0, floor(m6 + 0.5)));
      hue = harmonics[o + 7u];
    }
    best = cfSmin(best, d, sm);
  }
  return CfPrimEval(best, mat, hue);
}

fn cfSky(rd: vec3<f32>, timeS: f32, sunDir: vec3<f32>, sunCol: vec3<f32>) -> vec3<f32> {
  if (harmonics[0u] < 0.5) { return vec3<f32>(0.0, 0.0, 0.0); }
  let zenith = vec3<f32>(harmonics[4u], harmonics[5u], harmonics[6u]);
  let horizon = vec3<f32>(harmonics[7u], harmonics[8u], harmonics[9u]);
  let clCol = mix(horizon, vec3<f32>(0.95, 0.96, 0.98) + sunCol * 0.25, 0.65);

  let up = sat(rd.y);
  var col = mix(horizon, zenith, sqrt(up));
  let mu = max(0.0, dot(rd, sunDir));
  let mie = mu * mu;
  let mie4 = mie * mie;
  let disk = mie4 * mie4 * mie4 * mie4;
  col = col + sunCol * (mie4 * 0.24 + disk * 1.45);

  let cc = sat(harmonics[14u]);
  if (cc > 0.05 && rd.y > 0.03) {
    let invY = 1.0 / (rd.y + 0.12);
    let cu = rd.x * invY * 0.55 + timeS * 0.025;
    let cv = rd.z * invY * 0.55 - timeS * 0.015;
    let cn = cfFbm2(cu, cv, 0.0, 2u);
    let mask = ssRamp(0.46 - cc * 0.22, 0.82, cn) * sat(rd.y * 3.5);
    col = mix(col, clCol, mask * 0.62);
  }
  return col;
}

fn shadeCrystalFieldRay(eye: vec3<f32>, ray: vec3<f32>) -> vec3<f32> {
  let timeS = uSlot(3u);
  let sunDir = ssNorm(vec3<f32>(harmonics[1u], harmonics[2u], harmonics[3u]));
  let zenith = vec3<f32>(harmonics[4u], harmonics[5u], harmonics[6u]);
  let horizon = vec3<f32>(harmonics[7u], harmonics[8u], harmonics[9u]);
  let sunCol = vec3<f32>(harmonics[10u], harmonics[11u], harmonics[12u]);
  let fogK = harmonics[13u];
  let hasWater = harmonics[32u] > 0.5;
  let waterY = harmonics[33u];
  let expGain = select(1.0, harmonics[80u], harmonics[80u] > 0.1);

  let skyBg = cfSky(ray, timeS, sunDir, sunCol);
  let terCeil = harmonics[17u] * 1.25;
  var maxY = terCeil + harmonics[27u] + 0.25;
  for (var i: u32 = 0u; i < 4u; i = i + 1u) {
    let o = 48u + i * 8u;
    if (harmonics[o] > 0.5) {
      maxY = max(maxY, harmonics[o + 2u] + harmonics[o + 4u] * 1.6);
    }
  }
  if (ray.y > 0.22 && eye.y > maxY * 0.5) {
    return skyBg * expGain;
  }

  var t: f32 = 0.12;
  let tMax: f32 = 22.0;
  var tEnd: f32 = tMax;
  if (hasWater && ray.y < -0.001) {
    let tw0 = (waterY - eye.y) / ray.y;
    if (tw0 > 0.06 && tw0 + 0.05 < tEnd) { tEnd = tw0 + 0.05; }
  }

  var hitKind: u32 = 0u;
  var hitMat: u32 = 0u;
  var hitHue: f32 = 0.0;
  var tHit: f32 = tMax;
  var hitH0: f32 = 0.0;

  for (var step: u32 = 0u; step < 36u; step = step + 1u) {
    let p = eye + ray * t;
    if (p.y > maxY + 0.5 && ray.y >= 0.0) { break; }
    let dt = select(p.y - cfTerrainH(p.x, p.z, timeS, false), p.y - terCeil, p.y > terCeil + 0.35);
    let pr = cfPrimsSdf(p, false);
    let d = min(dt, pr.d);
    if (d < 0.015 * (1.0 + 0.10 * t)) {
      var lo = max(0.06, t - max(0.03, d * 0.6));
      var hi = t;
      for (var b: u32 = 0u; b < 3u; b = b + 1u) {
        let mid = 0.5 * (lo + hi);
        let pm = eye + ray * mid;
        let dtm = pm.y - cfTerrainH(pm.x, pm.z, timeS, true);
        let dpm = cfPrimsSdf(pm, true).d;
        if (min(dtm, dpm) < 0.0) { hi = mid; } else { lo = mid; }
      }
      tHit = hi;
      let pf = eye + ray * tHit;
      hitH0 = cfTerrainH(pf.x, pf.z, timeS, true);
      let dtf = pf.y - hitH0;
      let pfPr = cfPrimsSdf(pf, true);
      hitMat = pfPr.mat;
      hitHue = pfPr.hue;
      hitKind = select(1u, 2u, pfPr.d < dtf);
      break;
    }
    t = t + max(0.06, d * 0.68);
    if (t >= tEnd) { break; }
  }

  var hitWater = false;
  var tWater = tMax;
  if (hasWater && ray.y < -0.001) {
    let tw = (waterY - eye.y) / ray.y;
    if (tw > 0.06 && tw < tHit) {
      hitWater = true;
      tWater = tw;
    }
  }

  var col = skyBg;
  var tSurf = tMax;

  if (hitWater) {
    tSurf = tWater;
    let pw = eye + ray * tWater;
    let wfreq = select(4.2, harmonics[35u], harmonics[35u] > 0.1);
    let wamp = harmonics[34u];
    let w0 = ssSin(pw.x * wfreq + timeS * 1.9) * ssCos(pw.z * wfreq * 0.85 - timeS * 1.4);
    let w1 = ssSin((pw.x * 0.7 - pw.z * 0.7) * wfreq * 1.7 + timeS * 2.5);
    let nw = ssNorm(vec3<f32>(-(w0 * 0.6 + w1 * 0.4) * wamp * 1.8, 1.0, -(w0 * 0.4 - w1 * 0.6) * wamp * 1.8));
    let cosI = sat(-dot(ray, nw));
    let fres = fresnelDielectric(cosI, select(1.333, harmonics[36u], harmonics[36u] > 1.05));
    let refl = cfSky(reflect(ray, nw), timeS, sunDir, sunCol);
    let bedH = cfTerrainH(pw.x, pw.z, timeS, false);
    let depth = max(0.0, waterY - bedH);
    let ext = vec3<f32>(
      expMinus(depth * harmonics[37u] * 3.0),
      expMinus(depth * harmonics[38u] * 3.0),
      expMinus(depth * harmonics[39u] * 3.0)
    );
    let bedCol = vec3<f32>(harmonics[20u], harmonics[21u], harmonics[22u]);
    let deepTint = vec3<f32>(harmonics[40u], harmonics[41u], harmonics[42u]);
    let refr = mix(deepTint, bedCol, ext);
    let hvec = ssNorm(sunDir - ray);
    let nh = sat(dot(nw, hvec));
    var spec = nh * nh; spec = spec * spec; spec = spec * spec; spec = spec * spec; spec = spec * spec;
    col = mix(refr, refl, sat(fres * 1.15 + 0.08)) + sunCol * (spec * 1.45);
    let foam = (1.0 - sat(depth * 7.5)) * harmonics[43u];
    col = mix(col, vec3<f32>(0.92, 0.95, 0.96), foam * 0.55);
  } else if (hitKind > 0u) {
    tSurf = tHit;
    let p = eye + ray * tHit;
    let eps = 0.018 * (1.0 + 0.05 * tHit);
    var n: vec3<f32>;
    if (hitKind == 1u) {
      let hx = cfTerrainH(p.x + eps, p.z, timeS, true) - hitH0;
      let hz = cfTerrainH(p.x, p.z + eps, timeS, true) - hitH0;
      n = ssNorm(vec3<f32>(-hx, eps, -hz));
    } else {
      let dx = cfPrimsSdf(p + vec3<f32>(eps, 0.0, 0.0), true).d - cfPrimsSdf(p - vec3<f32>(eps, 0.0, 0.0), true).d;
      let dy = cfPrimsSdf(p + vec3<f32>(0.0, eps, 0.0), true).d - cfPrimsSdf(p - vec3<f32>(0.0, eps, 0.0), true).d;
      let dz = cfPrimsSdf(p + vec3<f32>(0.0, 0.0, eps), true).d - cfPrimsSdf(p - vec3<f32>(0.0, 0.0, eps), true).d;
      n = ssNorm(vec3<f32>(dx, dy, dz));
    }

    let ndl = sat(dot(n, sunDir));
    var sh: f32 = 1.0;
    if (ndl > 0.0 && (hitKind == 1u || (hitMat != 2u && hitMat != 4u))) {
      var ts: f32 = 0.14;
      for (var s: u32 = 0u; s < 8u; s = s + 1u) {
        let ps = p + sunDir * ts;
        if (sunDir.y >= 0.0 && ps.y > maxY + 0.25 * ts) { break; }
        let dsT = ps.y - cfTerrainH(ps.x, ps.z, timeS, false);
        let dsP = cfPrimsSdf(ps, false).d;
        let ds = min(dsT, dsP);
        if (ds < 0.01) { sh = 0.18; break; }
        sh = min(sh, 0.18 + 0.82 * sat(4.2 * ds / ts));
        ts = ts + max(0.18, ds * 0.85);
        if (ts > 7.5) { break; }
      }
    }

    let ca = vec3<f32>(harmonics[20u], harmonics[21u], harmonics[22u]);
    let cb = vec3<f32>(harmonics[23u], harmonics[24u], harmonics[25u]);
    let skyOn = harmonics[0u] >= 0.5;
    let skyAvg = select(vec3<f32>(0.04, 0.05, 0.06), mix(horizon, zenith, 0.58) + sunCol * 0.04, skyOn);
    let gndBounce = mix(mix(ca, cb, 0.5) * 0.34, vec3<f32>(0.08, 0.10, 0.09), 0.35);
    let amb = max(vec3<f32>(0.02), mix(gndBounce, skyAvg, sat(n.y * 0.5 + 0.5)) * 0.52);

    if (hitKind == 1u) {
      let patchV = cfFbm2(p.x * 0.75, p.z * 0.75, 0.0, 2u);
      var alb = mix(ca, cb, sat(n.y * 0.65 + patchV * 0.55));
      let cov = sat(harmonics[26u]);
      if (cov > 0.15) {
        let wind = harmonics[28u];
        let gust = 0.5 + 0.5 * ssSin(p.x * 1.4 + p.z * 0.9 + timeS * (1.1 + wind * 0.8));
        alb = alb * (0.84 + 0.34 * gust);
        let fl = cfNoise2(p.x * 11.5 + 3.1, p.z * 11.5 - 2.7);
        let fThr = 0.93 - sat(harmonics[44u]) * 0.10;
        if (fl > fThr) {
          let flCol = vec3<f32>(harmonics[29u], harmonics[30u], harmonics[31u]);
          alb = mix(alb, flCol, ssRamp(fThr, fThr + 0.045, fl));
        }
      }
      col = alb * (amb + sunCol * (ndl * sh * 1.05));
    } else if (hitMat == 2u) {
      let cosV = sat(-dot(ray, n));
      let fr = fresnelDielectric(cosV, 1.52);
      let rSky = cfSky(reflect(ray, n), timeS, sunDir, sunCol);
      let tSky = cfSky(ssNorm(refractRay(ray, n, 1.0 / 1.52)), timeS, sunDir, sunCol);
      col = mix(tSky * 0.92, rSky, sat(fr + 0.12));
      if (harmonics[85u] > 0.05) {
        col = filmTint(col, cosV, 2.2 + hitHue * 2.0, harmonics[85u]);
      }
    } else if (hitMat == 4u) {
      let em = vec3<f32>(0.55 + 0.45 * ssCos(hitHue * 6.28), 0.72, 0.85 + 0.15 * ssSin(hitHue * 6.28));
      col = em * (1.35 + 0.4 * ndl);
    } else {
      let alb = select(
        vec3<f32>(0.56, 0.53, 0.48),
        vec3<f32>(0.10 + 0.08 * hitHue, 0.30 + 0.14 * hitHue, 0.09),
        hitMat == 1u
      );
      col = alb * (amb + sunCol * (ndl * sh * 1.1));
    }
  }

  if (fogK > 0.0005 && tSurf < tMax) {
    let fog = 1.0 - expMinus(tSurf * fogK);
    col = mix(col, skyBg, sat(fog));
  }
  return col * expGain;
}

/* Full-viewport edge-to-edge optical cavity (zero circular porthole mask) */
fn apertureWeight(dx: f32, dy: f32, apInvR2: f32) -> f32 {
  let _unused = (dx + dy) * apInvR2;
  return select(1.0, 1.0, _unused >= 0.0);
}

fn tonemapDitherByte(valIn: f32, ap: f32, dth: f32) -> u32 {
  let v0 = max(valIn, 0.0) * ap;
  let m = (v0 * (2.40 * v0 + 0.13)) / (v0 * (2.32 * v0 + 0.85) + 0.14);
  let s0 = sqrt(min(m, 1.0));
  let s = sat(s0 + dth * min(1.0, s0 * 24.0));
  return min(255u, u32(floor(s * 255.0 + 0.5)));
}

fn packOpticsPixel(x: u32, y: u32, hdr: vec3<f32>, ap: f32) -> u32 {
  var h1 = (x * 0x1f123bb5u) ^ (y * 0x5f356495u) ^ 0x9e3779b9u;
  h1 = (h1 ^ (h1 >> 15u)) * 0x85ebca6bu;
  h1 = h1 ^ (h1 >> 13u);
  var h2 = h1 * 0xc2b2ae35u;
  h2 = h2 ^ (h2 >> 16u);
  let dth = (f32(h1 & 0xffffu) - f32(h2 & 0xffffu)) * (0.75 / (255.0 * 65535.0));
  let r8 = tonemapDitherByte(hdr.x, ap, dth);
  let g8 = tonemapDitherByte(hdr.y, ap, dth);
  let b8 = tonemapDitherByte(hdr.z, ap, dth);
  return 0xff000000u | (b8 << 16u) | (g8 << 8u) | r8;
}

fn mixPixelDigest(x: u32, y: u32, rgba: u32) -> u32 {
  var h = (x * 0x9e3779b1u) ^ (y * 0x85ebca77u) ^ rgba;
  h = (h ^ (h >> 16u)) * 0x7feb352du;
  h = (h ^ (h >> 15u)) * 0x846ca68bu;
  return h ^ (h >> 16u);
}

struct Mode3Splat3D {
  pos: vec3<f32>,
  c0: vec3<f32>, // c00, c01, c02
  c1: vec3<f32>, // c11, c12, c22
  col: vec4<f32>, // r, g, b, alpha
};

// Cycle 91 procedural phyllotaxis botanical surfel generator (used when mode == 3 and uSlot(7) == 0)
fn synthPhyllotaxisSplat(idx: u32, totalCount: u32, timeS: f32, pal0: vec3<f32>, pal1: vec3<f32>) -> Mode3Splat3D {
  let nf = f32(max(16u, totalCount));
  let k = f32(idx);
  let radius: f32 = 1.0;
  let dome: f32 = 0.42;
  let c = radius / sqrt(nf);
  let rk = c * sqrt(k + 0.5);
  let th = k * SS_GOLDEN_ANGLE + timeS * 0.12;
  let ct = ssCos(th);
  let st = ssSin(th);
  let rn = rk / radius;
  let yk = dome * (1.0 - rn * rn) - 0.18;
  let dydr = -2.0 * dome * rk / (radius * radius);
  let n = ssNorm(vec3<f32>(-dydr * ct, 1.0, -dydr * st));
  let t = ssNorm(vec3<f32>(ct, dydr, st));
  let b = cross(n, t);
  let sBase = 0.28 * c;
  let whorlGain = 1.0 + 0.4 * rn * rn;
  let s0 = min(0.45, sBase);
  let s1 = min(0.45, sBase * 3.6);
  let s2 = min(0.45, sBase * 8.5 * whorlGain);
  let m0 = n * s0;
  let m1 = b * s1;
  let m2 = t * s2;
  let c00 = m0.x * m0.x + m1.x * m1.x + m2.x * m2.x;
  let c01 = m0.x * m0.y + m1.x * m1.y + m2.x * m2.y;
  let c02 = m0.x * m0.z + m1.x * m1.z + m2.x * m2.z;
  let c11 = m0.y * m0.y + m1.y * m1.y + m2.y * m2.y;
  let c12 = m0.y * m0.z + m1.y * m1.z + m2.y * m2.z;
  let c22 = m0.z * m0.z + m1.z * m1.z + m2.z * m2.z;
  let tCol = sat(rn * rn);
  let p0 = select(vec3<f32>(0.92, 0.68, 0.18), pal1, pal1.x + pal1.y + pal1.z > 0.05);
  let p1 = select(vec3<f32>(0.26, 0.84, 0.96), pal0, pal0.x + pal0.y + pal0.z > 0.05);
  let rgb = mix(p0, p1, tCol);
  let alpha = 0.88 - 0.14 * tCol;
  return Mode3Splat3D(
    vec3<f32>(rk * ct, yk, rk * st),
    vec3<f32>(c00, c01, c02),
    vec3<f32>(c11, c12, c22),
    vec4<f32>(rgb.x, rgb.y, rgb.z, alpha)
  );
}

fn loadMode3Splat(idx: u32, rawCount: u32, timeS: f32, pal0: vec3<f32>, pal1: vec3<f32>) -> Mode3Splat3D {
  if (rawCount == 0u) {
    return synthPhyllotaxisSplat(idx, 144u, timeS, pal0, pal1);
  }
  let o = idx * SS_SPLAT_STRIDE;
  return Mode3Splat3D(
    vec3<f32>(entities[o + 0u], entities[o + 1u], entities[o + 2u]),
    vec3<f32>(entities[o + 3u], entities[o + 4u], entities[o + 5u]),
    vec3<f32>(entities[o + 6u], entities[o + 7u], entities[o + 8u]),
    vec4<f32>(entities[o + 9u], entities[o + 10u], entities[o + 11u], entities[o + 12u])
  );
}

@compute @workgroup_size(8, 8, 1)
fn renderOpticsPlate(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
  @builtin(local_invocation_index) lidx: u32
) {
  let width = max(1u, u32(uSlot(1u)));
  let height = max(1u, u32(uSlot(2u)));

  if (lidx == 0u) {
    atomicStore(&wgDigest, 0u);
  }
  workgroupBarrier();

  let flags = dirtyTileSchedule[0u];
  let isPartial = (flags & 1u) != 0u;
  let dirtyCount = dirtyTileSchedule[1u];
  let maskWords = dirtyTileSchedule[2u];

  var tileActive = false;
  var tileX: u32 = 0u;
  var tileY: u32 = 0u;
  if (wid.z < dirtyCount) {
    let entryBase = 3u + maskWords + wid.z * 2u;
    let packedTile = dirtyTileSchedule[entryBase];
    let hilbertRank = dirtyTileSchedule[entryBase + 1u];
    let maskWordIdx = hilbertRank >> 5u;
    let maskBit = 1u << (hilbertRank & 31u);
    if (maskWordIdx < maskWords && (dirtyTileSchedule[3u + maskWordIdx] & maskBit) != 0u) {
      tileActive = true;
      tileX = packedTile & 0xffffu;
      tileY = packedTile >> 16u;
    }
  }

  let wgOriginX = tileX * SS_TILE_SIZE + wid.x * 8u;
  let wgOriginY = tileY * SS_TILE_SIZE + wid.y * 8u;
  let px = wgOriginX + lid.x;
  let py = wgOriginY + lid.y;
  let mode = u32(max(0.0, floor(uSlot(0u) + 0.5)));

  if (mode == 3u) {
    // Cycle 91 Mode 3: Workgroup-tiled EWA anisotropic Gaussian splats + phyllotaxis morphology
    let fw = f32(width);
    let fh = f32(height);
    let yaw = uSlot(4u);
    let pitch = uSlot(5u);
    let zoom = select(1.0, uSlot(6u), uSlot(6u) > 0.35);
    let cyaw = ssCos(yaw);
    let syaw = ssSin(yaw);
    let cp = ssCos(pitch);
    let sp = ssSin(pitch);
    let dist = 2.75 / zoom;
    let camTarget = vec3<f32>(0.0, 0.0, 0.0);
    let eye = vec3<f32>(camTarget.x + dist * syaw * cp, camTarget.y + dist * sp, camTarget.z + dist * cyaw * cp);
    let fwd = ssNorm(camTarget - eye);
    let right = ssNorm(vec3<f32>(-fwd.z, 0.0, fwd.x));
    let up = cross(right, fwd);
    let focal = 0.5 * min(fw, fh) / 0.55;
    let hw = 0.5 * fw;
    let hh = 0.5 * fh;
    let zNear: f32 = 0.15;
    let zFar: f32 = 16.0;
    let zScale: f32 = 65535.0 / (zFar - zNear);

    let rawCount = u32(max(0.0, floor(uSlot(7u) + 0.5)));
    let splatCount = select(min(rawCount, SS_SPLAT_MAX), 144u, rawCount == 0u);
    let timeS = uSlot(3u);
    let pal0 = vec3<f32>(uSlot(27u), uSlot(28u), uSlot(29u));
    let pal1 = vec3<f32>(uSlot(30u), uSlot(31u), uSlot(32u));

    let wgMinX = f32(wgOriginX);
    let wgMaxX = wgMinX + 7.0;
    let wgMinY = f32(wgOriginY);
    let wgMaxY = wgMinY + 7.0;

    let apRad = max(1.0, 0.5 * min(fw, fh) - 1.0);
    let apInvR2 = 1.0 / (apRad * apRad);
    let apDx = f32(px) + 0.5 - fw * 0.5;
    let apDy = f32(py) + 0.5 - fh * 0.5;
    let ap = apertureWeight(apDx, apDy, apInvR2);
    let pixelValid = tileActive && px < width && py < height && ap > 0.0;

    var hitKey: array<u32, 24>;
    var hitRgba: array<vec4<f32>, 24>;
    var hitCount: u32 = 0u;

    let batchCount = (splatCount + 63u) / 64u;
    for (var b: u32 = 0u; b < batchCount; b = b + 1u) {
      let sIdx = b * 64u + lidx;
      var activeFlag: f32 = 0.0;
      var sx: f32 = 0.0;
      var sy: f32 = 0.0;
      var rad: f32 = 0.0;
      var a00: f32 = 0.0;
      var a01: f32 = 0.0;
      var a11: f32 = 0.0;
      var sCol = vec4<f32>(0.0, 0.0, 0.0, 0.0);
      var sortKey: u32 = 0u;

      if (tileActive && sIdx < splatCount) {
        let sp3 = loadMode3Splat(sIdx, rawCount, timeS, pal0, pal1);
        if (sp3.col.w >= 0.025) {
          let rel = sp3.pos - eye;
          let vz = dot(rel, fwd);
          if (vz > zNear && vz < zFar) {
            let vx = dot(rel, right);
            let vy = dot(rel, up);
            let invz = focal / vz;
            sx = hw + vx * invz;
            sy = hh - vy * invz;
            if (sx >= -48.0 && sx <= fw + 48.0 && sy >= -48.0 && sy <= fh + 48.0) {
              let rVec = right * invz;
              let uVec = (-up) * invz;
              let sr = vec3<f32>(
                sp3.c0.x * rVec.x + sp3.c0.y * rVec.y + sp3.c0.z * rVec.z,
                sp3.c0.y * rVec.x + sp3.c1.x * rVec.y + sp3.c1.y * rVec.z,
                sp3.c0.z * rVec.x + sp3.c1.y * rVec.y + sp3.c1.z * rVec.z
              );
              let su = vec3<f32>(
                sp3.c0.x * uVec.x + sp3.c0.y * uVec.y + sp3.c0.z * uVec.z,
                sp3.c0.y * uVec.x + sp3.c1.x * uVec.y + sp3.c1.y * uVec.z,
                sp3.c0.z * uVec.x + sp3.c1.y * uVec.y + sp3.c1.z * uVec.z
              );
              let e00 = dot(rVec, sr) + 0.30;
              let e01 = dot(rVec, su);
              let e11 = dot(uVec, su) + 0.30;
              let det = e00 * e11 - e01 * e01;
              if (det > 1e-6) {
                let invDet = 1.0 / det;
                let mid = 0.5 * (e00 + e11);
                let disc = sqrt(max(0.0, mid * mid - det));
                let rawRad = 2.6 * sqrt(mid + disc);
                if (rawRad >= 0.35) {
                  rad = min(36.0, rawRad);
                  let bx0 = floor(sx - rad);
                  let bx1 = floor(sx + rad);
                  let by0 = floor(sy - rad);
                  let by1 = floor(sy + rad);
                  if (bx1 >= wgMinX && bx0 <= wgMaxX && by1 >= wgMinY && by0 <= wgMaxY) {
                    a00 = e11 * invDet;
                    a01 = -e01 * invDet;
                    a11 = e00 * invDet;
                    let qfDepth = clamp((zFar - vz) * zScale, 0.0, 65535.0);
                    let depthQ = u32(qfDepth);
                    sortKey = (depthQ << 12u) | (sIdx & 0xfffu);
                    sCol = sp3.col;
                    activeFlag = 1.0;
                  }
                }
              }
            }
          }
        }
      }

      wgSpPosRad[lidx] = vec4<f32>(sx, sy, rad, activeFlag);
      wgSpConic[lidx] = vec4<f32>(a00, a01, a11, 0.0);
      wgSpCol[lidx] = sCol;
      wgSpKey[lidx] = sortKey;

      workgroupBarrier();

      if (pixelValid) {
        let fpx = f32(px);
        let fpy = f32(py);
        let limit = min(64u, splatCount - b * 64u);
        for (var j: u32 = 0u; j < limit; j = j + 1u) {
          let pr = wgSpPosRad[j];
          if (pr.w < 0.5) { continue; }
          if (fpx < floor(pr.x - pr.z) || fpx > floor(pr.x + pr.z) ||
              fpy < floor(pr.y - pr.z) || fpy > floor(pr.y + pr.z)) {
            continue;
          }
          let dx = fpx - pr.x;
          let dy = fpy - pr.y;
          let cn = wgSpConic[j];
          let qf = cn.x * dx * dx + 2.0 * cn.y * dx * dy + cn.z * dy * dy;
          if (qf > 7.2) { continue; }
          let sc = wgSpCol[j];
          let a = sc.w * expMinus(0.5 * qf);
          if (a < 0.004) { continue; }
          let key = wgSpKey[j];
          if (hitCount < 24u) {
            var pos = hitCount;
            for (var m: u32 = 0u; m < 24u; m = m + 1u) {
              if (pos == 0u || hitKey[pos - 1u] <= key) { break; }
              hitKey[pos] = hitKey[pos - 1u];
              hitRgba[pos] = hitRgba[pos - 1u];
              pos = pos - 1u;
            }
            hitKey[pos] = key;
            hitRgba[pos] = vec4<f32>(sc.x, sc.y, sc.z, a);
            hitCount = hitCount + 1u;
          } else if (key > hitKey[0u]) {
            var pos: u32 = 0u;
            for (var m: u32 = 0u; m < 23u; m = m + 1u) {
              if (hitKey[pos + 1u] >= key) { break; }
              hitKey[pos] = hitKey[pos + 1u];
              hitRgba[pos] = hitRgba[pos + 1u];
              pos = pos + 1u;
            }
            hitKey[pos] = key;
            hitRgba[pos] = vec4<f32>(sc.x, sc.y, sc.z, a);
          }
        }
      }

      workgroupBarrier();
    }

    if (tileActive && px < width && py < height) {
      var packed: u32 = 0xff000000u;
      if (ap > 0.0) {
        var rgb = vec3<f32>(0.0, 0.0, 0.0);
        for (var k: u32 = 0u; k < hitCount; k = k + 1u) {
          let h = hitRgba[k];
          let oma = 1.0 - h.w;
          rgb = h.xyz * h.w + rgb * oma;
        }
        let rr = sat(rgb.x * ap);
        let gg = sat(rgb.y * ap);
        let bb = sat(rgb.z * ap);
        let r8 = min(255u, u32(floor(rr * 255.0 + 0.5)));
        let g8 = min(255u, u32(floor(gg * 255.0 + 0.5)));
        let b8 = min(255u, u32(floor(bb * 255.0 + 0.5)));
        packed = 0xff000000u | (b8 << 16u) | (g8 << 8u) | r8;
      }
      let pixIdx = py * width + px;
      let hNew = mixPixelDigest(px, py, packed);
      var hContrib = hNew;
      if (isPartial) {
        let oldPacked = rgbaPlate[pixIdx];
        let hOld = mixPixelDigest(px, py, oldPacked);
        hContrib = hNew - hOld;
      }
      rgbaPlate[pixIdx] = packed;
      atomicAdd(&wgDigest, hContrib);
    }
  } else if (tileActive && px < width && py < height) {
    let fw = f32(width);
    let fh = f32(height);
    let apRad = max(1.0, 0.5 * min(fw, fh) - 1.0);
    let apInvR2 = 1.0 / (apRad * apRad);
    let dx = f32(px) + 0.5 - fw * 0.5;
    let dy = f32(py) + 0.5 - fh * 0.5;
    let ap = apertureWeight(dx, dy, apInvR2);

    var packed: u32 = 0xff000000u;
    if (ap > 0.0) {
      var yaw = uSlot(4u);
      var pitch = uSlot(5u);
      var zoom = select(1.0, uSlot(6u), uSlot(6u) > 0.35);
      if (mode == 0u) {
        yaw = 0.22;
        pitch = 0.54;
        zoom = 1.08;
      }
      let cyaw = ssCos(yaw);
      let syaw = ssSin(yaw);
      let cp = ssCos(pitch);
      let sp = ssSin(pitch);
      let dist = 3.15 / zoom;
      var camTarget = vec3<f32>(0.0, select(0.48, 0.34, mode == 0u), 0.0);
      var eye = vec3<f32>(camTarget.x + dist * syaw * cp, camTarget.y + dist * sp, camTarget.z + dist * cyaw * cp);
      if (mode == 2u) {
        let eyeY = select(1.20, harmonics[45u], harmonics[45u] > 0.2);
        let lookY = select(0.45, harmonics[46u], harmonics[46u] > -2.0);
        let fPitch = clamp((pitch - 0.35) * 0.75, -0.35, 0.65);
        let fDist = 2.60 / zoom;
        eye = vec3<f32>(fDist * syaw, eyeY + fDist * ssSin(fPitch) * 0.45, fDist * cyaw);
        camTarget = vec3<f32>(0.0, lookY, -3.2);
      }

      let fwd = ssNorm(camTarget - eye);
      let right = ssNorm(vec3<f32>(-fwd.z, 0.0, fwd.x));
      let up = cross(right, fwd);
      let aspect = fw / max(1.0, fh);
      let lens = 0.55;
      let uNdc = (2.0 * (f32(px) + 0.5) / fw) - 1.0;
      let vNdc = 1.0 - (2.0 * (f32(py) + 0.5) / fh);
      let ray = ssNorm(fwd + right * (uNdc * lens * aspect) + up * (vNdc * lens));

      let pal0 = vec3<f32>(uSlot(27u), uSlot(28u), uSlot(29u));
      let pal1 = vec3<f32>(uSlot(30u), uSlot(31u), uSlot(32u));
      let pal2 = vec3<f32>(uSlot(33u), uSlot(34u), uSlot(35u));

      var hdr: vec3<f32>;
      if (mode == 0u) {
        hdr = shadeStillnessRay(eye, ray, pal0, pal1, pal2);
      } else if (mode == 2u) {
        hdr = shadeCrystalFieldRay(eye, ray);
      } else {
        hdr = shadeWorldRay(eye, ray, pal0, pal1, pal2);
      }
      packed = packOpticsPixel(px, py, hdr, ap);
    }

    let pixIdx = py * width + px;
    let hNew = mixPixelDigest(px, py, packed);
    var hContrib = hNew;
    if (isPartial) {
      let oldPacked = rgbaPlate[pixIdx];
      let hOld = mixPixelDigest(px, py, oldPacked);
      hContrib = hNew - hOld;
    }
    rgbaPlate[pixIdx] = packed;
    atomicAdd(&wgDigest, hContrib);
  }

  workgroupBarrier();
  if (tileActive && lidx == 0u && wgOriginY < height) {
    let shard = min(15u, (wgOriginY * 16u) / height);
    let wgVal = atomicLoad(&wgDigest);
    if (wgVal != 0u) {
      atomicAdd(&shardDigests[shard], wgVal);
    }
  }
}
`;

/**
 * Zero-copy VRAM fullscreen scanout shader.
 * Reads directly from `rgbaPlate` in GPU VRAM and renders to the WebGPU canvas swapchain texture
 * with zero CPU<->GPU pixel upload/readback (`inner_loop_pcie_transfers == 0`).
 */
export const SOFTSPACE_OPTICS_PRESENT_WGSL = /* wgsl */ `
@group(0) @binding(0) var<uniform> uBlocks: array<vec4<f32>, 16>;
@group(0) @binding(1) var<storage, read> rgbaPlate: array<u32>;

@vertex
fn vsFullscreen(@builtin(vertex_index) vid: u32) -> @builtin(position) vec4<f32> {
  var pos = array<vec2<f32>, 3>(
    vec2<f32>(-1.0, -1.0),
    vec2<f32>( 3.0, -1.0),
    vec2<f32>(-1.0,  3.0)
  );
  return vec4<f32>(pos[vid], 0.0, 1.0);
}

@fragment
fn fsPresent(@builtin(position) fragCoord: vec4<f32>) -> @location(0) vec4<f32> {
  let w = max(1u, u32(uBlocks[0u].y));
  let h = max(1u, u32(uBlocks[0u].z));
  let px = min(w - 1u, u32(max(0.0, fragCoord.x)));
  let py = min(h - 1u, u32(max(0.0, fragCoord.y)));
  let packed = rgbaPlate[py * w + px];
  let r = f32(packed & 0xffu) * (1.0 / 255.0);
  let g = f32((packed >> 8u) & 0xffu) * (1.0 / 255.0);
  let b = f32((packed >> 16u) & 0xffu) * (1.0 / 255.0);
  let a = f32((packed >> 24u) & 0xffu) * (1.0 / 255.0);
  return vec4<f32>(r, g, b, a);
}
`;

// ============================================================================
// Split-u32 SipHash-2-4-128 & INV-003 160 B HWM1-ORACLE / 16-Shard Merkle Seal
// ============================================================================

/**
 * Pure client split-u32 SipHash-2-4-128 (zero BigInt allocations, zero Node dependencies).
 * Bit-identical to `computer/src/worker/oracle.ts` and `aquarius-computer/engine/src/highwayman.ts`.
 */
export function opticsSiphash24_128(msg: Uint8Array, key: Uint8Array = DEFAULT_OPTICS_HOP_KEY): Uint8Array {
  if (key.length < 16) throw new RangeError('SipHash-2-4-128 key must be 16 bytes');
  const kv = new DataView(key.buffer, key.byteOffset, 16);
  const k0l = kv.getUint32(0, true);
  const k0h = kv.getUint32(4, true);
  const k1l = kv.getUint32(8, true);
  const k1h = kv.getUint32(12, true);

  let v0l = (0x70736575 ^ k0l) >>> 0;
  let v0h = (0x736f6d65 ^ k0h) >>> 0;
  let v1l = (0x6e646f6d ^ k1l ^ 0xee) >>> 0;
  let v1h = (0x646f7261 ^ k1h) >>> 0;
  let v2l = (0x6e657261 ^ k0l) >>> 0;
  let v2h = (0x6c796765 ^ k0h) >>> 0;
  let v3l = (0x79746573 ^ k1l) >>> 0;
  let v3h = (0x74656462 ^ k1h) >>> 0;

  let t = 0;
  let u = 0;
  const n = msg.length;
  const whole = n & ~7;
  const w32 =
    (msg.byteOffset & 3) === 0
      ? new Uint32Array(msg.buffer, msg.byteOffset, whole >>> 2)
      : new Uint32Array(msg.slice(0, whole).buffer);

  let ll = 0;
  let lh = ((n & 0xff) << 24) >>> 0;
  for (let i = whole; i < n; i++) {
    const k = i - whole;
    if (k < 4) ll = (ll | (msg[i] << (8 * k))) >>> 0;
    else lh = (lh | (msg[i] << (8 * (k - 4)))) >>> 0;
  }

  const blocks = (whole >>> 3) + 1;
  for (let j = 0; j < blocks; j++) {
    const last = j === blocks - 1;
    const ml = last ? ll : w32[2 * j];
    const mh = last ? lh : w32[2 * j + 1];
    v3l = (v3l ^ ml) >>> 0;
    v3h = (v3h ^ mh) >>> 0;
    for (let r = 0; r < 2; r++) {
      t = (v0l + v1l) >>> 0; v0h = (v0h + v1h + (t < v0l ? 1 : 0)) >>> 0; v0l = t;
      t = ((v1l << 13) | (v1h >>> 19)) >>> 0; u = ((v1h << 13) | (v1l >>> 19)) >>> 0; v1l = (t ^ v0l) >>> 0; v1h = (u ^ v0h) >>> 0;
      t = v0l; v0l = v0h; v0h = t;
      t = (v2l + v3l) >>> 0; v2h = (v2h + v3h + (t < v2l ? 1 : 0)) >>> 0; v2l = t;
      t = ((v3l << 16) | (v3h >>> 16)) >>> 0; u = ((v3h << 16) | (v3l >>> 16)) >>> 0; v3l = (t ^ v2l) >>> 0; v3h = (u ^ v2h) >>> 0;
      t = (v0l + v3l) >>> 0; v0h = (v0h + v3h + (t < v0l ? 1 : 0)) >>> 0; v0l = t;
      t = ((v3l << 21) | (v3h >>> 11)) >>> 0; u = ((v3h << 21) | (v3l >>> 11)) >>> 0; v3l = (t ^ v0l) >>> 0; v3h = (u ^ v0h) >>> 0;
      t = (v2l + v1l) >>> 0; v2h = (v2h + v1h + (t < v2l ? 1 : 0)) >>> 0; v2l = t;
      t = ((v1l << 17) | (v1h >>> 15)) >>> 0; u = ((v1h << 17) | (v1l >>> 15)) >>> 0; v1l = (t ^ v2l) >>> 0; v1h = (u ^ v2h) >>> 0;
      t = v2l; v2l = v2h; v2h = t;
    }
    v0l = (v0l ^ ml) >>> 0;
    v0h = (v0h ^ mh) >>> 0;
  }

  const out = new Uint8Array(16);
  const ov = new DataView(out.buffer);
  v2l = (v2l ^ 0xee) >>> 0;
  for (let half = 0; half < 2; half++) {
    if (half === 1) v1l = (v1l ^ 0xdd) >>> 0;
    for (let r = 0; r < 4; r++) {
      t = (v0l + v1l) >>> 0; v0h = (v0h + v1h + (t < v0l ? 1 : 0)) >>> 0; v0l = t;
      t = ((v1l << 13) | (v1h >>> 19)) >>> 0; u = ((v1h << 13) | (v1l >>> 19)) >>> 0; v1l = (t ^ v0l) >>> 0; v1h = (u ^ v0h) >>> 0;
      t = v0l; v0l = v0h; v0h = t;
      t = (v2l + v3l) >>> 0; v2h = (v2h + v3h + (t < v2l ? 1 : 0)) >>> 0; v2l = t;
      t = ((v3l << 16) | (v3h >>> 16)) >>> 0; u = ((v3h << 16) | (v3l >>> 16)) >>> 0; v3l = (t ^ v2l) >>> 0; v3h = (u ^ v2h) >>> 0;
      t = (v0l + v3l) >>> 0; v0h = (v0h + v3h + (t < v0l ? 1 : 0)) >>> 0; v0l = t;
      t = ((v3l << 21) | (v3h >>> 11)) >>> 0; u = ((v3h << 21) | (v3l >>> 11)) >>> 0; v3l = (t ^ v0l) >>> 0; v3h = (u ^ v0h) >>> 0;
      t = (v2l + v1l) >>> 0; v2h = (v2h + v1h + (t < v2l ? 1 : 0)) >>> 0; v2l = t;
      t = ((v1l << 17) | (v1h >>> 15)) >>> 0; u = ((v1h << 17) | (v1l >>> 15)) >>> 0; v1l = (t ^ v2l) >>> 0; v1h = (u ^ v2h) >>> 0;
      t = v2l; v2l = v2h; v2h = t;
    }
    ov.setUint32(8 * half, (v0l ^ v1l ^ v2l ^ v3l) >>> 0, true);
    ov.setUint32(8 * half + 4, (v0h ^ v1h ^ v2h ^ v3h) >>> 0, true);
  }
  return out;
}

function sha256SyncBytes(data: Uint8Array): Uint8Array {
  const hex = new IncrementalSha256().update(data).digestHex();
  const out = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToHex(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += bytes[i].toString(16).padStart(2, '0');
  return s;
}

function constantTimeEq(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function computeOpticsBeaconTag(prefix128: Uint8Array, commitKey16: Uint8Array): Uint8Array {
  const buf = new Uint8Array(8 + 16 + 128);
  buf.set(HWM1_TAG_PREFIX, 0);
  buf.set(commitKey16.subarray(0, 16), 8);
  buf.set(prefix128.subarray(0, 128), 24);
  return sha256SyncBytes(buf).subarray(0, 16);
}

/** Computes the 16-byte chained pulse hash over bytes [0..144) of a 160 B HWM1-ORACLE frame. */
export function computeOpticsPulseHash128(frame160: Uint8Array): Uint8Array {
  return sha256SyncBytes(frame160.subarray(0, 144)).subarray(0, 16);
}

/**
 * Computes the 32-byte 16-shard binary Merkle root over the 16 GPU-reduced `u32` shard digests
 * (4 tree levels: 16 -> 8 -> 4 -> 2 -> 1) bound to the frame dimensions and sequence metadata.
 */
export function computeOpticsMerkleRoot16(
  shardDigests: Uint32Array,
  meta: { frameTick: number; width: number; height: number; mode: number; sceneGen: number }
): Uint8Array {
  if (shardDigests.length < OPTICS_SHARD_COUNT) {
    throw new RangeError(`Expected ${OPTICS_SHARD_COUNT} shard digests, got ${shardDigests.length}`);
  }
  const layer: Uint8Array[] = new Array(OPTICS_SHARD_COUNT);
  const leafBuf = new Uint8Array(25);
  const leafView = new DataView(leafBuf.buffer);
  leafBuf[0] = 0x00; // leaf domain separator
  leafView.setUint32(9, meta.frameTick >>> 0, true);
  leafView.setUint32(13, ((meta.width & 0xffff) | ((meta.height & 0xffff) << 16)) >>> 0, true);
  leafView.setUint32(17, meta.mode >>> 0, true);
  leafView.setUint32(21, meta.sceneGen >>> 0, true);

  for (let i = 0; i < OPTICS_SHARD_COUNT; i++) {
    leafView.setUint32(1, i >>> 0, true);
    leafView.setUint32(5, shardDigests[i] >>> 0, true);
    layer[i] = sha256SyncBytes(leafBuf);
  }

  const pairBuf = new Uint8Array(65);
  pairBuf[0] = 0x01; // internal node domain separator
  for (let width = OPTICS_SHARD_COUNT >>> 1; width >= 1; width >>>= 1) {
    for (let i = 0; i < width; i++) {
      pairBuf.set(layer[2 * i], 1);
      pairBuf.set(layer[2 * i + 1], 33);
      layer[i] = sha256SyncBytes(pairBuf);
    }
  }
  return layer[0];
}

export interface OpticsHwm1SealInput {
  readonly frameTick: number;
  readonly width: number;
  readonly height: number;
  readonly mode: number;
  readonly stage: number;
  readonly sceneGen: number;
  readonly dirtyShardMask: number;
  readonly shardDigests: Uint32Array;
  readonly prevPulseHash128: Uint8Array;
  readonly deltaInputBytes?: Uint8Array;
  readonly chainId?: number;
  readonly hopKey?: Uint8Array;
  readonly commitKey?: Uint8Array;
}

export interface OpticsHwm1Commit {
  readonly frameBytes: Uint8Array;
  readonly merkleRoot: Uint8Array;
  readonly merkleRootHex: string;
  readonly pulseHash128: Uint8Array;
  readonly pulseHash128Hex: string;
  readonly frameTick: number;
  readonly dirtyShardMask: number;
  readonly shardDigests: Uint32Array;
}

export interface OpticsHwm1VerifyOptions {
  readonly expectedPrevPulseHash128?: Uint8Array;
  readonly expectedMerkleRoot?: Uint8Array;
  readonly hopKey?: Uint8Array;
  readonly commitKey?: Uint8Array;
}

export interface OpticsHwm1VerifyResult {
  readonly ok: boolean;
  readonly status: 'verified' | 'altered' | 'state_mismatch';
  readonly reason: string;
  readonly frameBytes: number;
  readonly frameTick: number;
  readonly dirtyShardMask: number;
  readonly merkleRootHex: string;
  readonly pulseHash128Hex: string;
}

/**
 * Seals a coarse GPU optical frame/wave commit into an exact 160-byte `HWM1-ORACLE` frame
 * binding the 16-shard Merkle root, previous pulse hash chain, dirty shard mask, beacon tag,
 * and split-u32 SipHash-2-4-128 fast-hop MAC.
 */
export function sealOpticsHwm1Frame(input: OpticsHwm1SealInput): OpticsHwm1Commit {
  const hopKey = input.hopKey ?? DEFAULT_OPTICS_HOP_KEY;
  const commitKey = input.commitKey ?? DEFAULT_OPTICS_COMMIT_KEY;
  const chainId = (input.chainId ?? 1) & 0xffff;
  const shardsCopy = new Uint32Array(OPTICS_SHARD_COUNT);
  shardsCopy.set(input.shardDigests.subarray(0, OPTICS_SHARD_COUNT));

  const merkleRoot = computeOpticsMerkleRoot16(shardsCopy, {
    frameTick: input.frameTick,
    width: input.width,
    height: input.height,
    mode: input.mode,
    sceneGen: input.sceneGen,
  });

  const deltaSource =
    input.deltaInputBytes ??
    new Uint8Array(shardsCopy.buffer, shardsCopy.byteOffset, OPTICS_DIGEST_READBACK_BYTES);
  const deltaRoot = sha256SyncBytes(deltaSource);

  const buf = new Uint8Array(OPTICS_HWM1_FRAME_BYTES);
  const view = new DataView(buf.buffer);
  const flags =
    OPTICS_HWM1_FLAG_REV1 |
    OPTICS_HWM1_FLAG_MODE1 |
    OPTICS_HWM1_FLAG_QPC_VALID |
    (1 << OPTICS_HWM1_N3A_SHIFT);

  buf[0] = 0x48; buf[1] = 0x57; buf[2] = 0x4d; buf[3] = 0x31; // "HWM1"
  view.setUint16(4, flags & 0xffff, true);
  view.setUint16(6, 1, true); // incarnation
  view.setUint32(8, input.frameTick >>> 0, true);
  view.setUint16(12, Math.floor(input.frameTick / 0x100000000) & 0xffff, true);
  view.setUint16(14, chainId, true);
  view.setUint16(16, input.width & 0xffff, true);
  view.setUint16(18, input.height & 0xffff, true);
  view.setUint32(
    20,
    ((input.mode & 0x0f) | ((input.stage & 0x0f) << 4) | ((input.sceneGen & 0xffffff) << 8)) >>> 0,
    true
  );
  buf.set(merkleRoot, 24);
  buf.set(input.prevPulseHash128.subarray(0, 16), 56);
  view.setUint32(72, input.dirtyShardMask & 0xffff, true);
  view.setUint32(76, 0, true);
  buf.set(deltaRoot, 80);
  const disclosedKey = sha256SyncBytes(commitKey).subarray(0, 16);
  buf.set(disclosedKey, 112);
  const beaconTag = computeOpticsBeaconTag(buf.subarray(0, 128), commitKey);
  buf.set(beaconTag, 128);
  const fastHopMac = opticsSiphash24_128(buf.subarray(0, 144), hopKey);
  buf.set(fastHopMac, 144);

  const pulseHash128 = computeOpticsPulseHash128(buf);
  return {
    frameBytes: buf,
    merkleRoot,
    merkleRootHex: bytesToHex(merkleRoot),
    pulseHash128,
    pulseHash128Hex: bytesToHex(pulseHash128),
    frameTick: input.frameTick,
    dirtyShardMask: input.dirtyShardMask & 0xffff,
    shardDigests: shardsCopy,
  };
}

/**
 * Verifies an exact 160-byte `HWM1-ORACLE` optical frame commit.
 * Catches 100% of single-bit alterations across all 1,280 bits of the frame (`status: 'altered'`)
 * and detects chain/Merkle divergence (`status: 'state_mismatch'`).
 */
export function verifyOpticsHwm1Frame(
  frame160: Uint8Array,
  opts: OpticsHwm1VerifyOptions = {}
): OpticsHwm1VerifyResult {
  const hopKey = opts.hopKey ?? DEFAULT_OPTICS_HOP_KEY;
  const commitKey = opts.commitKey ?? DEFAULT_OPTICS_COMMIT_KEY;

  if (frame160.byteLength !== OPTICS_HWM1_FRAME_BYTES) {
    return {
      ok: false,
      status: 'altered',
      reason: `frame_length_mismatch:${frame160.byteLength}`,
      frameBytes: frame160.byteLength,
      frameTick: 0,
      dirtyShardMask: 0,
      merkleRootHex: '',
      pulseHash128Hex: '',
    };
  }

  const view = new DataView(frame160.buffer, frame160.byteOffset, OPTICS_HWM1_FRAME_BYTES);
  const frameTick = view.getUint32(8, true) + view.getUint16(12, true) * 0x100000000;
  const dirtyShardMask = view.getUint32(72, true) & 0xffff;
  const merkleRoot = frame160.subarray(24, 56);
  const merkleRootHex = bytesToHex(merkleRoot);
  const pulseHash128Hex = bytesToHex(computeOpticsPulseHash128(frame160));

  if (frame160[0] !== 0x48 || frame160[1] !== 0x57 || frame160[2] !== 0x4d || frame160[3] !== 0x31) {
    return {
      ok: false,
      status: 'altered',
      reason: 'magic_mismatch',
      frameBytes: frame160.byteLength,
      frameTick,
      dirtyShardMask,
      merkleRootHex,
      pulseHash128Hex,
    };
  }

  const expectedHop = opticsSiphash24_128(frame160.subarray(0, 144), hopKey);
  if (!constantTimeEq(expectedHop, frame160.subarray(144, 160))) {
    return {
      ok: false,
      status: 'altered',
      reason: 'hop_mac_mismatch',
      frameBytes: frame160.byteLength,
      frameTick,
      dirtyShardMask,
      merkleRootHex,
      pulseHash128Hex,
    };
  }

  const expectedBeacon = computeOpticsBeaconTag(frame160.subarray(0, 128), commitKey);
  if (!constantTimeEq(expectedBeacon, frame160.subarray(128, 144))) {
    return {
      ok: false,
      status: 'altered',
      reason: 'beacon_tag_mismatch',
      frameBytes: frame160.byteLength,
      frameTick,
      dirtyShardMask,
      merkleRootHex,
      pulseHash128Hex,
    };
  }

  const flags = view.getUint16(4, true);
  if ((flags & OPTICS_HWM1_FLAG_REV1) === 0) {
    return {
      ok: false,
      status: 'altered',
      reason: 'rev1_flag_absent',
      frameBytes: frame160.byteLength,
      frameTick,
      dirtyShardMask,
      merkleRootHex,
      pulseHash128Hex,
    };
  }

  if (opts.expectedPrevPulseHash128 && !constantTimeEq(opts.expectedPrevPulseHash128.subarray(0, 16), frame160.subarray(56, 72))) {
    return {
      ok: false,
      status: 'state_mismatch',
      reason: 'prev_pulse_hash_mismatch',
      frameBytes: frame160.byteLength,
      frameTick,
      dirtyShardMask,
      merkleRootHex,
      pulseHash128Hex,
    };
  }

  if (opts.expectedMerkleRoot && !constantTimeEq(opts.expectedMerkleRoot.subarray(0, 32), merkleRoot)) {
    return {
      ok: false,
      status: 'state_mismatch',
      reason: 'merkle_root_mismatch',
      frameBytes: frame160.byteLength,
      frameTick,
      dirtyShardMask,
      merkleRootHex,
      pulseHash128Hex,
    };
  }

  return {
    ok: true,
    status: 'verified',
    reason: 'ok',
    frameBytes: frame160.byteLength,
    frameTick,
    dirtyShardMask,
    merkleRootHex,
    pulseHash128Hex,
  };
}

// ============================================================================
// Pure-TS WGSL-Math Differential Evaluator & Optical Metrology
// ============================================================================

export interface WgslReferenceEvalInput {
  readonly width: number;
  readonly height: number;
  readonly uniforms: Float32Array;
  readonly entities?: Float32Array | null;
  readonly lattice?: Int32Array | null;
  readonly harmonics?: Float32Array | null;
  /** Optional Hilbert N2 dirty-tile plan; when omitted a full Hilbert redraw is evaluated. */
  readonly tilePlan?: HilbertTilePlan;
  /** Resident RGBA8888 buffer (u32 words) required when `tilePlan.isPartialDelta` is true. */
  readonly existingPlateU32?: Uint32Array;
  /** Resident 16-shard digest accumulator required when `tilePlan.isPartialDelta` is true. */
  readonly existingShardDigests?: Uint32Array;
}

export interface WgslReferenceEvalResult {
  readonly width: number;
  readonly height: number;
  readonly rgbaBytes: Uint8Array;
  readonly rgbaU32: Uint32Array;
  readonly shardDigests: Uint32Array;
  readonly tilePlan: HilbertTilePlan;
  readonly pixelsEvaluated: number;
}

export interface OpticalDifferentialMetrics {
  readonly width: number;
  readonly height: number;
  readonly pixelCount: number;
  readonly maeRgb: number;
  readonly rmseRgb: number;
  readonly psnrDb: number;
  readonly maxChannelDiff: number;
  readonly pearsonLuma: number;
  readonly apertureBlackExactMatchRate: number;
  readonly sha256A: string;
  readonly sha256B: string;
}

const f32 = Math.fround;

function refSat(x: number): number {
  return x <= 0 ? 0 : x >= 1 ? 1 : x;
}

function refRamp(a: number, b: number, x: number): number {
  const v = refSat(f32(f32(x - a) / f32(b - a)));
  return f32(f32(v * v) * f32(3 - f32(2 * v)));
}

function refPeak(x: number, w: number): number {
  const d = f32(x / Math.max(w, 1e-4));
  return f32(1 / f32(1 + f32(d * d)));
}

function refSinTurns(turns: number): number {
  const x = f32(turns - Math.floor(f32(turns + 0.5)));
  const y = f32(f32(16 * x) * f32(0.5 - Math.abs(x)));
  return f32(y * f32(0.775 + f32(0.225 * Math.abs(y))));
}

function refSin(rad: number): number {
  return refSinTurns(f32(rad * 0.15915494309189534));
}

function refCos(rad: number): number {
  return refSinTurns(f32(f32(rad * 0.15915494309189534) + 0.25));
}

function refExpMinus(x: number): number {
  const u = x > 0 ? f32(x) : 0;
  return f32(1 / f32(1 + f32(u * f32(1 + f32(u * f32(0.5 + f32(u * f32(0.16666667 + f32(u * 0.04166667)))))))));
}

function refNorm3(x: number, y: number, z: number): [number, number, number] {
  const l2 = f32(f32(x * x) + f32(y * y) + f32(z * z));
  const inv = f32(1 / Math.sqrt(Math.max(l2, 1e-12)));
  return [f32(x * inv), f32(y * inv), f32(z * inv)];
}

function refFresnel(cosI: number, etaRel: number): number {
  const c = refSat(cosI);
  const eta = Math.max(etaRel, 1.01);
  const sinT2 = f32(f32(1 - f32(c * c)) / f32(eta * eta));
  if (sinT2 >= 1) return 1;
  const t = f32(Math.sqrt(f32(1 - sinT2)));
  const rs = f32(f32(c - f32(eta * t)) / f32(c + f32(eta * t)));
  const rp = f32(f32(f32(eta * c) - t) / f32(f32(eta * c) + t));
  return f32(0.5 * f32(f32(rs * rs) + f32(rp * rp)));
}

function refReflect(
  rx: number, ry: number, rz: number,
  nx: number, ny: number, nz: number
): [number, number, number] {
  const d2 = f32(2 * f32(f32(nx * rx) + f32(ny * ry) + f32(nz * rz)));
  return [f32(rx - f32(nx * d2)), f32(ry - f32(ny * d2)), f32(rz - f32(nz * d2))];
}

function refRefract(
  rx: number, ry: number, rz: number,
  nx: number, ny: number, nz: number,
  eta: number
): [number, number, number] {
  const c = Math.max(0, f32(-(f32(nx * rx) + f32(ny * ry) + f32(nz * rz))));
  const k = f32(1 - f32(f32(eta * eta) * f32(1 - f32(c * c))));
  if (k <= 1e-6) return refReflect(rx, ry, rz, nx, ny, nz);
  const sc = f32(f32(eta * c) - f32(Math.sqrt(k)));
  return [f32(f32(rx * eta) + f32(nx * sc)), f32(f32(ry * eta) + f32(ny * sc)), f32(f32(rz * eta) + f32(nz * sc))];
}

function refBox(x: number, c: number, hw: number, invSoft: number): number {
  const v = refSat(f32(f32(f32(hw - Math.abs(f32(x - c))) * invSoft) + 0.5));
  return f32(f32(v * v) * f32(3 - f32(2 * v)));
}

function refStudioEnv(
  dx: number, dy: number, dz: number,
  rough: number, skyGain: number, mode: number,
  p0x: number, p0y: number, p0z: number,
  p1x: number, p1y: number, p1z: number
): [number, number, number] {
  const invSoft = f32(1 / f32(0.014 + f32(0.60 * Math.max(0, rough))));
  const sky = refRamp(-0.05, 0.84, dy);
  let r = f32(f32(0.004 + f32(f32(0.066 - 0.004) * sky)) * skyGain);
  let g = f32(f32(0.011 + f32(f32(0.100 - 0.011) * sky)) * skyGain);
  let b = f32(f32(0.020 + f32(f32(0.148 - 0.020) * sky)) * skyGain);
  const keyU = mode === 0 ? -0.16 : -0.55;
  const keyW = mode === 0 ? -0.11 : -0.45;
  if (dy > 0.10) {
    const iy = f32(1 / dy);
    const m = f32(refBox(f32(dx * iy), keyU, 0.46, invSoft) * refBox(f32(dz * iy), keyW, 0.32, invSoft));
    r = f32(r + f32(2.70 * m));
    g = f32(g + f32(2.62 * m));
    b = f32(b + f32(2.48 * m));
  }
  if (dz < -0.10) {
    const iz = f32(-1 / dz);
    const u = f32(dx * iz);
    const w = f32(dy * iz);
    const m = f32(f32(refBox(u, -0.52, 0.40, invSoft) + refBox(u, 0.36, 0.34, invSoft)) * refBox(w, 0.60, 0.075, invSoft));
    r = f32(r + f32(2.60 * m));
    g = f32(g + f32(3.10 * m));
    b = f32(b + f32(3.30 * m));
  }
  if (dx < -0.10) {
    const ix = f32(-1 / dx);
    const u = f32(dz * ix);
    const w = f32(dy * ix);
    const m = f32(f32(refBox(u, -0.02, 0.20, invSoft) + refBox(u, 0.52, 0.16, invSoft)) * refBox(w, 0.40, 1.05, invSoft));
    r = f32(r + f32(f32(2.30 * f32(0.55 + f32(0.45 * p0x))) * m));
    g = f32(g + f32(f32(2.90 * f32(0.55 + f32(0.45 * p0y))) * m));
    b = f32(b + f32(f32(3.30 * f32(0.55 + f32(0.45 * p0z))) * m));
  } else if (dx > 0.10) {
    const ix = f32(1 / dx);
    const u = f32(dz * ix);
    const w = f32(dy * ix);
    const m = f32(refBox(u, 0.12, 0.25, f32(invSoft * 0.5)) * refBox(w, 0.25, 0.85, f32(invSoft * 0.5)));
    r = f32(r + f32(f32(1.30 * f32(0.60 + f32(0.40 * p1x))) * m));
    g = f32(g + f32(f32(0.80 * f32(0.60 + f32(0.40 * p1y))) * m));
    b = f32(b + f32(f32(0.36 * f32(0.60 + f32(0.40 * p1z))) * m));
  }
  return [r, g, b];
}

function refFilmTint(
  c: [number, number, number],
  cosV: number,
  waves: number,
  strength: number
): [number, number, number] {
  if (strength <= 0.004) return c;
  const opd = f32(waves * f32(0.42 + f32(0.58 * cosV)));
  const fx = f32(0.5 + f32(0.5 * refSinTurns(f32(f32(opd * 0.846) + 0.25))));
  const fy = f32(0.5 + f32(0.5 * refSinTurns(f32(opd + 0.25))));
  const fz = f32(0.5 + f32(0.5 * refSinTurns(f32(f32(opd * 1.222) + 0.25))));
  return [
    f32(c[0] * f32(1 + f32(f32(f32(2 * fx) - 1) * strength))),
    f32(c[1] * f32(1 + f32(f32(f32(2 * fy) - 1) * strength))),
    f32(c[2] * f32(1 + f32(f32(f32(2 * fz) - 1) * strength))),
  ];
}

function refFloor(
  ex: number, ey: number, ez: number,
  rx: number, ry: number, rz: number,
  mode: number,
  p0x: number, p0y: number, p0z: number,
  p1x: number, p1y: number, p1z: number,
  vesselOn: boolean, vesselSeated: boolean, vesselRb: number, vesselK: number, vesselYto: number
): [number, number, number] {
  if (ry >= -1e-4) return [0, 0, 0];
  const t = f32(-ey / ry);
  if (t <= 0 || t >= 18) return [0, 0, 0];
  const px = f32(ex + f32(rx * t));
  const pz = f32(ez + f32(rz * t));
  const r2 = f32(f32(px * px) + f32(pz * pz));
  if (r2 >= 1.95 * 1.95) return [0, 0, 0];
  const r = f32(Math.sqrt(r2));
  const key = f32(0.014 + f32(0.024 * refPeak(r, 0.92)));
  const gx = Math.abs(f32(f32(px * 5 + 0.5) - Math.floor(f32(px * 5 + 0.5)) - 0.5));
  const gz = Math.abs(f32(f32(pz * 5 + 0.5) - Math.floor(f32(pz * 5 + 0.5)) - 0.5));
  const grid = Math.max(refPeak(gx, 0.012), refPeak(gz, 0.012));
  let ao: number;
  if (vesselOn) {
    if (!vesselSeated) ao = 0;
    else {
      const d = f32(r - vesselRb);
      ao = d <= 0 ? 0.46 : f32(0.46 * refPeak(d, 0.055));
    }
  } else {
    ao = f32(0.26 * refPeak(r, 0.52));
  }
  const lit = f32(f32(key * f32(1 - ao)) * f32(1 - f32(0.12 * grid)));
  let cr = f32(lit * 0.88);
  let cg = f32(lit * 0.98);
  let cb = f32(lit * 1.08);
  if (vesselOn && vesselSeated && r2 > vesselRb * vesselRb) {
    const dx = rx, dy = f32(-ry), dz = rz;
    const A = f32(f32(dx * dx) + f32(dz * dz) - f32(f32(vesselK * vesselK) * f32(dy * dy)));
    const B = f32(2 * f32(f32(px * dx) + f32(pz * dz) - f32(f32(vesselK * vesselRb) * dy)));
    const C = f32(r2 - f32(vesselRb * vesselRb));
    const disc = f32(f32(B * B) - f32(4 * f32(A * C)));
    if (disc > 0 && A > 1e-6) {
      const tm = f32(f32(-B - f32(Math.sqrt(disc))) / f32(2 * A));
      const yq = f32(tm * dy);
      if (tm > 0 && yq < 0.60 && yq < vesselYto) {
        const qx = f32(px + f32(dx * tm));
        const qz = f32(pz + f32(dz * tm));
        const iq = f32(1 / f32(f32(Math.sqrt(f32(f32(qx * qx) + f32(qz * qz)))) + 1e-9));
        const iw = f32(1 / Math.sqrt(f32(1 + f32(vesselK * vesselK))));
        const ca = iw, sa = f32(vesselK * iw);
        const nx = f32(f32(qx * iq) * ca), ny = f32(-sa), nz = f32(f32(qz * iq) * ca);
        const rd = refNorm3(dx, dy, dz);
        const fg = refFresnel(refSat(f32(-(f32(rd[0] * nx) + f32(rd[1] * ny) + f32(rd[2] * nz)))), 1.50);
        const rf = refReflect(rd[0], rd[1], rd[2], nx, ny, nz);
        const e = refStudioEnv(rf[0], rf[1], rf[2], 0.42, 1.0, mode, p0x, p0y, p0z, p1x, p1y, p1z);
        const om = f32(1 - refSat(rd[1]));
        const fade = f32(refRamp(0.60, 0.0, yq) * f32(0.025 + f32(0.26 * f32(om * om * om * om * om))));
        cr = f32(cr + f32(f32(f32(e[0] * fg) + 0.008) * fade));
        cg = f32(cg + f32(f32(f32(e[1] * fg) + 0.011) * fade));
        cb = f32(cb + f32(f32(f32(e[2] * fg) + 0.014) * fade));
      }
    }
  }
  const vig = refRamp(1.95, 0.48, r);
  return [f32(cr * vig), f32(cg * vig), f32(cb * vig)];
}

function refCfHash2(ix: number, iz: number): number {
  let h = (Math.imul(ix | 0, 374761393) + Math.imul(iz | 0, 668265263) + 0x27d4eb2d) >>> 0;
  h = Math.imul((h ^ (h >>> 13)) >>> 0, 1274126177) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return f32((h >>> 8) * (1 / 16777216));
}

function refCfNoise2(x: number, z: number): number {
  const fxFloor = Math.floor(x);
  const fzFloor = Math.floor(z);
  const ix = fxFloor | 0;
  const iz = fzFloor | 0;
  const fx = f32(x - fxFloor);
  const fz = f32(z - fzFloor);
  const ux = f32(f32(fx * fx) * f32(3 - f32(2 * fx)));
  const uz = f32(f32(fz * fz) * f32(3 - f32(2 * fz)));
  const a = refCfHash2(ix, iz);
  const b = refCfHash2(ix + 1, iz);
  const c = refCfHash2(ix, iz + 1);
  const d = refCfHash2(ix + 1, iz + 1);
  const m0 = f32(a + f32(f32(b - a) * ux));
  const m1 = f32(c + f32(f32(d - c) * ux));
  return f32(m0 + f32(f32(m1 - m0) * uz));
}

function refCfFbm2(xIn: number, zIn: number, ridge: number, octaves: number): number {
  let x = f32(xIn), z = f32(zIn);
  let sum = 0, amp = f32(0.52), freq = f32(1.0);
  for (let i = 0; i < octaves; i++) {
    let n = refCfNoise2(f32(x * freq), f32(z * freq));
    if (ridge > 0.01) {
      const rn = f32(1 - Math.abs(f32(f32(2 * n) - 1)));
      n = f32(n + f32(f32(f32(rn * rn) - n) * ridge));
    }
    sum = f32(sum + f32(amp * n));
    const nx = f32(f32(0.80 * x) - f32(0.60 * z) + 13.7);
    const nz = f32(f32(0.60 * x) + f32(0.80 * z) + 7.3);
    x = nx; z = nz;
    freq = f32(freq * 2.03);
    amp = f32(amp * 0.49);
  }
  return sum;
}

function refCfTerrainH(hBuf: Float32Array, x: number, z: number, timeS: number, detailed: boolean): number {
  if (hBuf[16] < 0.5) return -10;
  const freq = hBuf[18] > 0.01 ? hBuf[18] : 0.30;
  const ridge = refSat(hBuf[19]);
  const amp2 = f32(2 * hBuf[17]);
  const ox = f32(hBuf[47] * 0.25);
  const oz = f32(-f32(hBuf[47] * 0.18));
  let h = f32(f32(refCfFbm2(f32(f32(x * freq) + ox), f32(f32(z * freq) + oz), ridge, detailed ? 4 : 2) - 0.46) * amp2);
  if (detailed) {
    const cov = refSat(hBuf[26]);
    if (cov > 0.05) {
      const ch = hBuf[27], wind = hBuf[28];
      const wave = f32(f32(refSin(f32(f32(x * 1.8) + f32(z * 1.1) + f32(timeS * f32(1.2 + f32(wind * 0.9))))) * 0.5) + 0.5);
      const tuft = refCfNoise2(f32(f32(x * 6.5) + f32(wave * 0.35)), f32(f32(z * 6.5) - f32(f32(timeS * wind) * 0.45)));
      h = f32(h + f32(f32(cov * ch) * f32(0.35 + f32(0.65 * tuft))));
    }
  }
  return h;
}

function refCfPrimsSdf(
  hBuf: Float32Array, px: number, py: number, pz: number, detailed: boolean
): { d: number; mat: number; hue: number } {
  let best = 1e6;
  let mat = 0;
  let hue = 0;
  for (let i = 0; i < 4; i++) {
    const o = 48 + i * 8;
    const kind = Math.floor(hBuf[o] + 0.5) | 0;
    if (kind <= 0) continue;
    const sc = hBuf[o + 4] > 0.04 ? hBuf[o + 4] : 0.4;
    const sm = hBuf[o + 5];
    const m6 = hBuf[o + 6];
    const qx = f32(px - hBuf[o + 1]);
    const qy = f32(py - hBuf[o + 2]);
    const qz = f32(pz - hBuf[o + 3]);
    let d = 1e6;
    if (kind === 1) {
      let r = f32(Math.sqrt(f32(qx * qx + qy * qy + qz * qz)) - sc);
      if (detailed && r < sc * 0.35 && m6 > 0.5 && m6 < 1.5) {
        r = f32(r + f32(f32(refCfNoise2(f32(qx * 4.2 + qy * 2.7), f32(qz * 4.2)) - 0.5) * f32(sc * 0.22)));
      }
      d = r;
    } else if (kind === 2) {
      const ax = f32(Math.abs(qx) - f32(sc * 1.4));
      const ay = f32(Math.abs(qy) - f32(sc * 0.65));
      const az = f32(Math.abs(qz) - f32(sc * 0.85));
      const ox = Math.max(ax, 0), oy = Math.max(ay, 0), oz = Math.max(az, 0);
      d = f32(f32(Math.sqrt(f32(ox * ox + oy * oy + oz * oz))) + Math.min(Math.max(ax, Math.max(ay, az)), 0) - 0.05);
    } else if (kind === 3) {
      const dr = f32(Math.sqrt(f32(qx * qx + qz * qz)) - sc);
      const dy = f32(Math.abs(qy) - f32(sc * 4.5));
      const ox = Math.max(dr, 0), oy = Math.max(dy, 0);
      d = f32(f32(Math.sqrt(f32(ox * ox + oy * oy))) + Math.min(Math.max(dr, dy), 0));
    } else {
      const rXy = f32(Math.sqrt(f32(qx * qx + qy * qy)) - sc);
      d = f32(Math.sqrt(f32(rXy * rXy + qz * qz)) - f32(sc * 0.16));
    }
    if (d < best) {
      mat = Math.max(0, Math.floor(m6 + 0.5)) | 0;
      hue = hBuf[o + 7];
    }
    if (sm <= 0.0001) best = Math.min(best, d);
    else {
      const h = refSat(f32(0.5 + f32(f32(0.5 * f32(d - best)) / sm)));
      best = f32(f32(d + f32(f32(best - d) * h)) - f32(sm * f32(h * f32(1 - h))));
    }
  }
  return { d: best, mat, hue };
}

function refCfSky(
  hBuf: Float32Array, rx: number, ry: number, rz: number, timeS: number,
  sunDir: [number, number, number], sunCol: [number, number, number]
): [number, number, number] {
  if (hBuf[0] < 0.5) return [0, 0, 0];
  const zx = hBuf[4], zy = hBuf[5], zz = hBuf[6];
  const hx = hBuf[7], hy = hBuf[8], hz = hBuf[9];
  const clX = f32(hx + f32(f32(f32(0.95 + f32(sunCol[0] * 0.25)) - hx) * 0.65));
  const clY = f32(hy + f32(f32(f32(0.96 + f32(sunCol[1] * 0.25)) - hy) * 0.65));
  const clZ = f32(hz + f32(f32(f32(0.98 + f32(sunCol[2] * 0.25)) - hz) * 0.65));
  const g = f32(Math.sqrt(refSat(ry)));
  let cr = f32(hx + f32(f32(zx - hx) * g));
  let cg = f32(hy + f32(f32(zy - hy) * g));
  let cb = f32(hz + f32(f32(zz - hz) * g));
  const mu = Math.max(0, f32(f32(rx * sunDir[0]) + f32(ry * sunDir[1]) + f32(rz * sunDir[2])));
  const mie = f32(mu * mu);
  const mie4 = f32(mie * mie);
  const disk = f32(f32(mie4 * mie4) * f32(mie4 * mie4));
  const sunW = f32(f32(mie4 * 0.24) + f32(disk * 1.45));
  cr = f32(cr + f32(sunCol[0] * sunW));
  cg = f32(cg + f32(sunCol[1] * sunW));
  cb = f32(cb + f32(sunCol[2] * sunW));
  const cc = refSat(hBuf[14]);
  if (cc > 0.05 && ry > 0.03) {
    const invY = f32(1 / f32(ry + 0.12));
    const cu = f32(f32(f32(rx * invY) * 0.55) + f32(timeS * 0.025));
    const cv = f32(f32(f32(rz * invY) * 0.55) - f32(timeS * 0.015));
    const cn = refCfFbm2(cu, cv, 0, 2);
    const mask = f32(refRamp(f32(0.46 - f32(cc * 0.22)), 0.82, cn) * refSat(f32(ry * 3.5)));
    const w = f32(mask * 0.62);
    cr = f32(cr + f32(f32(clX - cr) * w));
    cg = f32(cg + f32(f32(clY - cg) * w));
    cb = f32(cb + f32(f32(clZ - cb) * w));
  }
  return [cr, cg, cb];
}

function refMixPixelDigest(x: number, y: number, rgba: number): number {
  let h = (Math.imul(x >>> 0, 0x9e3779b1) ^ Math.imul(y >>> 0, 0x85ebca77) ^ (rgba >>> 0)) >>> 0;
  h = Math.imul((h ^ (h >>> 16)) >>> 0, 0x7feb352d) >>> 0;
  h = Math.imul((h ^ (h >>> 15)) >>> 0, 0x846ca68b) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function refPackPixel(x: number, y: number, rIn: number, gIn: number, bIn: number, ap: number): number {
  let h1 = (Math.imul(x >>> 0, 0x1f123bb5) ^ Math.imul(y >>> 0, 0x5f356495) ^ 0x9e3779b9) >>> 0;
  h1 = Math.imul((h1 ^ (h1 >>> 15)) >>> 0, 0x85ebca6b) >>> 0;
  h1 = (h1 ^ (h1 >>> 13)) >>> 0;
  let h2 = Math.imul(h1, 0xc2b2ae35) >>> 0;
  h2 = (h2 ^ (h2 >>> 16)) >>> 0;
  const dth = f32(((h1 & 0xffff) - (h2 & 0xffff)) * (0.75 / (255 * 65535)));
  const conv = (vIn: number): number => {
    const v0 = f32(Math.max(vIn, 0) * ap);
    const m = f32(f32(v0 * f32(f32(2.40 * v0) + 0.13)) / f32(f32(v0 * f32(f32(2.32 * v0) + 0.85)) + 0.14));
    const s0 = f32(Math.sqrt(Math.min(m, 1)));
    const s = refSat(f32(s0 + f32(dth * Math.min(1, f32(s0 * 24)))));
    return Math.min(255, Math.floor(f32(s * 255) + 0.5)) & 0xff;
  };
  return (0xff000000 | (conv(bIn) << 16) | (conv(gIn) << 8) | conv(rIn)) >>> 0;
}

/**
 * Deterministic pure-TS float32 evaluator mirroring every uniform, branch, Hilbert N2 tile
 * update, and 16-shard digest equation of `SOFTSPACE_OPTICS_WGSL`.
 * Used for zero-mock CI differential parity verification against live `softspace_optics.wasm`
 * and bit-level cross-checking against real Chromium/Dawn WebGPU execution.
 */
export function evaluateSoftspaceOpticsWgslReference(
  input: WgslReferenceEvalInput
): WgslReferenceEvalResult {
  const width = Math.max(1, Math.floor(input.width));
  const height = Math.max(1, Math.floor(input.height));
  const u = new Float32Array(OPTICS_CAVITY_UNIFORM_SLOTS);
  u.set(input.uniforms.subarray(0, Math.min(OPTICS_CAVITY_UNIFORM_SLOTS, input.uniforms.length)));
  u[1] = width;
  u[2] = height;
  const ent = input.entities ?? new Float32Array(0);
  const lat = input.lattice ?? new Int32Array(OPTICS_CAVITY_LATTICE_WORDS);
  const harm = new Float32Array(OPTICS_CAVITY_HARMONICS_FLOATS);
  if (input.harmonics) {
    harm.set(input.harmonics.subarray(0, Math.min(OPTICS_CAVITY_HARMONICS_FLOATS, input.harmonics.length)));
  }

  const tilePlan = input.tilePlan ?? buildHilbertTilePlan(width, height, { mode: 'full' });
  const rgbaU32 =
    tilePlan.isPartialDelta && input.existingPlateU32 && input.existingPlateU32.length >= width * height
      ? input.existingPlateU32.slice(0, width * height)
      : new Uint32Array(width * height);
  const shardDigests =
    tilePlan.isPartialDelta && input.existingShardDigests && input.existingShardDigests.length >= OPTICS_SHARD_COUNT
      ? input.existingShardDigests.slice(0, OPTICS_SHARD_COUNT)
      : new Uint32Array(OPTICS_SHARD_COUNT);

  if (tilePlan.dirtyTileCount === 0) {
    return {
      width,
      height,
      rgbaBytes: new Uint8Array(rgbaU32.buffer, rgbaU32.byteOffset, rgbaU32.byteLength),
      rgbaU32,
      shardDigests,
      tilePlan,
      pixelsEvaluated: 0,
    };
  }

  const fw = f32(width);
  const fh = f32(height);
  const apRad = Math.max(1, f32(f32(0.5 * Math.min(fw, fh)) - 1));
  const apInvR2 = f32(1 / f32(apRad * apRad));
  const rawMode = Math.floor(u[0] + 0.5);
  if (!Number.isFinite(u[0]) || !isValidOpticsMode(rawMode)) {
    throw new RangeError(`invalid_mode: ${u[0]}`);
  }
  const mode = rawMode;
  const yaw = mode === 0 ? f32(0.22) : u[4];
  const pitch = mode === 0 ? f32(0.54) : u[5];
  const zoom = mode === 0 ? f32(1.08) : u[6] > 0.35 ? u[6] : f32(1.0);
  const cyaw = refCos(yaw), syaw = refSin(yaw);
  const cp = refCos(pitch), sp = refSin(pitch);
  const dist = mode === 3 ? f32(2.75 / zoom) : f32(3.15 / zoom);
  let targetX = 0, targetY = mode === 0 ? f32(0.34) : mode === 3 ? f32(0.0) : f32(0.48), targetZ = 0;
  let eyeX = f32(targetX + f32(f32(dist * syaw) * cp));
  let eyeY = f32(targetY + f32(dist * sp));
  let eyeZ = f32(targetZ + f32(f32(dist * cyaw) * cp));
  if (mode === 2) {
    const eyeYBase = harm[45] > 0.2 ? harm[45] : f32(1.20);
    const lookY = harm[46] > -2.0 ? harm[46] : f32(0.45);
    const fPitch = Math.max(-0.35, Math.min(0.65, f32(f32(pitch - 0.35) * 0.75)));
    const fDist = f32(2.60 / zoom);
    eyeX = f32(fDist * syaw);
    eyeY = f32(eyeYBase + f32(f32(fDist * refSin(fPitch)) * 0.45));
    eyeZ = f32(fDist * cyaw);
    targetX = 0; targetY = lookY; targetZ = f32(-3.2);
  }
  const fwd = refNorm3(f32(targetX - eyeX), f32(targetY - eyeY), f32(targetZ - eyeZ));
  const right = refNorm3(f32(-fwd[2]), 0, fwd[0]);
  const up: [number, number, number] = [
    f32(f32(right[1] * fwd[2]) - f32(right[2] * fwd[1])),
    f32(f32(right[2] * fwd[0]) - f32(right[0] * fwd[2])),
    f32(f32(right[0] * fwd[1]) - f32(right[1] * fwd[0])),
  ];
  const aspect = f32(fw / Math.max(1, fh));
  const lens = f32(0.55);

  const pal0: [number, number, number] = [u[27], u[28], u[29]];
  const pal1: [number, number, number] = [u[30], u[31], u[32]];
  const pal2: [number, number, number] = [u[33], u[34], u[35]];
  let m0Pal0 = pal0, m0Pal1 = pal1, m0Pal2 = pal2;
  if (mode === 0 && pal0[0] + pal0[1] + pal0[2] < 0.05) {
    m0Pal0 = [0.78, 0.90, 1.00];
    m0Pal1 = [0.97, 0.96, 0.93];
    m0Pal2 = [0.45, 0.78, 0.98];
  }

  // Mode 0 pre-summed harmonics
  let hE1 = 0, hP0 = 0, hP1 = 0;
  for (let k = 0; k < 4; k++) {
    hP0 = f32(hP0 + harm[32 + k]);
    hP1 = f32(hP1 + harm[36 + k]);
    hE1 = f32(hE1 + f32(harm[4 + k] + f32(harm[68 + k] * 0.95)));
  }
  hP0 = f32(hP0 * 0.25); hP1 = f32(hP1 * 0.25); hE1 = f32(hE1 * 0.25);

  // Mode 1 invariants
  const horizR = u[17];
  const rawIor = u[9];
  const m1Ior = rawIor > 1.03 ? Math.max(1.03, Math.min(2.6, rawIor)) : f32(1.333);
  const metallic = refSat(u[10]);
  const emissive = refSat(u[11]);
  const absR = Math.max(0, u[12]), absG = Math.max(0, u[13]), absB = Math.max(0, u[14]);
  const sigAX = f32(absR * 1.45), sigAY = f32(absG * 1.45), sigAZ = f32(absB * 1.45);
  const sigS = f32(0.10 + f32(0.06 * Math.min(4, f32(f32(absR + absG + absB) * 0.33333334))));
  const m1Rough = refSat(f32(u[45] + f32(f32(1 - refSat(u[15])) * 0.16)));
  const m1Irid = refSat(u[46]);
  const shellOn = u[18] >= 0.5;
  const rb = Math.max(0.05, Math.min(4.0, u[20] > 0.05 ? u[20] : 0.05));
  const rr = Math.max(0.05, Math.min(4.0, u[21] > 0.05 ? u[21] : 0.05));
  const sHeight = Math.max(0.10, Math.min(6.0, u[22] > 0.10 ? u[22] : 0.10));
  const sAngle = Math.abs(u[25]) < 3.2 ? u[25] : 0;
  const liftY = Math.abs(u[26]) < 4.0 ? u[26] : 0;
  const cAng = refCos(sAngle), sAng = refSin(sAngle);
  const gx = f32(rb - f32(cAng * rb));
  const gy = Math.max(0, f32(f32(sAng * rb) + liftY));
  const seated = shellOn && Math.abs(sAngle) < 1e-4 && gy < 1e-4;
  const kWall = f32(f32(rr - rb) / sHeight);
  const wall = Math.max(0.006, Math.min(0.45 * Math.min(rb, rr), u[24] > 0.006 ? u[24] : 0.006));
  const iw = f32(1 / Math.sqrt(f32(1 + f32(kWall * kWall))));
  const rho = f32(f32(0.5 * wall) * iw);
  const yTo = f32(sHeight - f32(f32(rho * kWall) * iw));
  const law = Math.max(0, Math.floor(u[8] + 0.5)) | 0;
  const parcelCount = Math.min(Math.max(0, Math.floor(u[7])), 128, Math.floor(ent.length / 6));
  const splatR = Math.max(0.04, u[16]);
  const invR2 = f32(1 / f32(f32(splatR * splatR) * 2.2));

  // Mode 2 invariants
  const sunDir = refNorm3(harm[1], harm[2], harm[3]);
  const sunCol: [number, number, number] = [harm[10], harm[11], harm[12]];
  const fogK = harm[13];
  const hasWater = harm[32] > 0.5;
  const waterY = harm[33];
  const expGain = harm[80] > 0.1 ? harm[80] : 1;
  const terCeil = f32(harm[17] * 1.25);
  let cfMaxY = f32(terCeil + harm[27] + 0.25);
  for (let i = 0; i < 4; i++) {
    const o = 48 + i * 8;
    if (harm[o] > 0.5) cfMaxY = Math.max(cfMaxY, f32(harm[o + 2] + f32(harm[o + 4] * 1.6)));
  }

  // Mode 3 projected EWA Gaussian splat cache (mirrors WGSL workgroup-tiled EWA projection)
  interface RefProjSplat {
    sx: number;
    sy: number;
    rad: number;
    bx0: number;
    bx1: number;
    by0: number;
    by1: number;
    a00: number;
    a01: number;
    a11: number;
    r: number;
    g: number;
    b: number;
    alpha: number;
    key: number;
  }
  const mode3Projected: RefProjSplat[] = [];
  if (mode === 3) {
    const focal = f32(f32(0.5 * Math.min(fw, fh)) / f32(0.55));
    const hw = f32(0.5 * fw);
    const hh = f32(0.5 * fh);
    const zNear = f32(0.15);
    const zFar = f32(16.0);
    const zScale = f32(65535.0 / f32(zFar - zNear));
    const rawCount = Math.max(0, Math.floor(u[7] + 0.5)) | 0;
    const splatCount = rawCount === 0 ? 144 : Math.min(rawCount, OPTICS_CAVITY_MAX_SPLATS);
    const timeS = u[3];

    for (let sIdx = 0; sIdx < splatCount; sIdx++) {
      let spX: number, spY: number, spZ: number;
      let c00: number, c01: number, c02: number, c11: number, c12: number, c22: number;
      let srCol: number, sgCol: number, sbCol: number, sAlpha: number;
      if (rawCount === 0) {
        const nf = f32(Math.max(16, splatCount));
        const kf = f32(sIdx);
        const cPhy = f32(1.0 / f32(Math.sqrt(nf)));
        const rk = f32(cPhy * f32(Math.sqrt(f32(kf + 0.5))));
        const th = f32(f32(kf * f32(PMM_GOLDEN_ANGLE)) + f32(timeS * 0.12));
        const ct = refCos(th), st = refSin(th);
        const rn = rk;
        const yk = f32(f32(0.42 * f32(1.0 - f32(rn * rn))) - 0.18);
        const dydr = f32(f32(-0.84) * rk);
        const n = refNorm3(f32(-f32(dydr * ct)), 1.0, f32(-f32(dydr * st)));
        const t = refNorm3(ct, dydr, st);
        const bx = f32(f32(n[1] * t[2]) - f32(n[2] * t[1]));
        const by = f32(f32(n[2] * t[0]) - f32(n[0] * t[2]));
        const bz = f32(f32(n[0] * t[1]) - f32(n[1] * t[0]));
        const sBase = f32(0.28 * cPhy);
        const wg = f32(1.0 + f32(0.4 * f32(rn * rn)));
        const s0 = Math.min(f32(0.45), sBase);
        const s1 = Math.min(f32(0.45), f32(sBase * 3.6));
        const s2 = Math.min(f32(0.45), f32(f32(sBase * 8.5) * wg));
        const m0x = f32(n[0] * s0), m0y = f32(n[1] * s0), m0z = f32(n[2] * s0);
        const m1x = f32(bx * s1), m1y = f32(by * s1), m1z = f32(bz * s1);
        const m2x = f32(t[0] * s2), m2y = f32(t[1] * s2), m2z = f32(t[2] * s2);
        spX = f32(rk * ct); spY = yk; spZ = f32(rk * st);
        c00 = f32(f32(m0x * m0x) + f32(m1x * m1x) + f32(m2x * m2x));
        c01 = f32(f32(m0x * m0y) + f32(m1x * m1y) + f32(m2x * m2y));
        c02 = f32(f32(m0x * m0z) + f32(m1x * m1z) + f32(m2x * m2z));
        c11 = f32(f32(m0y * m0y) + f32(m1y * m1y) + f32(m2y * m2y));
        c12 = f32(f32(m0y * m0z) + f32(m1y * m1z) + f32(m2y * m2z));
        c22 = f32(f32(m0z * m0z) + f32(m1z * m1z) + f32(m2z * m2z));
        const tCol = refSat(f32(rn * rn));
        const p0x = pal1[0] + pal1[1] + pal1[2] > 0.05 ? pal1[0] : f32(0.92);
        const p0y = pal1[0] + pal1[1] + pal1[2] > 0.05 ? pal1[1] : f32(0.68);
        const p0z = pal1[0] + pal1[1] + pal1[2] > 0.05 ? pal1[2] : f32(0.18);
        const p1x = pal0[0] + pal0[1] + pal0[2] > 0.05 ? pal0[0] : f32(0.26);
        const p1y = pal0[0] + pal0[1] + pal0[2] > 0.05 ? pal0[1] : f32(0.84);
        const p1z = pal0[0] + pal0[1] + pal0[2] > 0.05 ? pal0[2] : f32(0.96);
        srCol = f32(p0x + f32(f32(p1x - p0x) * tCol));
        sgCol = f32(p0y + f32(f32(p1y - p0y) * tCol));
        sbCol = f32(p0z + f32(f32(p1z - p0z) * tCol));
        sAlpha = f32(0.88 - f32(0.14 * tCol));
      } else {
        const o = sIdx * OPTICS_SPLAT_STRIDE_FLOATS;
        if (o + 12 >= ent.length) break;
        spX = ent[o + 0]; spY = ent[o + 1]; spZ = ent[o + 2];
        c00 = ent[o + 3]; c01 = ent[o + 4]; c02 = ent[o + 5];
        c11 = ent[o + 6]; c12 = ent[o + 7]; c22 = ent[o + 8];
        srCol = ent[o + 9]; sgCol = ent[o + 10]; sbCol = ent[o + 11]; sAlpha = ent[o + 12];
      }
      if (sAlpha < 0.025) continue;
      const relX = f32(spX - eyeX), relY = f32(spY - eyeY), relZ = f32(spZ - eyeZ);
      const vz = f32(f32(relX * fwd[0]) + f32(relY * fwd[1]) + f32(relZ * fwd[2]));
      if (vz <= zNear || vz >= zFar) continue;
      const vx = f32(f32(relX * right[0]) + f32(relY * right[1]) + f32(relZ * right[2]));
      const vy = f32(f32(relX * up[0]) + f32(relY * up[1]) + f32(relZ * up[2]));
      const invz = f32(focal / vz);
      const sx = f32(hw + f32(vx * invz));
      const sy = f32(hh - f32(vy * invz));
      if (sx < -48.0 || sx > f32(fw + 48.0) || sy < -48.0 || sy > f32(fh + 48.0)) continue;
      const rx = f32(right[0] * invz), ry = f32(right[1] * invz), rz = f32(right[2] * invz);
      const ux = f32(-up[0] * invz), uy = f32(-up[1] * invz), uz = f32(-up[2] * invz);
      const sr0 = f32(f32(c00 * rx) + f32(c01 * ry) + f32(c02 * rz));
      const sr1 = f32(f32(c01 * rx) + f32(c11 * ry) + f32(c12 * rz));
      const sr2 = f32(f32(c02 * rx) + f32(c12 * ry) + f32(c22 * rz));
      const su0 = f32(f32(c00 * ux) + f32(c01 * uy) + f32(c02 * uz));
      const su1 = f32(f32(c01 * ux) + f32(c11 * uy) + f32(c12 * uz));
      const su2 = f32(f32(c02 * ux) + f32(c12 * uy) + f32(c22 * uz));
      const e00 = f32(f32(f32(rx * sr0) + f32(ry * sr1) + f32(rz * sr2)) + 0.30);
      const e01 = f32(f32(rx * su0) + f32(ry * su1) + f32(rz * su2));
      const e11 = f32(f32(f32(ux * su0) + f32(uy * su1) + f32(uz * su2)) + 0.30);
      const det = f32(f32(e00 * e11) - f32(e01 * e01));
      if (det <= 1e-6) continue;
      const invDet = f32(1.0 / det);
      const mid = f32(0.5 * f32(e00 + e11));
      const disc = f32(Math.sqrt(Math.max(0, f32(f32(mid * mid) - det))));
      const rawRad = f32(2.6 * f32(Math.sqrt(f32(mid + disc))));
      if (rawRad < 0.35) continue;
      const rad = Math.min(f32(36.0), rawRad);
      const depthQ = Math.trunc(Math.max(0, Math.min(65535, f32(f32(zFar - vz) * zScale)))) & 0xffff;
      mode3Projected.push({
        sx, sy, rad,
        bx0: Math.floor(f32(sx - rad)),
        bx1: Math.floor(f32(sx + rad)),
        by0: Math.floor(f32(sy - rad)),
        by1: Math.floor(f32(sy + rad)),
        a00: f32(e11 * invDet),
        a01: f32(-e01 * invDet),
        a11: f32(e00 * invDet),
        r: srCol, g: sgCol, b: sbCol, alpha: sAlpha,
        key: ((depthQ << 12) | (sIdx & 0xfff)) >>> 0,
      });
    }
  }

  const listOffset = OPTICS_TILE_SCHEDULE_HEADER_WORDS + tilePlan.bitmaskWordCount;
  let pixelsEvaluated = 0;
  const hitKeyScratch = new Uint32Array(24);
  const hitRScratch = new Float32Array(24);
  const hitGScratch = new Float32Array(24);
  const hitBScratch = new Float32Array(24);
  const hitAScratch = new Float32Array(24);

  for (let z = 0; z < tilePlan.dirtyTileCount; z++) {
    const packedTile = tilePlan.scheduleWords[listOffset + z * 2];
    const tileX = packedTile & 0xffff;
    const tileY = (packedTile >>> 16) & 0xffff;

    for (let subY = 0; subY < OPTICS_HILBERT_SUB_WG; subY++) {
      const wgOriginY = tileY * tilePlan.tileSize + subY * OPTICS_CAVITY_WORKGROUP_Y;
      if (wgOriginY >= height) continue;
      const shard = Math.min(15, Math.floor((wgOriginY * 16) / height));

      for (let subX = 0; subX < OPTICS_HILBERT_SUB_WG; subX++) {
        let wgDigest = 0;
        const baseX = tileX * tilePlan.tileSize + subX * OPTICS_CAVITY_WORKGROUP_X;
        for (let ly = 0; ly < OPTICS_CAVITY_WORKGROUP_Y; ly++) {
          const py = wgOriginY + ly;
          if (py >= height) continue;
          const dy = f32(f32(py + 0.5) - f32(fh * 0.5));
          const vNdc = f32(1 - f32(f32(2 * f32(py + 0.5)) / fh));
          for (let lx = 0; lx < OPTICS_CAVITY_WORKGROUP_X; lx++) {
            const px = baseX + lx;
            if (px >= width) continue;
            pixelsEvaluated++;
            const ap = f32(1.0);

            let packed = 0xff000000 >>> 0;
            if (ap > 0 && mode === 3) {
              const fpx = f32(px);
              const fpy = f32(py);
              let hitCount = 0;
              for (let j = 0; j < mode3Projected.length; j++) {
                const sp = mode3Projected[j];
                if (fpx < sp.bx0 || fpx > sp.bx1 || fpy < sp.by0 || fpy > sp.by1) continue;
                const sdx = f32(fpx - sp.sx);
                const sdy = f32(fpy - sp.sy);
                const qf = f32(f32(f32(sp.a00 * sdx) * sdx) + f32(f32(f32(2.0 * sp.a01) * sdx) * sdy) + f32(f32(sp.a11 * sdy) * sdy));
                if (qf > 7.2) continue;
                const a = f32(sp.alpha * refExpMinus(f32(0.5 * qf)));
                if (a < 0.004) continue;
                const key = sp.key;
                if (hitCount < 24) {
                  let pos = hitCount;
                  while (pos > 0 && hitKeyScratch[pos - 1] > key) {
                    hitKeyScratch[pos] = hitKeyScratch[pos - 1];
                    hitRScratch[pos] = hitRScratch[pos - 1];
                    hitGScratch[pos] = hitGScratch[pos - 1];
                    hitBScratch[pos] = hitBScratch[pos - 1];
                    hitAScratch[pos] = hitAScratch[pos - 1];
                    pos--;
                  }
                  hitKeyScratch[pos] = key;
                  hitRScratch[pos] = sp.r;
                  hitGScratch[pos] = sp.g;
                  hitBScratch[pos] = sp.b;
                  hitAScratch[pos] = a;
                  hitCount++;
                } else if (key > hitKeyScratch[0]) {
                  let pos = 0;
                  while (pos < 23 && hitKeyScratch[pos + 1] < key) {
                    hitKeyScratch[pos] = hitKeyScratch[pos + 1];
                    hitRScratch[pos] = hitRScratch[pos + 1];
                    hitGScratch[pos] = hitGScratch[pos + 1];
                    hitBScratch[pos] = hitBScratch[pos + 1];
                    hitAScratch[pos] = hitAScratch[pos + 1];
                    pos++;
                  }
                  hitKeyScratch[pos] = key;
                  hitRScratch[pos] = sp.r;
                  hitGScratch[pos] = sp.g;
                  hitBScratch[pos] = sp.b;
                  hitAScratch[pos] = a;
                }
              }
              let rAcc = 0, gAcc = 0, bAcc = 0;
              for (let k = 0; k < hitCount; k++) {
                const a = hitAScratch[k];
                const oma = f32(1.0 - a);
                rAcc = f32(f32(hitRScratch[k] * a) + f32(rAcc * oma));
                gAcc = f32(f32(hitGScratch[k] * a) + f32(gAcc * oma));
                bAcc = f32(f32(hitBScratch[k] * a) + f32(bAcc * oma));
              }
              const r8 = Math.min(255, Math.floor(f32(refSat(f32(rAcc * ap)) * 255.0) + 0.5)) & 0xff;
              const g8 = Math.min(255, Math.floor(f32(refSat(f32(gAcc * ap)) * 255.0) + 0.5)) & 0xff;
              const b8 = Math.min(255, Math.floor(f32(refSat(f32(bAcc * ap)) * 255.0) + 0.5)) & 0xff;
              packed = (0xff000000 | (b8 << 16) | (g8 << 8) | r8) >>> 0;
            } else if (ap > 0) {
              const uNdc = f32(f32(f32(2 * f32(px + 0.5)) / fw) - 1);
              let ray = refNorm3(
                f32(fwd[0] + f32(right[0] * f32(f32(uNdc * lens) * aspect)) + f32(up[0] * f32(vNdc * lens))),
                f32(fwd[1] + f32(right[1] * f32(f32(uNdc * lens) * aspect)) + f32(up[1] * f32(vNdc * lens))),
                f32(fwd[2] + f32(right[2] * f32(f32(uNdc * lens) * aspect)) + f32(up[2] * f32(vNdc * lens)))
              );
              let hdr: [number, number, number];

              if (mode === 0) {
                const sym = u[36] >= 3 ? u[36] : 12;
                const rings = u[37] >= 3 ? u[37] : 6;
                const chiral = u[38] < 0 ? -1 : 1;
                const sharp = refSat(u[39]);
                const hPhase = u[40];
                const ior = u[41] > 1.1 ? u[41] : f32(1.62);
                const timeS = u[3];
                const pulse = f32(1 + f32(u[43] * 0.40) + f32(u[42] * 0.35));
                const ud = u[44];
                const spread = Math.max(0.4, Math.min(2.7, ud > 0 ? f32(ud / 0.018) : 1));
                const lensDr = f32(0.026 * spread), lensDb = f32(0.032 * spread);
                const ur = u[45] > 0 ? u[45] : f32(0.035);
                const uc = u[15] > 0 ? refSat(u[15]) : f32(0.94);
                const lensRough = f32(f32(refSat(f32(ur + f32(f32(1 - uc) * 0.16))) - f32(0.035 + 0.06 * 0.16)) * 1.6);
                const irid = refSat(u[46]);
                const bg = refFloor(eyeX, eyeY, eyeZ, ray[0], ray[1], ray[2], 0, m0Pal0[0], m0Pal0[1], m0Pal0[2], m0Pal1[0], m0Pal1[1], m0Pal1[2], false, false, 0, 0, 0);
                const ocX = eyeX, ocY = f32(eyeY - 0.38), ocZ = eyeZ;
                const scOX = ocX, scOY = f32(ocY * 2.45), scOZ = ocZ;
                const scDX = ray[0], scDY = f32(ray[1] * 2.45), scDZ = ray[2];
                const a = f32(scDX * scDX + scDY * scDY + scDZ * scDZ);
                const b = f32(2 * f32(scOX * scDX + scOY * scDY + scOZ * scDZ));
                const c = f32(scOX * scOX + scOY * scOY + scOZ * scOZ - 0.78 * 0.78);
                const disc = f32(f32(b * b) - f32(4 * f32(a * c)));
                if (disc <= 0) {
                  hdr = bg;
                } else {
                  const sq = f32(Math.sqrt(disc));
                  const t1 = f32(f32(-b - sq) / f32(2 * a));
                  const t2 = f32(f32(-b + sq) / f32(2 * a));
                  if (t1 <= 0.05) {
                    hdr = bg;
                  } else {
                    const hitX = f32(eyeX + f32(ray[0] * t1));
                    const hitY = f32(eyeY + f32(ray[1] * t1));
                    const hitZ = f32(eyeZ + f32(ray[2] * t1));
                    const rXz = f32(Math.sqrt(f32(hitX * hitX + hitZ * hitZ)));
                    const invR = f32(1 / f32(rXz + 1e-5));
                    const cs = f32(hitX * invR), sn = f32(hitZ * invR);
                    const ang = f32(f32((sn >= 0 ? 1 : -1) * f32(1 - cs)) * 1.5707963);
                    const th = f32(f32(ang * chiral) + hPhase);
                    const cym1 = refSin(f32(f32(f32(rXz * rings) * 3.14159265 * 1.55) - f32(timeS * 0.44) + hP0));
                    const cym2 = refCos(f32(f32(sym * th) + f32(rXz * 7.5) + f32(f32(timeS * 0.26) * chiral) + hP1));
                    const facet = f32(f32(sharp * 0.16) * refSin(f32(f32(sym * th) + f32(f32(timeS * 0.14) * chiral))));
                    const waveSlope = f32(f32(f32(f32(0.09 * cym1) + f32(0.06 * cym2) + facet) * pulse) * refRamp(0.80, 0.08, rXz));
                    const baseN = refNorm3(hitX, f32(f32(hitY - 0.38) * 6.0), hitZ);
                    const n = refNorm3(f32(baseN[0] - f32(cs * waveSlope)), baseN[1], f32(baseN[2] - f32(sn * waveSlope)));
                    const cosV = refSat(f32(-(n[0] * ray[0] + n[1] * ray[1] + n[2] * ray[2])));
                    const F = refFresnel(cosV, ior);
                    const trR = refRefract(ray[0], ray[1], ray[2], n[0], n[1], n[2], f32(1 / Math.max(1.05, f32(ior - lensDr))));
                    const trG = refRefract(ray[0], ray[1], ray[2], n[0], n[1], n[2], f32(1 / ior));
                    const trB = refRefract(ray[0], ray[1], ray[2], n[0], n[1], n[2], f32(1 / f32(ior + lensDb)));
                    const chord = Math.max(0.05, f32(f32(t2 - t1) * 0.85));
                    const exP = f32(hitX + f32(trG[0] * chord)), eyP = f32(hitY + f32(trG[1] * chord)), ezP = f32(hitZ + f32(trG[2] * chord));
                    const bgR = refFloor(exP, eyP, ezP, trR[0], trR[1], trR[2], 0, m0Pal0[0], m0Pal0[1], m0Pal0[2], m0Pal1[0], m0Pal1[1], m0Pal1[2], false, false, 0, 0, 0);
                    const bgG = refFloor(exP, eyP, ezP, trG[0], trG[1], trG[2], 0, m0Pal0[0], m0Pal0[1], m0Pal0[2], m0Pal1[0], m0Pal1[1], m0Pal1[2], false, false, 0, 0, 0);
                    const bgB = refFloor(exP, eyP, ezP, trB[0], trB[1], trB[2], 0, m0Pal0[0], m0Pal0[1], m0Pal0[2], m0Pal1[0], m0Pal1[1], m0Pal1[2], false, false, 0, 0, 0);
                    const eqRing = f32(f32(refPeak(f32(rXz - 0.55), 0.020) * f32(0.14 + f32(0.22 * hE1))) * pulse);
                    const refrR = f32(f32(bgR[0] * refExpMinus(f32(f32(1.05 - m0Pal0[0]) * 0.42 * chord))) + f32(m0Pal2[0] * eqRing));
                    const refrG = f32(f32(bgG[1] * refExpMinus(f32(f32(1.05 - m0Pal0[1]) * 0.42 * chord))) + f32(m0Pal2[1] * eqRing));
                    const refrB = f32(f32(bgB[2] * refExpMinus(f32(f32(1.05 - m0Pal0[2]) * 0.42 * chord))) + f32(m0Pal2[2] * eqRing));
                    const rf = refReflect(ray[0], ray[1], ray[2], n[0], n[1], n[2]);
                    const env = refFilmTint(
                      refStudioEnv(rf[0], rf[1], rf[2], f32(0.30 + f32(f32(1 - sharp) * 0.08) + lensRough), 1.0, 0, m0Pal0[0], m0Pal0[1], m0Pal0[2], m0Pal1[0], m0Pal1[1], m0Pal1[2]),
                      cosV,
                      f32(1.6 + f32(2.6 * rXz)),
                      f32(0.5 * irid)
                    );
                    const ef = refRamp(0.79, 0.64, rXz);
                    const gR = f32(refrR + f32(f32(env[0] - refrR) * F));
                    const gG = f32(refrG + f32(f32(env[1] - refrG) * F));
                    const gB = f32(refrB + f32(f32(env[2] - refrB) * F));
                    hdr = [f32(bg[0] + f32(f32(gR - bg[0]) * ef)), f32(bg[1] + f32(f32(gG - bg[1]) * ef)), f32(bg[2] + f32(f32(gB - bg[2]) * ef))];
                  }
                }
              } else if (mode === 2) {
                const timeS = u[3];
                const skyBg = refCfSky(harm, ray[0], ray[1], ray[2], timeS, sunDir, sunCol);
                if (ray[1] > 0.22 && eyeY > cfMaxY * 0.5) {
                  hdr = [f32(skyBg[0] * expGain), f32(skyBg[1] * expGain), f32(skyBg[2] * expGain)];
                } else {
                  let t = f32(0.12);
                  const tMax = 22.0;
                  let tEnd = tMax;
                  if (hasWater && ray[1] < -0.001) {
                    const tw0 = f32(f32(waterY - eyeY) / ray[1]);
                    if (tw0 > 0.06 && tw0 + 0.05 < tEnd) tEnd = f32(tw0 + 0.05);
                  }
                  let hitKind = 0, hitMat = 0, hitHue = 0, tHit = tMax, hitH0 = 0;
                  for (let step = 0; step < 36; step++) {
                    const pxW = f32(eyeX + f32(ray[0] * t));
                    const pyW = f32(eyeY + f32(ray[1] * t));
                    const pzW = f32(eyeZ + f32(ray[2] * t));
                    if (pyW > cfMaxY + 0.5 && ray[1] >= 0) break;
                    const dt = pyW > terCeil + 0.35 ? f32(pyW - terCeil) : f32(pyW - refCfTerrainH(harm, pxW, pzW, timeS, false));
                    const pr = refCfPrimsSdf(harm, pxW, pyW, pzW, false);
                    const d = Math.min(dt, pr.d);
                    if (d < f32(0.015 * f32(1 + f32(0.10 * t)))) {
                      let lo = Math.max(0.06, f32(t - Math.max(0.03, f32(d * 0.6))));
                      let hi = t;
                      for (let b = 0; b < 3; b++) {
                        const mid = f32(0.5 * f32(lo + hi));
                        const mx = f32(eyeX + f32(ray[0] * mid)), my = f32(eyeY + f32(ray[1] * mid)), mz = f32(eyeZ + f32(ray[2] * mid));
                        const dtm = f32(my - refCfTerrainH(harm, mx, mz, timeS, true));
                        const dpm = refCfPrimsSdf(harm, mx, my, mz, true).d;
                        if (Math.min(dtm, dpm) < 0) hi = mid; else lo = mid;
                      }
                      tHit = hi;
                      const fxW = f32(eyeX + f32(ray[0] * tHit)), fyW = f32(eyeY + f32(ray[1] * tHit)), fzW = f32(eyeZ + f32(ray[2] * tHit));
                      hitH0 = refCfTerrainH(harm, fxW, fzW, timeS, true);
                      const dtf = f32(fyW - hitH0);
                      const pfPr = refCfPrimsSdf(harm, fxW, fyW, fzW, true);
                      hitMat = pfPr.mat; hitHue = pfPr.hue;
                      hitKind = pfPr.d < dtf ? 2 : 1;
                      break;
                    }
                    t = f32(t + Math.max(0.06, f32(d * 0.68)));
                    if (t >= tEnd) break;
                  }
                  let hitWater = false, tWater = tMax;
                  if (hasWater && ray[1] < -0.001) {
                    const tw = f32(f32(waterY - eyeY) / ray[1]);
                    if (tw > 0.06 && tw < tHit) { hitWater = true; tWater = tw; }
                  }
                  let col: [number, number, number] = [skyBg[0], skyBg[1], skyBg[2]];
                  let tSurf = tMax;
                  if (hitWater) {
                    tSurf = tWater;
                    const wx = f32(eyeX + f32(ray[0] * tWater)), wz = f32(eyeZ + f32(ray[2] * tWater));
                    const wfreq = harm[35] > 0.1 ? harm[35] : f32(4.2);
                    const wamp = harm[34];
                    const w0 = f32(refSin(f32(f32(wx * wfreq) + f32(timeS * 1.9))) * refCos(f32(f32(f32(wz * wfreq) * 0.85) - f32(timeS * 1.4))));
                    const w1 = refSin(f32(f32(f32(f32(wx * 0.7) - f32(wz * 0.7)) * f32(wfreq * 1.7)) + f32(timeS * 2.5)));
                    const nw = refNorm3(f32(-f32(f32(f32(w0 * 0.6) + f32(w1 * 0.4)) * wamp * 1.8)), 1, f32(-f32(f32(f32(w0 * 0.4) - f32(w1 * 0.6)) * wamp * 1.8)));
                    const cosI = refSat(f32(-(ray[0] * nw[0] + ray[1] * nw[1] + ray[2] * nw[2])));
                    const fres = refFresnel(cosI, harm[36] > 1.05 ? harm[36] : f32(1.333));
                    const rf = refReflect(ray[0], ray[1], ray[2], nw[0], nw[1], nw[2]);
                    const refl = refCfSky(harm, rf[0], rf[1], rf[2], timeS, sunDir, sunCol);
                    const depth = Math.max(0, f32(waterY - refCfTerrainH(harm, wx, wz, timeS, false)));
                    const ex = refExpMinus(f32(depth * harm[37] * 3)), eyW = refExpMinus(f32(depth * harm[38] * 3)), ezW = refExpMinus(f32(depth * harm[39] * 3));
                    const refrR = f32(harm[40] + f32(f32(harm[20] - harm[40]) * ex));
                    const refrG = f32(harm[41] + f32(f32(harm[21] - harm[41]) * eyW));
                    const refrB = f32(harm[42] + f32(f32(harm[22] - harm[42]) * ezW));
                    const hv = refNorm3(f32(sunDir[0] - ray[0]), f32(sunDir[1] - ray[1]), f32(sunDir[2] - ray[2]));
                    const nh = refSat(f32(nw[0] * hv[0] + nw[1] * hv[1] + nw[2] * hv[2]));
                    let spW = f32(nh * nh); spW = f32(spW * spW); spW = f32(spW * spW); spW = f32(spW * spW); spW = f32(spW * spW);
                    const fwMix = refSat(f32(f32(fres * 1.15) + 0.08));
                    let cR = f32(f32(refrR + f32(f32(refl[0] - refrR) * fwMix)) + f32(sunCol[0] * f32(spW * 1.45)));
                    let cG = f32(f32(refrG + f32(f32(refl[1] - refrG) * fwMix)) + f32(sunCol[1] * f32(spW * 1.45)));
                    let cB = f32(f32(refrB + f32(f32(refl[2] - refrB) * fwMix)) + f32(sunCol[2] * f32(spW * 1.45)));
                    const foam = f32(f32(f32(1 - refSat(f32(depth * 7.5))) * harm[43]) * 0.55);
                    col = [f32(cR + f32(f32(0.92 - cR) * foam)), f32(cG + f32(f32(0.95 - cG) * foam)), f32(cB + f32(f32(0.96 - cB) * foam))];
                  } else if (hitKind > 0) {
                    tSurf = tHit;
                    const hx = f32(eyeX + f32(ray[0] * tHit)), hy = f32(eyeY + f32(ray[1] * tHit)), hz = f32(eyeZ + f32(ray[2] * tHit));
                    const eps = f32(0.018 * f32(1 + f32(0.05 * tHit)));
                    let n: [number, number, number];
                    if (hitKind === 1) {
                      n = refNorm3(f32(-(refCfTerrainH(harm, f32(hx + eps), hz, timeS, true) - hitH0)), eps, f32(-(refCfTerrainH(harm, hx, f32(hz + eps), timeS, true) - hitH0)));
                    } else {
                      n = refNorm3(
                        f32(refCfPrimsSdf(harm, f32(hx + eps), hy, hz, true).d - refCfPrimsSdf(harm, f32(hx - eps), hy, hz, true).d),
                        f32(refCfPrimsSdf(harm, hx, f32(hy + eps), hz, true).d - refCfPrimsSdf(harm, hx, f32(hy - eps), hz, true).d),
                        f32(refCfPrimsSdf(harm, hx, hy, f32(hz + eps), true).d - refCfPrimsSdf(harm, hx, hy, f32(hz - eps), true).d)
                      );
                    }
                    const ndl = refSat(f32(n[0] * sunDir[0] + n[1] * sunDir[1] + n[2] * sunDir[2]));
                    let sh = 1.0;
                    if (ndl > 0 && (hitKind === 1 || (hitMat !== 2 && hitMat !== 4))) {
                      let ts = f32(0.14);
                      for (let s = 0; s < 8; s++) {
                        const psx = f32(hx + f32(sunDir[0] * ts)), psy = f32(hy + f32(sunDir[1] * ts)), psz = f32(hz + f32(sunDir[2] * ts));
                        if (sunDir[1] >= 0 && psy > cfMaxY + 0.25 * ts) break;
                        const ds = Math.min(f32(psy - refCfTerrainH(harm, psx, psz, timeS, false)), refCfPrimsSdf(harm, psx, psy, psz, false).d);
                        if (ds < 0.01) { sh = 0.18; break; }
                        sh = Math.min(sh, f32(0.18 + f32(0.82 * refSat(f32(f32(4.2 * ds) / ts)))));
                        ts = f32(ts + Math.max(0.18, f32(ds * 0.85)));
                        if (ts > 7.5) break;
                      }
                    }
                    const skyOn = harm[0] >= 0.5;
                    const skyAvgR = skyOn ? f32(harm[7] + f32(f32(harm[4] - harm[7]) * 0.58) + f32(sunCol[0] * 0.04)) : 0.04;
                    const skyAvgG = skyOn ? f32(harm[8] + f32(f32(harm[5] - harm[8]) * 0.58) + f32(sunCol[1] * 0.04)) : 0.05;
                    const skyAvgB = skyOn ? f32(harm[9] + f32(f32(harm[6] - harm[9]) * 0.58) + f32(sunCol[2] * 0.04)) : 0.06;
                    const gndR = f32(f32(f32(0.5 * f32(harm[20] + harm[23])) * 0.34) * 0.65 + 0.08 * 0.35);
                    const gndG = f32(f32(f32(0.5 * f32(harm[21] + harm[24])) * 0.34) * 0.65 + 0.10 * 0.35);
                    const gndB = f32(f32(f32(0.5 * f32(harm[22] + harm[25])) * 0.34) * 0.65 + 0.09 * 0.35);
                    const nyM = refSat(f32(f32(n[1] * 0.5) + 0.5));
                    const ambR = Math.max(0.02, f32(f32(gndR + f32(f32(skyAvgR - gndR) * nyM)) * 0.52));
                    const ambG = Math.max(0.02, f32(f32(gndG + f32(f32(skyAvgG - gndG) * nyM)) * 0.52));
                    const ambB = Math.max(0.02, f32(f32(gndB + f32(f32(skyAvgB - gndB) * nyM)) * 0.52));
                    if (hitKind === 1) {
                      const patchV = refCfFbm2(f32(hx * 0.75), f32(hz * 0.75), 0, 2);
                      const sm = refSat(f32(f32(n[1] * 0.65) + f32(patchV * 0.55)));
                      let aR = f32(harm[20] + f32(f32(harm[23] - harm[20]) * sm));
                      let aG = f32(harm[21] + f32(f32(harm[24] - harm[21]) * sm));
                      let aB = f32(harm[22] + f32(f32(harm[25] - harm[22]) * sm));
                      const cov = refSat(harm[26]);
                      if (cov > 0.15) {
                        const gust = f32(0.5 + f32(0.5 * refSin(f32(f32(hx * 1.4) + f32(hz * 0.9) + f32(timeS * f32(1.1 + f32(harm[28] * 0.8)))))));
                        const gM = f32(0.84 + f32(0.34 * gust));
                        aR = f32(aR * gM); aG = f32(aG * gM); aB = f32(aB * gM);
                        const fl = refCfNoise2(f32(f32(hx * 11.5) + 3.1), f32(f32(hz * 11.5) - 2.7));
                        const fThr = f32(0.93 - f32(refSat(harm[44]) * 0.10));
                        if (fl > fThr) {
                          const fwF = refRamp(fThr, f32(fThr + 0.045), fl);
                          aR = f32(aR + f32(f32(harm[29] - aR) * fwF));
                          aG = f32(aG + f32(f32(harm[30] - aG) * fwF));
                          aB = f32(aB + f32(f32(harm[31] - aB) * fwF));
                        }
                      }
                      const sunW = f32(ndl * sh * 1.05);
                      col = [f32(aR * f32(ambR + f32(sunCol[0] * sunW))), f32(aG * f32(ambG + f32(sunCol[1] * sunW))), f32(aB * f32(ambB + f32(sunCol[2] * sunW)))];
                    } else if (hitMat === 2) {
                      const cosV = refSat(f32(-(ray[0] * n[0] + ray[1] * n[1] + ray[2] * n[2])));
                      const fr = refFresnel(cosV, 1.52);
                      const rDir = refReflect(ray[0], ray[1], ray[2], n[0], n[1], n[2]);
                      const tDir = refNorm3(...refRefract(ray[0], ray[1], ray[2], n[0], n[1], n[2], f32(1 / 1.52)));
                      const rSky = refCfSky(harm, rDir[0], rDir[1], rDir[2], timeS, sunDir, sunCol);
                      const tSky = refCfSky(harm, tDir[0], tDir[1], tDir[2], timeS, sunDir, sunCol);
                      const fW = refSat(f32(fr + 0.12));
                      col = [
                        f32(f32(tSky[0] * 0.92) + f32(f32(rSky[0] - f32(tSky[0] * 0.92)) * fW)),
                        f32(f32(tSky[1] * 0.92) + f32(f32(rSky[1] - f32(tSky[1] * 0.92)) * fW)),
                        f32(f32(tSky[2] * 0.92) + f32(f32(rSky[2] - f32(tSky[2] * 0.92)) * fW)),
                      ];
                      if (harm[85] > 0.05) col = refFilmTint(col, cosV, f32(2.2 + f32(hitHue * 2.0)), harm[85]);
                    } else if (hitMat === 4) {
                      const gM = f32(1.35 + f32(0.4 * ndl));
                      col = [f32(f32(0.55 + f32(0.45 * refCos(f32(hitHue * 6.28)))) * gM), f32(0.72 * gM), f32(f32(0.85 + f32(0.15 * refSin(f32(hitHue * 6.28)))) * gM)];
                    } else {
                      const aR = hitMat === 1 ? f32(0.10 + f32(0.08 * hitHue)) : f32(0.56);
                      const aG = hitMat === 1 ? f32(0.30 + f32(0.14 * hitHue)) : f32(0.53);
                      const aB = hitMat === 1 ? f32(0.09) : f32(0.48);
                      const sunW = f32(ndl * sh * 1.1);
                      col = [f32(aR * f32(ambR + f32(sunCol[0] * sunW))), f32(aG * f32(ambG + f32(sunCol[1] * sunW))), f32(aB * f32(ambB + f32(sunCol[2] * sunW)))];
                    }
                  }
                  if (fogK > 0.0005 && tSurf < tMax) {
                    const fog = refSat(f32(1 - refExpMinus(f32(tSurf * fogK))));
                    col = [
                      f32(col[0] + f32(f32(skyBg[0] - col[0]) * fog)),
                      f32(col[1] + f32(f32(skyBg[1] - col[1]) * fog)),
                      f32(col[2] + f32(f32(skyBg[2] - col[2]) * fog)),
                    ];
                  }
                  hdr = [f32(col[0] * expGain), f32(col[1] * expGain), f32(col[2] * expGain)];
                }
              } else {
                // Mode 1
                let blocked = false;
                if (horizR > 0.01) {
                  const ocX = eyeX, ocY = f32(eyeY - 0.50), ocZ = eyeZ;
                  const b = f32(ocX * ray[0] + ocY * ray[1] + ocZ * ray[2]);
                  const c = f32(ocX * ocX + ocY * ocY + ocZ * ocZ - horizR * horizR);
                  const d2 = f32(ocX * ocX + ocY * ocY + ocZ * ocZ - b * b);
                  if (b < 0 && f32(b * b - c) > 0) {
                    blocked = true;
                  } else {
                    const impact = f32(Math.sqrt(Math.max(0.001, d2)));
                    const cl = refNorm3(f32(ocX - ray[0] * b), f32(ocY - ray[1] * b), f32(ocZ - ray[2] * b));
                    const bend = f32(f32(horizR * horizR * 0.42) / f32(impact * impact + 0.02));
                    ray = refNorm3(f32(ray[0] - cl[0] * bend), f32(ray[1] - cl[1] * bend), f32(ray[2] - cl[2] * bend));
                  }
                }
                if (blocked) {
                  hdr = [0, 0, 0];
                } else {
                  let col = refFloor(eyeX, eyeY, eyeZ, ray[0], ray[1], ray[2], 1, pal0[0], pal0[1], pal0[2], pal1[0], pal1[1], pal1[2], shellOn, seated, rb, kWall, yTo);
                  if (shellOn) {
                    const olX = f32(f32(cAng * f32(eyeX - gx)) - f32(sAng * f32(eyeY - gy)));
                    const olY = f32(f32(sAng * f32(eyeX - gx)) + f32(cAng * f32(eyeY - gy)));
                    const olZ = eyeZ;
                    const dlX = f32(f32(cAng * ray[0]) - f32(sAng * ray[1]));
                    const dlY = f32(f32(sAng * ray[0]) + f32(cAng * ray[1]));
                    const dlZ = ray[2];
                    const dd = f32(dlX * dlX + dlZ * dlZ);
                    const od = f32(olX * dlX + olZ * dlZ);
                    const oo = f32(olX * olX + olZ * olZ);
                    const A = f32(dd - f32(f32(kWall * kWall) * f32(dlY * dlY)));
                    const rr0 = f32(rb + f32(kWall * olY));
                    const B = f32(2 * f32(od - f32(f32(kWall * rr0) * dlY)));
                    const C = f32(oo - f32(rr0 * rr0));
                    const ca = iw, sa = f32(kWall * iw);
                    let vHit = false, tNear = 1e30, tFar = 0;
                    let vnX = 0, vnY = 1, vnZ = 0;
                    if (Math.abs(A) >= 1e-9) {
                      const disc = f32(f32(B * B) - f32(4 * f32(A * C)));
                      if (disc >= 0) {
                        const sq = f32(Math.sqrt(disc));
                        const inv2A = f32(0.5 / A);
                        const t0 = f32(f32(-B - sq) * inv2A), t1 = f32(f32(-B + sq) * inv2A);
                        if (t0 > 0.04) {
                          const y0 = f32(olY + f32(t0 * dlY));
                          if (y0 >= 0 && y0 <= sHeight) {
                            vHit = true; tNear = t0; tFar = Math.max(t0 + 0.04, t1);
                            const pxL = f32(olX + f32(t0 * dlX)), pzL = f32(olZ + f32(t0 * dlZ));
                            const ir = f32(1 / f32(f32(Math.sqrt(f32(pxL * pxL + pzL * pzL))) + 1e-9));
                            [vnX, vnY, vnZ] = refNorm3(f32(f32(pxL * ir) * ca), f32(-sa), f32(f32(pzL * ir) * ca));
                          }
                        }
                        if (t1 > 0.04 && t1 < tNear) {
                          const y1 = f32(olY + f32(t1 * dlY));
                          if (y1 >= 0 && y1 <= sHeight) {
                            vHit = true; tNear = t1; tFar = Math.max(t1 + 0.04, t0);
                            const pxL = f32(olX + f32(t1 * dlX)), pzL = f32(olZ + f32(t1 * dlZ));
                            const ir = f32(1 / f32(f32(Math.sqrt(f32(pxL * pxL + pzL * pzL))) + 1e-9));
                            [vnX, vnY, vnZ] = refNorm3(f32(f32(pxL * ir) * ca), f32(-sa), f32(f32(pzL * ir) * ca));
                          }
                        }
                      }
                    }
                    if (Math.abs(dlY) > 1e-6) {
                      const tBase = f32(-olY / dlY);
                      if (tBase > 0.04 && tBase < tNear) {
                        const bx = f32(olX + f32(tBase * dlX)), bz = f32(olZ + f32(tBase * dlZ));
                        if (f32(bx * bx + bz * bz) <= f32(rb * rb)) {
                          vHit = true; tNear = tBase; vnX = 0; vnY = -1; vnZ = 0;
                        }
                      }
                    }
                    if (vHit) {
                      const nw = refNorm3(f32(f32(cAng * vnX) + f32(sAng * vnY)), f32(f32(-sAng * vnX) + f32(cAng * vnY)), vnZ);
                      const hitX = f32(eyeX + f32(ray[0] * tNear)), hitY = f32(eyeY + f32(ray[1] * tNear)), hitZ = f32(eyeZ + f32(ray[2] * tNear));
                      const flip = f32(nw[0] * ray[0] + nw[1] * ray[1] + nw[2] * ray[2]) > 0 ? -1 : 1;
                      const fnX = f32(nw[0] * flip), fnY = f32(nw[1] * flip), fnZ = f32(nw[2] * flip);
                      const cosV = refSat(f32(-(fnX * ray[0] + fnY * ray[1] + fnZ * ray[2])));
                      const F = refFresnel(cosV, 1.50);
                      const rf = refReflect(ray[0], ray[1], ray[2], fnX, fnY, fnZ);
                      const refl = refFilmTint(refStudioEnv(rf[0], rf[1], rf[2], f32(0.02 + f32(m1Rough * 0.15)), 1.0, 1, pal0[0], pal0[1], pal0[2], pal1[0], pal1[1], pal1[2]), cosV, f32(2.0 + f32(hitY * 2.5)), f32(m1Irid * 0.4));
                      const tr = refNorm3(...refRefract(ray[0], ray[1], ray[2], fnX, fnY, fnZ, f32(1 / m1Ior)));
                      const chord = Math.max(0.04, Math.min(2 * Math.max(rb, rr), f32(tFar - tNear)));
                      const exP = f32(hitX + f32(tr[0] * chord)), eyP = f32(hitY + f32(tr[1] * chord)), ezP = f32(hitZ + f32(tr[2] * chord));
                      let beh = refFloor(exP, eyP, ezP, tr[0], tr[1], tr[2], 1, pal0[0], pal0[1], pal0[2], pal1[0], pal1[1], pal1[2], false, false, 0, 0, 0);
                      if (tr[1] >= 0) {
                        const envT = refStudioEnv(tr[0], tr[1], tr[2], 0.03, 0.35, 1, pal0[0], pal0[1], pal0[2], pal1[0], pal1[1], pal1[2]);
                        beh = [f32(beh[0] + envT[0]), f32(beh[1] + envT[1]), f32(beh[2] + envT[2])];
                      }
                      const stX = f32(sigAX + sigS), stY = f32(sigAY + sigS), stZ = f32(sigAZ + sigS);
                      const trX = refExpMinus(f32(stX * chord * 0.55)), trY = refExpMinus(f32(stY * chord * 0.55)), trZ = refExpMinus(f32(stZ * chord * 0.55));
                      const mScale = f32(1 - f32(metallic * 0.85));
                      const bodyR = f32(f32(f32(beh[0] * trX) + f32(f32(sigS / stX) * f32(1 - trX) * 0.55 * pal0[0])) * mScale);
                      const bodyG = f32(f32(f32(beh[1] * trY) + f32(f32(sigS / stY) * f32(1 - trY) * 0.55 * pal0[1])) * mScale);
                      const bodyB = f32(f32(f32(beh[2] * trZ) + f32(f32(sigS / stZ) * f32(1 - trZ) * 0.55 * pal0[2])) * mScale);
                      const fMix = f32(F + f32(f32(0.82 - F) * metallic));
                      const rfR = f32(refl[0] * f32(1 + f32(f32(pal0[0] - 1) * metallic)));
                      const rfG = f32(refl[1] * f32(1 + f32(f32(pal0[1] - 1) * metallic)));
                      const rfB = f32(refl[2] * f32(1 + f32(f32(pal0[2] - 1) * metallic)));
                      col = [f32(bodyR + f32(f32(rfR - bodyR) * fMix)), f32(bodyG + f32(f32(rfG - bodyG) * fMix)), f32(bodyB + f32(f32(rfB - bodyB) * fMix))];
                    }
                  }
                  let fieldAccum = 0;
                  for (let i = 0; i < parcelCount; i++) {
                    const base = i * 6;
                    const relX = f32(ent[base] - eyeX), relY = f32(ent[base + 1] - eyeY), relZ = f32(ent[base + 2] - eyeZ);
                    const proj = f32(relX * ray[0] + relY * ray[1] + relZ * ray[2]);
                    if (proj > 0.05) {
                      const cX = f32(relX - f32(ray[0] * proj)), cY = f32(relY - f32(ray[1] * proj)), cZ = f32(relZ - f32(ray[2] * proj));
                      fieldAccum = f32(fieldAccum + f32(refExpMinus(f32(f32(cX * cX + cY * cY + cZ * cZ) * invR2)) * 0.09));
                    }
                  }
                  if (law === 2) {
                    const hitY = f32(f32(0.32 - eyeY) / (Math.abs(ray[1]) < 0.001 ? -0.001 : ray[1]));
                    if (hitY > 0.05 && hitY < 10) {
                      const wx = f32(eyeX + f32(ray[0] * hitY)), wz = f32(eyeZ + f32(ray[2] * hitY));
                      if (Math.abs(wx) <= 1.05 && Math.abs(wz) <= 1.05) {
                        const lxi = Math.max(0, Math.min(31, Math.trunc(((wx + 1.05) / 2.10) * 31)));
                        const lzi = Math.max(0, Math.min(31, Math.trunc(((wz + 1.05) / 2.10) * 31)));
                        const hCell = f32(f32(lat[lzi * 32 + lxi] * 9.5367432e-7) * 0.42);
                        fieldAccum = f32(fieldAccum + f32(0.28 + f32(Math.abs(hCell) * 2.2)));
                      }
                    }
                  }
                  if (fieldAccum > 1e-4) {
                    const w = refSat(fieldAccum);
                    const pMix = refSat(f32(w * 0.65));
                    const gain = f32(0.26 + f32(emissive * 0.85));
                    const mR = f32(f32(pal0[0] + f32(f32(pal2[0] - pal0[0]) * pMix)) * gain);
                    const mG = f32(f32(pal0[1] + f32(f32(pal2[1] - pal0[1]) * pMix)) * gain);
                    const mB = f32(f32(pal0[2] + f32(f32(pal2[2] - pal0[2]) * pMix)) * gain);
                    const blend = f32(w * 0.55);
                    col = [f32(col[0] + f32(f32(mR - col[0]) * blend)), f32(col[1] + f32(f32(mG - col[1]) * blend)), f32(col[2] + f32(f32(mB - col[2]) * blend))];
                  }
                  if (horizR > 0.01) {
                    const ocX = eyeX, ocY = f32(eyeY - 0.50), ocZ = eyeZ;
                    const b = f32(ocX * ray[0] + ocY * ray[1] + ocZ * ray[2]);
                    const impact = f32(Math.sqrt(Math.max(0, f32(ocX * ocX + ocY * ocY + ocZ * ocZ - b * b))));
                    const pr = f32(refPeak(f32(impact - f32(horizR * 1.07)), 0.020) * 1.85);
                    col = [f32(col[0] + f32(pal1[0] * pr)), f32(col[1] + f32(pal1[1] * pr)), f32(col[2] + f32(pal1[2] * pr))];
                  }
                  hdr = col;
                }
              }

              packed = refPackPixel(px, py, hdr[0], hdr[1], hdr[2], ap);
            }

            const pixIdx = py * width + px;
            const hNew = refMixPixelDigest(px, py, packed);
            const hContrib = tilePlan.isPartialDelta
              ? (hNew - refMixPixelDigest(px, py, rgbaU32[pixIdx])) >>> 0
              : hNew;
            rgbaU32[pixIdx] = packed;
            wgDigest = (wgDigest + hContrib) >>> 0;
          }
        }
        if (wgDigest !== 0) {
          shardDigests[shard] = (shardDigests[shard] + wgDigest) >>> 0;
        }
      }
    }
  }

  return {
    width,
    height,
    rgbaBytes: new Uint8Array(rgbaU32.buffer, rgbaU32.byteOffset, rgbaU32.byteLength),
    rgbaU32,
    shardDigests,
    tilePlan,
    pixelsEvaluated,
  };
}

/**
 * Computes quantitative pixel-level differential metrology between two RGBA8888 optical plates
 * (e.g. `softspace_optics.wasm` vs `SOFTSPACE_OPTICS_WGSL` on GPU or pure-TS reference).
 */
export function computeOpticalDifferentialMetrics(
  rgbaA: Uint8Array,
  rgbaB: Uint8Array,
  width: number,
  height: number
): OpticalDifferentialMetrics {
  const pixelCount = width * height;
  const byteLen = pixelCount * 4;
  if (rgbaA.byteLength < byteLen || rgbaB.byteLength < byteLen) {
    throw new RangeError(`Expected at least ${byteLen} RGBA bytes, got ${rgbaA.byteLength} and ${rgbaB.byteLength}`);
  }
  let sumAbs = 0;
  let sumSq = 0;
  let maxChannelDiff = 0;
  let sumLA = 0;
  let sumLB = 0;
  let sumLAA = 0;
  let sumLBB = 0;
  let sumLAB = 0;

  const apRad = Math.max(1, 0.5 * Math.min(width, height) - 1);
  const apR2 = apRad * apRad;
  let outerPixels = 0;
  let outerExactMatches = 0;

  for (let y = 0; y < height; y++) {
    const dy = y + 0.5 - height * 0.5;
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const ar = rgbaA[idx], ag = rgbaA[idx + 1], ab = rgbaA[idx + 2];
      const br = rgbaB[idx], bg = rgbaB[idx + 1], bb = rgbaB[idx + 2];
      const dr = Math.abs(ar - br);
      const dg = Math.abs(ag - bg);
      const db = Math.abs(ab - bb);
      sumAbs += dr + dg + db;
      sumSq += dr * dr + dg * dg + db * db;
      if (dr > maxChannelDiff) maxChannelDiff = dr;
      if (dg > maxChannelDiff) maxChannelDiff = dg;
      if (db > maxChannelDiff) maxChannelDiff = db;

      const la = 0.2126 * ar + 0.7152 * ag + 0.0722 * ab;
      const lb = 0.2126 * br + 0.7152 * bg + 0.0722 * bb;
      sumLA += la;
      sumLB += lb;
      sumLAA += la * la;
      sumLBB += lb * lb;
      sumLAB += la * lb;

      const dx = x + 0.5 - width * 0.5;
      if (dx * dx + dy * dy >= apR2) {
        outerPixels++;
        if (Math.max(dr, dg, db) <= 4) {
          outerExactMatches++;
        }
      }
    }
  }

  const channels = Math.max(1, pixelCount * 3);
  const maeRgb = sumAbs / channels;
  const mseRgb = sumSq / channels;
  const rmseRgb = Math.sqrt(mseRgb);
  const psnrDb = mseRgb <= 1e-12 ? 99.99 : 20 * Math.log10(255 / rmseRgb);

  const n = Math.max(1, pixelCount);
  const cov = sumLAB - (sumLA * sumLB) / n;
  const varA = Math.max(0, sumLAA - (sumLA * sumLA) / n);
  const varB = Math.max(0, sumLBB - (sumLB * sumLB) / n);
  const denom = Math.sqrt(varA * varB);
  const pearsonLuma = denom > 1e-9 ? Math.max(-1, Math.min(1, cov / denom)) : varA === 0 && varB === 0 ? 1 : 0;

  return {
    width,
    height,
    pixelCount,
    maeRgb,
    rmseRgb,
    psnrDb,
    maxChannelDiff,
    pearsonLuma,
    apertureBlackExactMatchRate: outerPixels > 0 ? outerExactMatches / outerPixels : 1,
    sha256A: new IncrementalSha256().update(rgbaA.subarray(0, byteLen)).digestHex(),
    sha256B: new IncrementalSha256().update(rgbaB.subarray(0, byteLen)).digestHex(),
  };
}

// ============================================================================
// Capability Detection & Device Probe
// ============================================================================

interface NavigatorGpuLike {
  requestAdapter(opts?: { powerPreference?: string }): Promise<WgAdapter | null>;
  getPreferredCanvasFormat?: () => string;
}

function getNavigatorGpu(): NavigatorGpuLike | null {
  if (typeof navigator === 'undefined') return null;
  const nav = navigator as unknown as { gpu?: NavigatorGpuLike };
  if (!nav.gpu || typeof nav.gpu.requestAdapter !== 'function') return null;
  return nav.gpu;
}

/** Synchronous WebGPU optical compute capability check (safe in browser, Worker, and Node). */
export function isWebGpuOpticsAvailable(): boolean {
  return getNavigatorGpu() !== null;
}

function formatOpticsAdapterName(info: WgAdapterInfo | undefined): string {
  if (!info) return 'WebGPU adapter';
  const desc = (info.description || '').trim();
  if (desc) return desc;
  const parts = [info.vendor, info.architecture, info.device]
    .map((s) => (s || '').trim())
    .filter(Boolean);
  return parts.length > 0 ? parts.join(' ') : 'WebGPU adapter';
}

/**
 * Probes for a WebGPU adapter and device capable of hosting `WebGpuOpticsCavity`.
 * Returns `{ available: false, reason }` cleanly without throwing when absent or unsupported,
 * allowing callers to fall back seamlessly to `softspace_optics.wasm`.
 */
export async function probeWebGpuOpticsDevice(): Promise<WebGpuOpticsDeviceProbe> {
  const gpu = getNavigatorGpu();
  if (!gpu) {
    return {
      available: false,
      isFallbackAdapter: false,
      adapterName: 'unavailable',
      preferredCanvasFormat: 'bgra8unorm',
      reason: 'navigator_gpu_absent',
      adapter: null,
      device: null,
    };
  }

  let adapter: WgAdapter | null = null;
  try {
    adapter = await gpu.requestAdapter({ powerPreference: 'high-performance' });
    if (!adapter) adapter = await gpu.requestAdapter();
  } catch {
    adapter = null;
  }

  if (!adapter) {
    return {
      available: false,
      isFallbackAdapter: false,
      adapterName: 'unavailable',
      preferredCanvasFormat: 'bgra8unorm',
      reason: 'adapter_unavailable',
      adapter: null,
      device: null,
    };
  }

  const lim: WgAdapterLimits = adapter.limits || {};
  const maxStorage = lim.maxStorageBuffersPerShaderStage ?? 8;
  const maxWorkgroupStorage = lim.maxComputeWorkgroupStorageSize ?? 16384;
  if (maxStorage < 6 || maxWorkgroupStorage < 4096) {
    return {
      available: false,
      isFallbackAdapter: Boolean(adapter.isFallbackAdapter),
      adapterName: formatOpticsAdapterName(adapter.info),
      preferredCanvasFormat: 'bgra8unorm',
      reason: 'adapter_limits_insufficient',
      adapter,
      device: null,
    };
  }

  let device: WgOpticsDevice | null = null;
  try {
    device = (await adapter.requestDevice()) as unknown as WgOpticsDevice;
  } catch {
    device = null;
  }

  if (!device) {
    return {
      available: false,
      isFallbackAdapter: Boolean(adapter.isFallbackAdapter),
      adapterName: formatOpticsAdapterName(adapter.info),
      preferredCanvasFormat: 'bgra8unorm',
      reason: 'device_request_failed',
      adapter,
      device: null,
    };
  }

  let info = adapter.info;
  if ((!info || (!info.description && !info.vendor)) && adapter.requestAdapterInfo) {
    try {
      info = await adapter.requestAdapterInfo();
    } catch {
      // ignore metadata lookup failures
    }
  }

  const preferredCanvasFormat =
    typeof gpu.getPreferredCanvasFormat === 'function' ? gpu.getPreferredCanvasFormat() : 'bgra8unorm';

  return {
    available: true,
    isFallbackAdapter: Boolean(adapter.isFallbackAdapter),
    adapterName: formatOpticsAdapterName(info),
    preferredCanvasFormat,
    reason: 'ok',
    adapter,
    device,
  };
}

// ============================================================================
// Native Desktop `denserender` (`wgpu`) 4K Capability Handshake
// ============================================================================

export type NativeDenserenderFetch = (
  input: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string; signal?: AbortSignal }
) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

export interface NativeDenserenderProbeOptions {
  /** Explicit loopback capability URL (e.g. `http://127.0.0.1:7440/v1/capabilities`). */
  readonly endpointUrl?: string;
  /** Caller session origin override (defaults to `globalThis.location?.origin`). */
  readonly sessionOrigin?: string;
  /** Maximum handshake latency budget in milliseconds (default: 350 ms). */
  readonly timeoutMs?: number;
  /** Injectable fetch implementation for deterministic tests. */
  readonly fetchImpl?: NativeDenserenderFetch;
}

export interface NativeDenserenderProbeResult {
  readonly available: boolean;
  readonly isolated: boolean;
  readonly reason: string;
  readonly schema: string;
  readonly engine: 'denserender' | 'none';
  readonly backend: 'wgpu' | 'vulkan' | 'metal' | 'dx12' | 'unknown';
  readonly adapterName: string;
  readonly maxWidth: number;
  readonly maxHeight: number;
  readonly supports4k: boolean;
  readonly formats: readonly string[];
  readonly hwm1Oracle: boolean;
  readonly capabilityUrl: string | null;
  readonly renderEndpoint: string | null;
  readonly latencyMs: number;
}

export interface NativeDenserenderRouteDecision {
  readonly route: 'denserender-native-4k' | 'webgpu-cavity' | 'wasm-simd';
  readonly reason: string;
  readonly renderEndpoint: string | null;
}

export interface NativeDenserenderFrameRequest {
  readonly width: number;
  readonly height: number;
  readonly mode: 0 | 1 | 2 | 3;
  readonly frameTick: number;
  readonly sceneGen: number;
  readonly format?: 'rgba8' | 'bgra8' | 'nv12';
  readonly uniforms: Float32Array;
}

export interface NativeDenserenderFrameResult {
  readonly ok: boolean;
  readonly status: 'rendered' | 'refused' | 'unreachable';
  readonly reason: string;
  readonly width: number;
  readonly height: number;
  readonly frameSha256: string;
  readonly hwm1FrameHex: string | null;
  readonly renderMs: number;
}

/** Returns true strictly for loopback HTTP(S) origins (`127.0.0.1`, `localhost`, `[::1]`). */
export function isLoopbackOrigin(originOrUrl: string): boolean {
  if (!originOrUrl || typeof originOrUrl !== 'string') return false;
  try {
    const u = new URL(originOrUrl);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
    const host = u.hostname.toLowerCase();
    return host === '127.0.0.1' || host === 'localhost' || host === '::1' || host === '[::1]';
  } catch {
    return false;
  }
}

function readCurrentLocationOrigin(): string | null {
  const loc = (globalThis as { location?: { origin?: string } }).location;
  if (!loc || typeof loc.origin !== 'string' || loc.origin === 'null') return null;
  return loc.origin;
}

function makeUnavailableDenserenderProbe(
  reason: string,
  isolated: boolean,
  capabilityUrl: string | null,
  latencyMs = 0
): NativeDenserenderProbeResult {
  return {
    available: false,
    isolated,
    reason,
    schema: '',
    engine: 'none',
    backend: 'unknown',
    adapterName: 'unavailable',
    maxWidth: 0,
    maxHeight: 0,
    supports4k: false,
    formats: [],
    hwm1Oracle: false,
    capabilityUrl,
    renderEndpoint: null,
    latencyMs,
  };
}

/**
 * Clean zero-dependency capability handshake for sovereign local desktop sessions to detect a
 * running local `denserender` (`components/denserender/engines/wgpu`) 4K endpoint.
 *
 * Strictly preserves web-vessel isolation:
 *   - Remote web origins (`https://computer.aquariuslab.org`, etc.) return immediately with
 *     `{ available: false, isolated: true, reason: 'web_vessel_isolated' }` and perform ZERO
 *     network probes against loopback.
 *   - Non-loopback explicit endpoints are refused (`non_loopback_endpoint_refused`).
 */
export async function probeNativeDenserenderBridge(
  opts: NativeDenserenderProbeOptions = {}
): Promise<NativeDenserenderProbeResult> {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const sessionOrigin = opts.sessionOrigin ?? readCurrentLocationOrigin();

  // Strictly enforce web-vessel isolation: remote web sessions never probe loopback
  if (sessionOrigin !== null && !isLoopbackOrigin(sessionOrigin)) {
    return makeUnavailableDenserenderProbe('web_vessel_isolated', true, null, 0);
  }

  let targetUrl: string | null = null;
  if (opts.endpointUrl) {
    if (!isLoopbackOrigin(opts.endpointUrl)) {
      return makeUnavailableDenserenderProbe('non_loopback_endpoint_refused', true, null, 0);
    }
    targetUrl = opts.endpointUrl;
  } else if (sessionOrigin && isLoopbackOrigin(sessionOrigin)) {
    targetUrl = `${sessionOrigin.replace(/\/$/, '')}/api/local-softspace/denserender/capabilities`;
  } else {
    return makeUnavailableDenserenderProbe('desktop_loopback_absent', true, null, 0);
  }

  const fetchFn: NativeDenserenderFetch | null =
    opts.fetchImpl ??
    (typeof fetch === 'function' ? (fetch as unknown as NativeDenserenderFetch) : null);
  if (!fetchFn) {
    return makeUnavailableDenserenderProbe('fetch_unavailable', false, targetUrl, 0);
  }

  const timeoutMs = Math.max(50, Math.min(5000, Math.floor(opts.timeoutMs ?? 350)));
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const resp = await fetchFn(targetUrl, {
      method: 'GET',
      headers: {
        accept: 'application/json',
        'x-softspace-bridge-schema': DENSERENDER_BRIDGE_SCHEMA,
      },
      signal: controller?.signal,
    });
    const latencyMs = Math.max(0, (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0);
    if (!resp || !resp.ok) {
      return makeUnavailableDenserenderProbe(`http_${resp?.status ?? 0}`, false, targetUrl, latencyMs);
    }

    const body = (await resp.json()) as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      return makeUnavailableDenserenderProbe('invalid_capability_payload', false, targetUrl, latencyMs);
    }
    const schema = typeof body.schema === 'string' ? body.schema : '';
    const engineRaw = typeof body.engine === 'string' ? body.engine.toLowerCase() : '';
    if (engineRaw !== 'denserender' || (schema !== DENSERENDER_BRIDGE_SCHEMA && schema !== 'denserender.wgpu.v1')) {
      return makeUnavailableDenserenderProbe('schema_mismatch', false, targetUrl, latencyMs);
    }

    const backendRaw = typeof body.backend === 'string' ? body.backend.toLowerCase() : 'wgpu';
    const backend: NativeDenserenderProbeResult['backend'] =
      backendRaw === 'wgpu' || backendRaw === 'vulkan' || backendRaw === 'metal' || backendRaw === 'dx12'
        ? backendRaw
        : 'unknown';
    const maxWidth = typeof body.maxWidth === 'number' && Number.isFinite(body.maxWidth) ? Math.floor(body.maxWidth) : 0;
    const maxHeight = typeof body.maxHeight === 'number' && Number.isFinite(body.maxHeight) ? Math.floor(body.maxHeight) : 0;
    const supports4k = maxWidth >= 3840 && maxHeight >= 2160;
    const formats = Array.isArray(body.formats)
      ? body.formats.filter((v): v is string => typeof v === 'string' && v.length > 0 && v.length <= 16)
      : ['rgba8'];
    const adapterName =
      typeof body.adapterName === 'string' && body.adapterName.trim().length > 0
        ? body.adapterName.trim()
        : `denserender-${backend}`;
    const hwm1Oracle = Boolean(body.hwm1Oracle);

    let renderEndpoint: string | null = null;
    if (typeof body.renderEndpoint === 'string' && body.renderEndpoint.length > 0) {
      const resolved = new URL(body.renderEndpoint, targetUrl).toString();
      if (!isLoopbackOrigin(resolved)) {
        return makeUnavailableDenserenderProbe('non_loopback_render_endpoint_refused', true, targetUrl, latencyMs);
      }
      renderEndpoint = resolved;
    } else {
      renderEndpoint = new URL('./frame', targetUrl).toString();
    }

    return {
      available: true,
      isolated: false,
      reason: 'ok',
      schema,
      engine: 'denserender',
      backend,
      adapterName,
      maxWidth,
      maxHeight,
      supports4k,
      formats,
      hwm1Oracle,
      capabilityUrl: targetUrl,
      renderEndpoint,
      latencyMs,
    };
  } catch (err) {
    const latencyMs = Math.max(0, (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0);
    const name = err instanceof Error ? err.name : '';
    const reason = name === 'AbortError' ? 'handshake_timeout' : 'endpoint_unreachable';
    return makeUnavailableDenserenderProbe(reason, false, targetUrl, latencyMs);
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
}

/**
 * Selects the optimal optical backend route for a requested frame without breaking web-vessel
 * isolation: routes 4K (or `qualityTier === '4k'`) frames on sovereign local desktop sessions
 * to the probed native `denserender` (`wgpu`) endpoint, falling back to VRAM `webgpu-cavity`
 * or `wasm-simd`.
 */
export function selectNativeDenserenderRoute(
  probe: NativeDenserenderProbeResult | null,
  req: {
    readonly width: number;
    readonly height: number;
    readonly qualityTier?: 'kb-lite' | 'balanced' | 'photoreal' | '4k';
    readonly webgpuReady: boolean;
  }
): NativeDenserenderRouteDecision {
  const wants4k = req.qualityTier === '4k' || req.width >= 2560 || req.height >= 1440;
  if (
    probe &&
    probe.available &&
    !probe.isolated &&
    probe.supports4k &&
    probe.renderEndpoint &&
    isLoopbackOrigin(probe.renderEndpoint) &&
    wants4k &&
    req.width <= probe.maxWidth &&
    req.height <= probe.maxHeight
  ) {
    return {
      route: 'denserender-native-4k',
      reason: `native_${probe.backend}_4k`,
      renderEndpoint: probe.renderEndpoint,
    };
  }
  if (req.webgpuReady) {
    return {
      route: 'webgpu-cavity',
      reason: probe && probe.isolated ? 'web_vessel_isolated' : 'webgpu_resident',
      renderEndpoint: null,
    };
  }
  return {
    route: 'wasm-simd',
    reason: 'wasm_fallback',
    renderEndpoint: null,
  };
}

/**
 * Dispatches a resolution-unbounded frame descriptor to a verified loopback `denserender` (`wgpu`) endpoint.
 * Strictly refuses non-loopback or unprobed endpoints.
 */
export async function dispatchNativeDenserenderFrame(
  probe: NativeDenserenderProbeResult,
  req: NativeDenserenderFrameRequest,
  opts: { timeoutMs?: number; fetchImpl?: NativeDenserenderFetch } = {}
): Promise<NativeDenserenderFrameResult> {
  if (!isValidOpticsMode(req.mode)) {
    return {
      ok: false,
      status: 'refused',
      reason: 'invalid_mode',
      width: req.width,
      height: req.height,
      frameSha256: '',
      hwm1FrameHex: null,
      renderMs: 0,
    };
  }
  if (!probe.available || probe.isolated || !probe.renderEndpoint || !isLoopbackOrigin(probe.renderEndpoint)) {
    return {
      ok: false,
      status: 'refused',
      reason: 'denserender_endpoint_not_authorized',
      width: req.width,
      height: req.height,
      frameSha256: '',
      hwm1FrameHex: null,
      renderMs: 0,
    };
  }
  const fetchFn: NativeDenserenderFetch | null =
    opts.fetchImpl ??
    (typeof fetch === 'function' ? (fetch as unknown as NativeDenserenderFetch) : null);
  if (!fetchFn) {
    return {
      ok: false,
      status: 'unreachable',
      reason: 'fetch_unavailable',
      width: req.width,
      height: req.height,
      frameSha256: '',
      hwm1FrameHex: null,
      renderMs: 0,
    };
  }
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), Math.max(50, opts.timeoutMs ?? 2000)) : null;
  try {
    const resp = await fetchFn(probe.renderEndpoint, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
        'x-softspace-bridge-schema': DENSERENDER_BRIDGE_SCHEMA,
      },
      body: JSON.stringify({
        schema: DENSERENDER_BRIDGE_SCHEMA,
        width: req.width,
        height: req.height,
        mode: req.mode,
        frameTick: req.frameTick,
        sceneGen: req.sceneGen,
        format: req.format ?? 'rgba8',
        uniforms: Array.from(req.uniforms.subarray(0, OPTICS_CAVITY_UNIFORM_SLOTS)),
      }),
      signal: controller?.signal,
    });
    const renderMs = Math.max(0, (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0);
    if (!resp || !resp.ok) {
      return {
        ok: false,
        status: 'unreachable',
        reason: `http_${resp?.status ?? 0}`,
        width: req.width,
        height: req.height,
        frameSha256: '',
        hwm1FrameHex: null,
        renderMs,
      };
    }
    const body = (await resp.json()) as Record<string, unknown> | null;
    if (!body || body.ok !== true || typeof body.frameSha256 !== 'string') {
      return {
        ok: false,
        status: 'refused',
        reason: 'invalid_render_receipt',
        width: req.width,
        height: req.height,
        frameSha256: '',
        hwm1FrameHex: null,
        renderMs,
      };
    }
    return {
      ok: true,
      status: 'rendered',
      reason: 'ok',
      width: typeof body.width === 'number' ? body.width : req.width,
      height: typeof body.height === 'number' ? body.height : req.height,
      frameSha256: body.frameSha256,
      hwm1FrameHex: typeof body.hwm1FrameHex === 'string' ? body.hwm1FrameHex : null,
      renderMs,
    };
  } catch {
    const renderMs = Math.max(0, (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0);
    return {
      ok: false,
      status: 'unreachable',
      reason: 'dispatch_failed',
      width: req.width,
      height: req.height,
      frameSha256: '',
      hwm1FrameHex: null,
      renderMs,
    };
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
}

// ============================================================================
// Persistent VRAM Optical Compute Cavity (`WebGpuOpticsCavity`)
// ============================================================================

export interface WebGpuOpticsCavityOptions {
  readonly device: WgOpticsDevice;
  readonly canvasContext?: WgOpticsCanvasContext | null;
  readonly canvasFormat?: string;
  readonly maxWidth?: number;
  readonly maxHeight?: number;
  readonly adapterName?: string;
  readonly isFallbackAdapter?: boolean;
  readonly hopKey?: Uint8Array;
  readonly commitKey?: Uint8Array;
  readonly onDeviceLost?: (info: WgDeviceLostInfo) => void;
}

export interface WebGpuOpticsDispatchInput {
  readonly width: number;
  readonly height: number;
  readonly mode: 0 | 1 | 2 | 3;
  readonly stage: 0 | 1 | 2;
  readonly sceneGen: number;
  readonly dirtyMask: number;
  readonly uniforms: Float32Array;
  readonly entities: Float32Array | null;
  readonly lattice: Int32Array | null;
  readonly harmonics: Float32Array | null;
  /** Optional explicit screen-space dirty regions for Hilbert N2 partial tile dispatch. */
  readonly dirtyRects?: ReadonlyArray<OpticsDirtyRect>;
  /** Optional explicit Hilbert-ranked N2 dirty-tile bitmask for partial tile dispatch. */
  readonly dirtyTileBitmask?: Uint32Array;
  /** Present straight from VRAM to the attached WebGPU canvas context when true (default: true). */
  readonly presentToCanvas?: boolean;
}

export interface WebGpuOpticsDispatchReceipt {
  readonly frameTick: number;
  readonly width: number;
  readonly height: number;
  readonly workgroupsX: number;
  readonly workgroupsY: number;
  readonly workgroupsZ: number;
  readonly totalWorkgroups: number;
  readonly totalTiles: number;
  readonly dirtyTileCount: number;
  readonly skippedTileCount: number;
  readonly tileWorkReductionRatio: number;
  readonly isStaticFrame: boolean;
  readonly isPartialTileUpdate: boolean;
  readonly dirtyTileBitmaskWords: number;
  readonly presentedOnGpu: boolean;
  readonly descriptorH2dBytes: number;
  readonly rgbaD2hBytes: number;
  readonly innerLoopPcieTransfers: number;
  readonly dispatchMs: number;
}

export interface WebGpuOpticsMetrics {
  readonly backend: 'webgpu-cavity';
  readonly adapterName: string;
  readonly isFallbackAdapter: boolean;
  readonly maxPlateWidth: number;
  readonly maxPlateHeight: number;
  readonly plateCapacityBytes: number;
  readonly tileSize: number;
  readonly totalBufferAllocations: number;
  readonly warmupBufferAllocations: number;
  readonly steadyStateBufferAllocations: number;
  readonly steadyStateBufferDestroys: number;
  readonly innerLoopPcieTransfers: number;
  readonly fullFrameRgbaD2hCopies: number;
  readonly fullFrameRgbaD2hBytes: number;
  readonly digestReadbackCalls: number;
  readonly digestReadbackBytesTotal: number;
  readonly descriptorH2dBytesTotal: number;
  readonly framesDispatched: number;
  readonly framesPresentedOnGpu: number;
  readonly framesSealed: number;
  readonly staticFramesSkipped: number;
  readonly partialTileFramesDispatched: number;
  readonly totalOpticalTilesScheduled: number;
  readonly totalOpticalTilesSkipped: number;
  readonly totalWorkgroupsDispatched: number;
  readonly totalWorkgroupsSaved: number;
  readonly lastFrameMs: number;
  readonly lastHwm1Status: 'unsealed' | 'verified' | 'altered' | 'state_mismatch';
  readonly lastCommit: OpticsHwm1Commit | null;
}

/**
 * Persistent VRAM WebGPU optical compute cavity (`WebGpuOpticsCavity`).
 *
 * Pre-allocates all GPU buffers once (uniforms, entities, lattice, harmonics, RGBA8888 plate,
 * 16-shard digest accumulator, Hilbert N2 dirty-tile schedule buffer, and 2 x 64 B persistent
 * MAP_READ staging ring slots).
 * Steady-state frame dispatches perform:
 *   - 0 `createBuffer` allocations
 *   - 0 `buffer.destroy` calls
 *   - 0 full-frame RGBA D2H readbacks on the live presentation path
 *   - 0 inner-loop PCIe transfers / stalls (`inner_loop_pcie_transfers == 0`)
 *   - 0 optical compute workgroups on static camera/scene frames (VRAM re-present only)
 *   - Partial Hilbert N2 dirty-tile dispatches on localized entity/glyph updates with bit-exact
 *     full-plate 16-shard digest maintenance
 *   - Optional coarse INV-003 boundary commits reading only 64 B (`16 x u32`) to seal a
 *     160 B `HWM1-ORACLE` frame over the 16-shard Merkle root.
 */
export class WebGpuOpticsCavity {
  private readonly device: WgOpticsDevice;
  private readonly canvasContext: WgOpticsCanvasContext | null;
  private readonly canvasFormat: string;
  private readonly adapterName: string;
  private readonly isFallbackAdapter: boolean;
  private readonly hopKey: Uint8Array;
  private readonly commitKey: Uint8Array;

  private maxPlateW: number;
  private maxPlateH: number;
  private plateCapacityBytes: number;
  private tileScheduleCapacityBytes: number;

  // Persistent GPU-resident VRAM buffers (allocated once; grow-only if viewport exceeds capacity)
  private uniformsBuf: WgBuffer;
  private entitiesBuf: WgBuffer;
  private latticeBuf: WgBuffer;
  private harmonicsBuf: WgBuffer;
  private rgbaPlateBuf: WgBuffer;
  private shardDigestBuf: WgBuffer;
  private dirtyTileScheduleBuf: WgBuffer;
  // Persistent double-buffered 64 B MAP_READ staging ring (zero per-commit createBuffer/destroy)
  private digestStagingRing: [WgBuffer, WgBuffer];
  private digestRingCursor = 0;

  // Reusable host-side Hilbert schedule & entity diffing scratch (zero steady-state heap churn)
  private hostScheduleWords: Uint32Array;
  private cachedHilbertMap: CachedHilbertPlateMap | null = null;
  private lastEntitiesSnapshot = new Float32Array(OPTICS_CAVITY_MAX_PARCELS * 6);
  private lastEntityCount = 0;

  // Compute & optional zero-copy present pipelines + persistent bind groups
  private readonly computeBindGroupLayout: unknown;
  private readonly computePipeline: unknown;
  private computeBindGroup: unknown;

  private readonly presentBindGroupLayout: unknown | null = null;
  private readonly presentPipeline: unknown | null = null;
  private presentBindGroup: unknown | null = null;

  // Lifecycle & INV-003 chain state
  private disposed = false;
  private deviceLost = false;
  private frameTick = 0;
  private lastW = 0;
  private lastH = 0;
  private lastMode: 0 | 1 | 2 | 3 = 0;
  private lastStage: 0 | 1 | 2 = 0;
  private lastSceneGen = 0;
  private prevShardDigests = new Uint32Array(OPTICS_SHARD_COUNT);
  private prevPulseHash128: Uint8Array = new Uint8Array(16);
  private lastCommit: OpticsHwm1Commit | null = null;
  private lastHwm1Status: 'unsealed' | 'verified' | 'altered' | 'state_mismatch' = 'unsealed';

  // Metrology counters
  private totalBufferAllocations = 0;
  private warmupBufferAllocations = 0;
  private steadyStateBufferAllocations = 0;
  private steadyStateBufferDestroys = 0;
  private fullFrameRgbaD2hCopies = 0;
  private fullFrameRgbaD2hBytes = 0;
  private digestReadbackCalls = 0;
  private digestReadbackBytesTotal = 0;
  private descriptorH2dBytesTotal = 0;
  private framesDispatched = 0;
  private framesPresentedOnGpu = 0;
  private framesSealed = 0;
  private staticFramesSkipped = 0;
  private partialTileFramesDispatched = 0;
  private totalOpticalTilesScheduled = 0;
  private totalOpticalTilesSkipped = 0;
  private totalWorkgroupsDispatched = 0;
  private totalWorkgroupsSaved = 0;
  private lastFrameMs = 0;

  constructor(opts: WebGpuOpticsCavityOptions) {
    this.device = opts.device;
    this.canvasContext = opts.canvasContext ?? null;
    this.canvasFormat = opts.canvasFormat ?? 'bgra8unorm';
    this.adapterName = opts.adapterName ?? 'WebGPU optical cavity';
    this.isFallbackAdapter = Boolean(opts.isFallbackAdapter);
    this.hopKey = opts.hopKey ?? DEFAULT_OPTICS_HOP_KEY;
    this.commitKey = opts.commitKey ?? DEFAULT_OPTICS_COMMIT_KEY;

    this.maxPlateW = Math.max(64, Math.floor(opts.maxWidth ?? OPTICS_CAVITY_DEFAULT_MAX_W));
    this.maxPlateH = Math.max(64, Math.floor(opts.maxHeight ?? OPTICS_CAVITY_DEFAULT_MAX_H));
    this.plateCapacityBytes = this.maxPlateW * this.maxPlateH * 4;
    const maxSchedWords = calcMaxTileScheduleWords(this.maxPlateW, this.maxPlateH);
    this.tileScheduleCapacityBytes = maxSchedWords * 4;
    this.hostScheduleWords = new Uint32Array(maxSchedWords);

    if (this.canvasContext) {
      this.canvasContext.configure({
        device: this.device,
        format: this.canvasFormat,
        alphaMode: 'opaque',
      });
    }

    if (this.device.lost && typeof this.device.lost.then === 'function') {
      void this.device.lost.then((info) => {
        this.deviceLost = true;
        opts.onDeviceLost?.(info ?? { reason: 'unknown', message: 'WebGPU device lost' });
      });
    }

    // Allocate persistent VRAM cavity slab once during initialization (9 persistent buffers)
    this.uniformsBuf = this.allocBuffer(OPTICS_CAVITY_UNIFORM_BYTES, GPU_BUF.UNIFORM | GPU_BUF.COPY_DST, true);
    this.entitiesBuf = this.allocBuffer(OPTICS_CAVITY_ENTITIES_BYTES, GPU_BUF.STORAGE | GPU_BUF.COPY_DST, true);
    this.latticeBuf = this.allocBuffer(OPTICS_CAVITY_LATTICE_BYTES, GPU_BUF.STORAGE | GPU_BUF.COPY_DST, true);
    this.harmonicsBuf = this.allocBuffer(OPTICS_CAVITY_HARMONICS_BYTES, GPU_BUF.STORAGE | GPU_BUF.COPY_DST, true);
    this.rgbaPlateBuf = this.allocBuffer(
      this.plateCapacityBytes,
      GPU_BUF.STORAGE | GPU_BUF.COPY_SRC | GPU_BUF.COPY_DST,
      true
    );
    this.shardDigestBuf = this.allocBuffer(
      OPTICS_DIGEST_READBACK_BYTES,
      GPU_BUF.STORAGE | GPU_BUF.COPY_SRC | GPU_BUF.COPY_DST,
      true
    );
    this.dirtyTileScheduleBuf = this.allocBuffer(
      this.tileScheduleCapacityBytes,
      GPU_BUF.STORAGE | GPU_BUF.COPY_DST,
      true
    );
    this.digestStagingRing = [
      this.allocBuffer(OPTICS_DIGEST_READBACK_BYTES, GPU_BUF.MAP_READ | GPU_BUF.COPY_DST, true),
      this.allocBuffer(OPTICS_DIGEST_READBACK_BYTES, GPU_BUF.MAP_READ | GPU_BUF.COPY_DST, true),
    ];
    this.warmupBufferAllocations = this.totalBufferAllocations;

    // Build compute pipeline & persistent bind group (7 bindings including Hilbert N2 schedule)
    const computeModule = this.device.createShaderModule({ code: SOFTSPACE_OPTICS_WGSL });
    this.computeBindGroupLayout = this.device.createBindGroupLayout({
      entries: [
        { binding: 0, visibility: 0x0004, buffer: { type: 'uniform' } },
        { binding: 1, visibility: 0x0004, buffer: { type: 'read-only-storage' } },
        { binding: 2, visibility: 0x0004, buffer: { type: 'read-only-storage' } },
        { binding: 3, visibility: 0x0004, buffer: { type: 'read-only-storage' } },
        { binding: 4, visibility: 0x0004, buffer: { type: 'storage' } },
        { binding: 5, visibility: 0x0004, buffer: { type: 'storage' } },
        { binding: 6, visibility: 0x0004, buffer: { type: 'read-only-storage' } },
      ],
    });
    const computePipelineLayout = this.device.createPipelineLayout({
      bindGroupLayouts: [this.computeBindGroupLayout],
    });
    this.computePipeline = this.device.createComputePipeline({
      layout: computePipelineLayout,
      compute: { module: computeModule, entryPoint: 'renderOpticsPlate' },
    });
    this.computeBindGroup = this.rebuildComputeBindGroup();

    // Optional zero-copy VRAM present pipeline when WebGPU canvas context & createRenderPipeline exist
    if (this.canvasContext && typeof this.device.createRenderPipeline === 'function') {
      const presentModule = this.device.createShaderModule({ code: SOFTSPACE_OPTICS_PRESENT_WGSL });
      this.presentBindGroupLayout = this.device.createBindGroupLayout({
        entries: [
          { binding: 0, visibility: 0x0002, buffer: { type: 'uniform' } },
          { binding: 1, visibility: 0x0002, buffer: { type: 'read-only-storage' } },
        ],
      });
      const presentLayout = this.device.createPipelineLayout({
        bindGroupLayouts: [this.presentBindGroupLayout],
      });
      this.presentPipeline = this.device.createRenderPipeline({
        layout: presentLayout,
        vertex: { module: presentModule, entryPoint: 'vsFullscreen' },
        fragment: {
          module: presentModule,
          entryPoint: 'fsPresent',
          targets: [{ format: this.canvasFormat }],
        },
        primitive: { topology: 'triangle-list' },
      });
      this.presentBindGroup = this.rebuildPresentBindGroup();
    }
  }

  get isReady(): boolean {
    return !this.disposed && !this.deviceLost;
  }

  get isLost(): boolean {
    return this.deviceLost;
  }

  get dispatchedFrames(): number {
    return this.framesDispatched;
  }

  private allocBuffer(size: number, usage: number, isInit: boolean): WgBuffer {
    const aligned = Math.max(4, (size + 3) & ~3);
    const buf = this.device.createBuffer({ size: aligned, usage });
    this.totalBufferAllocations++;
    if (!isInit) {
      this.steadyStateBufferAllocations++;
    }
    return buf;
  }

  private rebuildComputeBindGroup(): unknown {
    return this.device.createBindGroup({
      layout: this.computeBindGroupLayout,
      entries: [
        { binding: 0, resource: { buffer: this.uniformsBuf } },
        { binding: 1, resource: { buffer: this.entitiesBuf } },
        { binding: 2, resource: { buffer: this.latticeBuf } },
        { binding: 3, resource: { buffer: this.harmonicsBuf } },
        { binding: 4, resource: { buffer: this.rgbaPlateBuf } },
        { binding: 5, resource: { buffer: this.shardDigestBuf } },
        { binding: 6, resource: { buffer: this.dirtyTileScheduleBuf } },
      ],
    });
  }

  private rebuildPresentBindGroup(): unknown | null {
    if (!this.presentBindGroupLayout) return null;
    return this.device.createBindGroup({
      layout: this.presentBindGroupLayout,
      entries: [
        { binding: 0, resource: { buffer: this.uniformsBuf } },
        { binding: 1, resource: { buffer: this.rgbaPlateBuf } },
      ],
    });
  }

  private ensurePlateCapacity(width: number, height: number): void {
    const neededPlateBytes = Math.max(4, width * height * 4);
    const neededSchedWords = calcMaxTileScheduleWords(width, height);
    const neededSchedBytes = neededSchedWords * 4;
    if (neededPlateBytes <= this.plateCapacityBytes && neededSchedBytes <= this.tileScheduleCapacityBytes) {
      return;
    }
    const maxBinding = this.device.limits?.maxStorageBufferBindingSize ?? 134217728;
    if (neededPlateBytes > maxBinding) {
      throw new RangeError(`Plate buffer ${neededPlateBytes} B exceeds maxStorageBufferBindingSize (${maxBinding} B)`);
    }
    if (neededPlateBytes > this.plateCapacityBytes) {
      this.rgbaPlateBuf.destroy();
      this.steadyStateBufferDestroys++;
      this.maxPlateW = Math.max(this.maxPlateW, width);
      this.maxPlateH = Math.max(this.maxPlateH, height);
      this.plateCapacityBytes = neededPlateBytes;
      this.rgbaPlateBuf = this.allocBuffer(
        neededPlateBytes,
        GPU_BUF.STORAGE | GPU_BUF.COPY_SRC | GPU_BUF.COPY_DST,
        false
      );
    }
    if (neededSchedBytes > this.tileScheduleCapacityBytes) {
      this.dirtyTileScheduleBuf.destroy();
      this.steadyStateBufferDestroys++;
      this.tileScheduleCapacityBytes = neededSchedBytes;
      this.hostScheduleWords = new Uint32Array(neededSchedWords);
      this.dirtyTileScheduleBuf = this.allocBuffer(
        neededSchedBytes,
        GPU_BUF.STORAGE | GPU_BUF.COPY_DST,
        false
      );
    }
    this.computeBindGroup = this.rebuildComputeBindGroup();
    if (this.presentBindGroupLayout) {
      this.presentBindGroup = this.rebuildPresentBindGroup();
    }
  }

  private getHilbertMap(width: number, height: number): CachedHilbertPlateMap {
    const tilesX = Math.max(1, Math.ceil(width / OPTICS_HILBERT_TILE_SIZE));
    const tilesY = Math.max(1, Math.ceil(height / OPTICS_HILBERT_TILE_SIZE));
    if (!this.cachedHilbertMap || this.cachedHilbertMap.tilesX !== tilesX || this.cachedHilbertMap.tilesY !== tilesY) {
      this.cachedHilbertMap = buildCachedHilbertPlateMap(tilesX, tilesY);
    }
    return this.cachedHilbertMap;
  }

  /**
   * Dispatches one optical frame entirely inside GPU VRAM using 32x32 Hilbert N2 dirty-tile
   * scheduling:
   *   - Static camera/scene frames dispatch 0 optical tile workgroups (re-presenting the
   *     resident VRAM plate at 0 shader work and 0 B RGBA D2H).
   *   - Partial entity/glyph updates upload only changed descriptors and dispatch ONLY dirty
   *     Hilbert tiles while maintaining a bit-exact full-plate 16-shard digest in VRAM.
   *   - Full-frame redraws reset the 64 B shard digest accumulator and dispatch all Hilbert tiles.
   */
  dispatchFrame(input: WebGpuOpticsDispatchInput): WebGpuOpticsDispatchReceipt {
    if (!this.isReady) {
      throw new Error(this.deviceLost ? 'WebGPU optical cavity device lost' : 'WebGPU optical cavity disposed');
    }
    if (!isValidOpticsMode(input.mode)) {
      throw new RangeError(`invalid_mode: ${input.mode}`);
    }
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const width = Math.max(1, Math.floor(input.width));
    const height = Math.max(1, Math.floor(input.height));
    this.ensurePlateCapacity(width, height);

    let descriptorH2dBytes = 0;
    const isFirst = this.framesDispatched === 0;
    const dimsOrModeChanged = isFirst || width !== this.lastW || height !== this.lastH || input.mode !== this.lastMode;
    const dirty = isFirst ? OPTICS_CAVITY_DIRTY.ALL : input.dirtyMask;

    // Determine Hilbert N2 dirty-tile schedule before overwriting entity snapshot
    const hilbertMap = this.getHilbertMap(width, height);
    let tilePlan: HilbertTilePlan;
    const hasExplicitPartial =
      !dimsOrModeChanged && (input.dirtyRects !== undefined || input.dirtyTileBitmask !== undefined);

    if (dimsOrModeChanged) {
      tilePlan = buildHilbertTilePlan(width, height, {
        mode: 'full',
        reuseScheduleWords: this.hostScheduleWords,
        cachedMap: hilbertMap,
      });
    } else if (hasExplicitPartial) {
      tilePlan = buildHilbertTilePlan(width, height, {
        mode: 'partial',
        dirtyRects: input.dirtyRects,
        dirtyBitmask: input.dirtyTileBitmask,
        reuseScheduleWords: this.hostScheduleWords,
        cachedMap: hilbertMap,
      });
    } else if (dirty === OPTICS_CAVITY_DIRTY.NONE) {
      tilePlan = buildHilbertTilePlan(width, height, {
        mode: 'static',
        reuseScheduleWords: this.hostScheduleWords,
        cachedMap: hilbertMap,
      });
    } else if (
      (input.mode === 1 || input.mode === 3) &&
      dirty === OPTICS_CAVITY_DIRTY.ENTITIES &&
      input.entities &&
      input.entities.length > 0
    ) {
      const stride = input.mode === 3 ? OPTICS_SPLAT_STRIDE_FLOATS : 6;
      const maxItems = input.mode === 3 ? OPTICS_CAVITY_MAX_SPLATS : OPTICS_CAVITY_MAX_PARCELS;
      const nextCount = Math.min(maxItems, Math.floor(input.entities.length / stride));
      const entityRects = projectEntitiesToDirtyRects(
        width,
        height,
        input.uniforms,
        this.lastEntitiesSnapshot,
        this.lastEntityCount,
        input.entities,
        nextCount
      );
      tilePlan = buildHilbertTilePlan(width, height, {
        mode: entityRects.length > 0 ? 'partial' : 'static',
        dirtyRects: entityRects,
        reuseScheduleWords: this.hostScheduleWords,
        cachedMap: hilbertMap,
      });
    } else {
      tilePlan = buildHilbertTilePlan(width, height, {
        mode: 'full',
        reuseScheduleWords: this.hostScheduleWords,
        cachedMap: hilbertMap,
      });
    }

    if ((dirty & OPTICS_CAVITY_DIRTY.UNIFORMS) !== 0) {
      const len = Math.min(input.uniforms.byteLength, OPTICS_CAVITY_UNIFORM_BYTES);
      this.device.queue.writeBuffer(
        this.uniformsBuf,
        0,
        new Uint8Array(input.uniforms.buffer, input.uniforms.byteOffset, len),
        0,
        len
      );
      descriptorH2dBytes += len;
    }
    if ((dirty & OPTICS_CAVITY_DIRTY.ENTITIES) !== 0 && input.entities && input.entities.byteLength > 0) {
      const len = Math.min(input.entities.byteLength, OPTICS_CAVITY_ENTITIES_BYTES);
      this.device.queue.writeBuffer(
        this.entitiesBuf,
        0,
        new Uint8Array(input.entities.buffer, input.entities.byteOffset, len),
        0,
        len
      );
      descriptorH2dBytes += len;
      const copyFloats = Math.min(this.lastEntitiesSnapshot.length, input.entities.length);
      this.lastEntitiesSnapshot.set(input.entities.subarray(0, copyFloats), 0);
      const entityStride = input.mode === 3 ? OPTICS_SPLAT_STRIDE_FLOATS : 6;
      this.lastEntityCount = Math.floor(copyFloats / entityStride);
    }
    if ((dirty & OPTICS_CAVITY_DIRTY.LATTICE) !== 0 && input.lattice && input.lattice.byteLength > 0) {
      const len = Math.min(input.lattice.byteLength, OPTICS_CAVITY_LATTICE_BYTES);
      this.device.queue.writeBuffer(
        this.latticeBuf,
        0,
        new Uint8Array(input.lattice.buffer, input.lattice.byteOffset, len),
        0,
        len
      );
      descriptorH2dBytes += len;
    }
    if ((dirty & OPTICS_CAVITY_DIRTY.HARMONICS) !== 0 && input.harmonics && input.harmonics.byteLength > 0) {
      const len = Math.min(input.harmonics.byteLength, OPTICS_CAVITY_HARMONICS_BYTES);
      this.device.queue.writeBuffer(
        this.harmonicsBuf,
        0,
        new Uint8Array(input.harmonics.buffer, input.harmonics.byteOffset, len),
        0,
        len
      );
      descriptorH2dBytes += len;
    }

    const isStaticFrame = tilePlan.dirtyTileCount === 0;
    const isPartialTileUpdate = !isStaticFrame && tilePlan.isPartialDelta;
    const fullWorkgroups = tilePlan.totalTiles * OPTICS_HILBERT_SUB_WG * OPTICS_HILBERT_SUB_WG;
    let workgroupsX = 0;
    let workgroupsY = 0;
    let workgroupsZ = 0;

    const encoder = this.device.createCommandEncoder();

    if (!isStaticFrame) {
      // Upload compact Hilbert N2 schedule header + bitmask + dirty tile list
      const schedBytes = tilePlan.scheduleWordCount * 4;
      this.device.queue.writeBuffer(
        this.dirtyTileScheduleBuf,
        0,
        new Uint8Array(tilePlan.scheduleWords.buffer, tilePlan.scheduleWords.byteOffset, schedBytes),
        0,
        schedBytes
      );
      // Zero the 64 B GPU shard digest accumulator ONLY on full redraw (partial updates apply modular delta)
      if (!isPartialTileUpdate) {
        this.device.queue.writeBuffer(this.shardDigestBuf, 0, ZERO_DIGEST_BYTES, 0, OPTICS_DIGEST_READBACK_BYTES);
      }

      workgroupsX = OPTICS_HILBERT_SUB_WG;
      workgroupsY = OPTICS_HILBERT_SUB_WG;
      workgroupsZ = tilePlan.dirtyTileCount;

      const pass = encoder.beginComputePass();
      pass.setPipeline(this.computePipeline);
      pass.setBindGroup(0, this.computeBindGroup);
      pass.dispatchWorkgroups(workgroupsX, workgroupsY, workgroupsZ);
      pass.end();
    }

    const totalWorkgroups = workgroupsX * workgroupsY * workgroupsZ;
    const skippedTileCount = Math.max(0, tilePlan.totalTiles - tilePlan.dirtyTileCount);
    const tileWorkReductionRatio =
      tilePlan.totalTiles > 0 ? skippedTileCount / tilePlan.totalTiles : 0;

    let presentedOnGpu = false;
    if (
      input.presentToCanvas !== false &&
      this.canvasContext &&
      this.presentPipeline &&
      this.presentBindGroup &&
      typeof encoder.beginRenderPass === 'function'
    ) {
      const view = this.canvasContext.getCurrentTexture().createView();
      const renderPass = encoder.beginRenderPass({
        colorAttachments: [
          {
            view,
            loadOp: 'clear',
            storeOp: 'store',
            clearValue: { r: 0, g: 0, b: 0, a: 1 },
          },
        ],
      });
      renderPass.setPipeline(this.presentPipeline);
      renderPass.setBindGroup(0, this.presentBindGroup);
      renderPass.draw(3, 1, 0, 0);
      renderPass.end();
      presentedOnGpu = true;
      this.framesPresentedOnGpu++;
    }

    if (!isStaticFrame || presentedOnGpu) {
      this.device.queue.submit([encoder.finish()]);
    }

    this.frameTick++;
    this.framesDispatched++;
    if (isStaticFrame) this.staticFramesSkipped++;
    if (isPartialTileUpdate) this.partialTileFramesDispatched++;
    this.totalOpticalTilesScheduled += tilePlan.dirtyTileCount;
    this.totalOpticalTilesSkipped += skippedTileCount;
    this.totalWorkgroupsDispatched += totalWorkgroups;
    this.totalWorkgroupsSaved += Math.max(0, fullWorkgroups - totalWorkgroups);
    this.lastW = width;
    this.lastH = height;
    this.lastMode = input.mode;
    this.lastStage = input.stage;
    this.lastSceneGen = input.sceneGen;
    this.descriptorH2dBytesTotal += descriptorH2dBytes;
    const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.lastFrameMs = Math.max(0, t1 - t0);

    return {
      frameTick: this.frameTick,
      width,
      height,
      workgroupsX,
      workgroupsY,
      workgroupsZ,
      totalWorkgroups,
      totalTiles: tilePlan.totalTiles,
      dirtyTileCount: tilePlan.dirtyTileCount,
      skippedTileCount,
      tileWorkReductionRatio,
      isStaticFrame,
      isPartialTileUpdate,
      dirtyTileBitmaskWords: tilePlan.bitmaskWordCount,
      presentedOnGpu,
      descriptorH2dBytes,
      rgbaD2hBytes: 0,
      innerLoopPcieTransfers: 0,
      dispatchMs: this.lastFrameMs,
    };
  }

  /**
   * Executes a coarse INV-003 boundary commit over the latest GPU-resident optical plate.
   * Copies ONLY the 64 B GPU-reduced 16-shard digest into the persistent double-buffered
   * `MAP_READ` staging ring (0 buffer allocations, 0 full-frame RGBA D2H copies), computes
   * the 16-shard Merkle root, seals a chained 160 B `HWM1-ORACLE` frame, and self-verifies it.
   */
  async sealFrameCommit(): Promise<{ commit: OpticsHwm1Commit; verification: OpticsHwm1VerifyResult }> {
    if (!this.isReady) {
      throw new Error(this.deviceLost ? 'WebGPU optical cavity device lost' : 'WebGPU optical cavity disposed');
    }
    const readBuf = this.digestStagingRing[this.digestRingCursor];
    this.digestRingCursor ^= 1;

    const encoder = this.device.createCommandEncoder();
    encoder.copyBufferToBuffer(this.shardDigestBuf, 0, readBuf, 0, OPTICS_DIGEST_READBACK_BYTES);
    this.device.queue.submit([encoder.finish()]);
    await this.device.queue.onSubmittedWorkDone();

    await readBuf.mapAsync(GPU_MAP_READ, 0, OPTICS_DIGEST_READBACK_BYTES);
    const mapped = readBuf.getMappedRange(0, OPTICS_DIGEST_READBACK_BYTES);
    const shardDigests = new Uint32Array(OPTICS_SHARD_COUNT);
    shardDigests.set(new Uint32Array(mapped.slice(0, OPTICS_DIGEST_READBACK_BYTES)));
    readBuf.unmap();

    this.digestReadbackCalls++;
    this.digestReadbackBytesTotal += OPTICS_DIGEST_READBACK_BYTES;

    let dirtyShardMask = 0;
    for (let i = 0; i < OPTICS_SHARD_COUNT; i++) {
      if (this.framesSealed === 0 || shardDigests[i] !== this.prevShardDigests[i]) {
        dirtyShardMask |= 1 << i;
      }
    }

    const commit = sealOpticsHwm1Frame({
      frameTick: Math.max(1, this.frameTick),
      width: Math.max(1, this.lastW),
      height: Math.max(1, this.lastH),
      mode: this.lastMode,
      stage: this.lastStage,
      sceneGen: this.lastSceneGen,
      dirtyShardMask,
      shardDigests,
      prevPulseHash128: this.prevPulseHash128,
      hopKey: this.hopKey,
      commitKey: this.commitKey,
    });

    const verification = verifyOpticsHwm1Frame(commit.frameBytes, {
      expectedPrevPulseHash128: this.prevPulseHash128,
      expectedMerkleRoot: commit.merkleRoot,
      hopKey: this.hopKey,
      commitKey: this.commitKey,
    });

    this.lastHwm1Status = verification.status;
    if (verification.ok) {
      this.prevShardDigests.set(shardDigests);
      this.prevPulseHash128 = commit.pulseHash128;
      this.lastCommit = commit;
      this.framesSealed++;
    }

    return { commit, verification };
  }

  getMetrics(): WebGpuOpticsMetrics {
    return {
      backend: 'webgpu-cavity',
      adapterName: this.adapterName,
      isFallbackAdapter: this.isFallbackAdapter,
      maxPlateWidth: this.maxPlateW,
      maxPlateHeight: this.maxPlateH,
      plateCapacityBytes: this.plateCapacityBytes,
      tileSize: OPTICS_HILBERT_TILE_SIZE,
      totalBufferAllocations: this.totalBufferAllocations,
      warmupBufferAllocations: this.warmupBufferAllocations,
      steadyStateBufferAllocations: this.steadyStateBufferAllocations,
      steadyStateBufferDestroys: this.steadyStateBufferDestroys,
      innerLoopPcieTransfers: 0,
      fullFrameRgbaD2hCopies: this.fullFrameRgbaD2hCopies,
      fullFrameRgbaD2hBytes: this.fullFrameRgbaD2hBytes,
      digestReadbackCalls: this.digestReadbackCalls,
      digestReadbackBytesTotal: this.digestReadbackBytesTotal,
      descriptorH2dBytesTotal: this.descriptorH2dBytesTotal,
      framesDispatched: this.framesDispatched,
      framesPresentedOnGpu: this.framesPresentedOnGpu,
      framesSealed: this.framesSealed,
      staticFramesSkipped: this.staticFramesSkipped,
      partialTileFramesDispatched: this.partialTileFramesDispatched,
      totalOpticalTilesScheduled: this.totalOpticalTilesScheduled,
      totalOpticalTilesSkipped: this.totalOpticalTilesSkipped,
      totalWorkgroupsDispatched: this.totalWorkgroupsDispatched,
      totalWorkgroupsSaved: this.totalWorkgroupsSaved,
      lastFrameMs: this.lastFrameMs,
      lastHwm1Status: this.lastHwm1Status,
      lastCommit: this.lastCommit,
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.uniformsBuf.destroy();
    this.entitiesBuf.destroy();
    this.latticeBuf.destroy();
    this.harmonicsBuf.destroy();
    this.rgbaPlateBuf.destroy();
    this.shardDigestBuf.destroy();
    this.dirtyTileScheduleBuf.destroy();
    this.digestStagingRing[0].destroy();
    this.digestStagingRing[1].destroy();
    this.canvasContext?.unconfigure?.();
  }
}
