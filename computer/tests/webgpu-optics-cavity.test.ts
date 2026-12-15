import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { siphash24_128 } from '../src/worker/oracle';
import {
  DENSERENDER_BRIDGE_SCHEMA,
  OPTICS_CAVITY_DIRTY,
  OPTICS_CAVITY_HARMONICS_FLOATS,
  OPTICS_CAVITY_LATTICE_WORDS,
  OPTICS_CAVITY_MAX_PARCELS,
  OPTICS_CAVITY_MAX_SPLATS,
  OPTICS_CAVITY_UNIFORM_SLOTS,
  OPTICS_DIGEST_READBACK_BYTES,
  OPTICS_HILBERT_SUB_WG,
  OPTICS_HILBERT_TILE_SIZE,
  OPTICS_HWM1_FRAME_BYTES,
  OPTICS_SHARD_COUNT,
  OPTICS_SPLAT_STRIDE_FLOATS,
  SOFTSPACE_OPTICS_PRESENT_WGSL,
  SOFTSPACE_OPTICS_WGSL,
  WebGpuOpticsCavity,
  buildHilbertTilePlan,
  buildPhyllotaxisSsplFixture,
  computeOpticalDifferentialMetrics,
  computeOpticsMerkleRoot16,
  decodeSsplToOpticsEntities,
  dispatchNativeDenserenderFrame,
  evaluateSoftspaceOpticsWgslReference,
  hilbertGridOrder,
  hilbertToXy,
  isLoopbackOrigin,
  isMacroMorphologyQuery,
  isValidOpticsMode,
  isWebGpuOpticsAvailable,
  opticsSiphash24_128,
  probeNativeDenserenderBridge,
  probeWebGpuOpticsDevice,
  projectEntitiesToDirtyRects,
  sealOpticsHwm1Frame,
  selectNativeDenserenderRoute,
  synthesizeMacroMorphologySspl,
  verifyOpticsHwm1Frame,
  xyToHilbert,
  type NativeDenserenderFetch,
  type WgOpticsCanvasContext,
  type WgOpticsDevice,
} from '../src/client/plato/webgpuOpticsCavity';
import {
  OPTICS_UNIFORM,
  SoftspaceWasmOpticsPool,
  packOpticsUniforms,
  type WasmOpticsFrameInput,
} from '../src/client/plato/softspaceWasmOptics';
import type { WgBuffer, WgDeviceLostInfo } from '../src/client/array/webgpuBitSlicedArray';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LIVE_OPTICS_WASM_PATH = path.resolve(__dirname, '..', 'public', 'space', 'softspace_optics.wasm');

interface MockBufferRecord {
  id: number;
  size: number;
  usage: number;
  destroyed: boolean;
  backing: Uint8Array;
}

interface MockWebGpuHarness {
  device: WgOpticsDevice;
  canvasContext: WgOpticsCanvasContext;
  buffers: MockBufferRecord[];
  writeBufferCalls: Array<{ bufId: number; offset: number; bytes: number }>;
  copyCalls: Array<{ srcId: number; dstId: number; size: number }>;
  computeDispatches: Array<{ x: number; y: number; z: number }>;
  renderDraws: number;
  queueSubmits: number;
  workDoneSyncs: number;
  triggerDeviceLost: (reason?: string) => void;
}

function createMockWebGpuHarness(): MockWebGpuHarness {
  const buffers: MockBufferRecord[] = [];
  const bufToRec = new WeakMap<WgBuffer, MockBufferRecord>();
  const writeBufferCalls: Array<{ bufId: number; offset: number; bytes: number }> = [];
  const copyCalls: Array<{ srcId: number; dstId: number; size: number }> = [];
  const computeDispatches: Array<{ x: number; y: number; z: number }> = [];
  let renderDraws = 0;
  let queueSubmits = 0;
  let workDoneSyncs = 0;
  let dispatchSeq = 0;

  let resolveLost!: (info: WgDeviceLostInfo) => void;
  const lostPromise = new Promise<WgDeviceLostInfo>((resolve) => {
    resolveLost = resolve;
  });

  // Track bound buffers so mock compute simulates wrapping modular shard digest updates
  let boundShardDigestRec: MockBufferRecord | null = null;
  let boundUniformRec: MockBufferRecord | null = null;
  let boundScheduleRec: MockBufferRecord | null = null;

  const device: WgOpticsDevice = {
    limits: {
      maxBufferSize: 256 * 1024 * 1024,
      maxStorageBufferBindingSize: 128 * 1024 * 1024,
      maxComputeWorkgroupsPerDimension: 65535,
      maxComputeWorkgroupStorageSize: 16384,
      maxComputeInvocationsPerWorkgroup: 256,
      maxStorageBuffersPerShaderStage: 8,
    },
    lost: lostPromise,
    createBuffer: (desc): WgBuffer => {
      const rec: MockBufferRecord = {
        id: buffers.length,
        size: desc.size,
        usage: desc.usage,
        destroyed: false,
        backing: new Uint8Array(desc.size),
      };
      buffers.push(rec);
      const wgBuf: WgBuffer = {
        size: desc.size,
        mapAsync: async () => {},
        getMappedRange: (off = 0, sz = desc.size) =>
          rec.backing.buffer.slice(rec.backing.byteOffset + off, rec.backing.byteOffset + off + sz),
        unmap: () => {},
        destroy: () => {
          rec.destroyed = true;
        },
      };
      bufToRec.set(wgBuf, rec);
      return wgBuf;
    },
    createShaderModule: () => ({}),
    createBindGroupLayout: () => ({}),
    createPipelineLayout: () => ({}),
    createComputePipeline: () => ({}),
    createRenderPipeline: () => ({}),
    createBindGroup: (desc: unknown) => {
      const entries = (desc as { entries?: Array<{ binding: number; resource?: { buffer?: WgBuffer } }> }).entries ?? [];
      for (const e of entries) {
        if (e.binding === 0 && e.resource?.buffer) {
          boundUniformRec = bufToRec.get(e.resource.buffer) ?? boundUniformRec;
        }
        if (e.binding === 5 && e.resource?.buffer) {
          boundShardDigestRec = bufToRec.get(e.resource.buffer) ?? null;
        }
        if (e.binding === 6 && e.resource?.buffer) {
          boundScheduleRec = bufToRec.get(e.resource.buffer) ?? null;
        }
      }
      return {};
    },
    createCommandEncoder: () => ({
      beginComputePass: () => ({
        setPipeline: () => {},
        setBindGroup: () => {},
        dispatchWorkgroups: (x: number, y = 1, z = 1) => {
          dispatchSeq++;
          computeDispatches.push({ x, y, z });
          if (boundShardDigestRec && boundShardDigestRec.size >= OPTICS_DIGEST_READBACK_BYTES) {
            const dv = new DataView(boundShardDigestRec.backing.buffer);
            const uSeed =
              boundUniformRec && boundUniformRec.size >= 16
                ? new DataView(boundUniformRec.backing.buffer).getUint32(12, true)
                : 0;
            const schedFlags =
              boundScheduleRec && boundScheduleRec.size >= 4
                ? new DataView(boundScheduleRec.backing.buffer).getUint32(0, true)
                : 0;
            const isPartial = (schedFlags & 1) !== 0;
            for (let s = 0; s < OPTICS_SHARD_COUNT; s++) {
              const delta =
                (Math.imul((s + 1) * 0x9e3779b1, dispatchSeq) ^ uSeed ^ (x * 131 + y * 17 + z * 7)) >>> 0;
              const prev = isPartial ? dv.getUint32(s * 4, true) : 0;
              dv.setUint32(s * 4, (prev + delta) >>> 0, true);
            }
          }
        },
        end: () => {},
      }),
      beginRenderPass: () => ({
        setPipeline: () => {},
        setBindGroup: () => {},
        draw: () => {
          renderDraws++;
        },
        end: () => {},
      }),
      copyBufferToBuffer: (src, srcOff, dst, dstOff, size) => {
        const sRec = bufToRec.get(src);
        const dRec = bufToRec.get(dst);
        copyCalls.push({ srcId: sRec?.id ?? -1, dstId: dRec?.id ?? -1, size });
        if (sRec && dRec) {
          dRec.backing.set(sRec.backing.subarray(srcOff, srcOff + size), dstOff);
        }
      },
      finish: () => ({}),
    }),
    queue: {
      writeBuffer: (buffer, bufferOffset, data, dataOffset = 0, size) => {
        const rec = bufToRec.get(buffer);
        const src =
          data instanceof ArrayBuffer
            ? new Uint8Array(data)
            : new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
        const elemSize = data instanceof ArrayBuffer ? 1 : (data as Uint8Array).BYTES_PER_ELEMENT || 1;
        const byteOff = dataOffset * elemSize;
        const byteLen = size !== undefined ? size * elemSize : src.byteLength - byteOff;
        if (byteOff + byteLen > src.byteLength || bufferOffset + byteLen > (rec?.size ?? Infinity)) {
          throw new RangeError(
            `writeBuffer out of bounds: byteOff=${byteOff} byteLen=${byteLen} src=${src.byteLength} dst=${rec?.size}`
          );
        }
        writeBufferCalls.push({ bufId: rec?.id ?? -1, offset: bufferOffset, bytes: byteLen });
        if (rec) {
          rec.backing.set(src.subarray(byteOff, byteOff + byteLen), bufferOffset);
        }
      },
      submit: () => {
        queueSubmits++;
      },
      onSubmittedWorkDone: async () => {
        workDoneSyncs++;
      },
    },
    destroy: () => {},
  };

  const canvasContext: WgOpticsCanvasContext = {
    configure: () => {},
    getCurrentTexture: () => ({ createView: () => ({}) }),
    unconfigure: () => {},
  };

  return {
    device,
    canvasContext,
    buffers,
    writeBufferCalls,
    copyCalls,
    computeDispatches,
    get renderDraws() {
      return renderDraws;
    },
    get queueSubmits() {
      return queueSubmits;
    },
    get workDoneSyncs() {
      return workDoneSyncs;
    },
    triggerDeviceLost: (reason = 'destroyed') => {
      resolveLost({ reason, message: `mock device lost: ${reason}` });
    },
  };
}

function makeSampleFrameInput(overrides: Partial<WasmOpticsFrameInput> = {}): WasmOpticsFrameInput {
  const count = 32;
  const px = new Float32Array(count);
  const py = new Float32Array(count);
  const pz = new Float32Array(count);
  const vx = new Float32Array(count);
  const vy = new Float32Array(count);
  const vz = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    px[i] = Math.cos(i * 0.3) * 0.25;
    py[i] = 0.2 + (i / count) * 0.5;
    pz[i] = Math.sin(i * 0.3) * 0.25;
  }
  const latField = new Int32Array(1024);
  const latMom = new Int32Array(1024);
  const amps = new Float64Array(32);
  const phases = new Float64Array(32);
  const acoustic = new Float64Array(32);
  amps[0] = 0.85;
  amps[1] = 0.42;
  return {
    mode: 1,
    width: 1280,
    height: 720,
    time: 1.25,
    yaw: 0.4,
    pitch: 0.25,
    zoom: 1.0,
    count,
    law: 'fluid',
    medium: {
      id: 'water',
      name: 'water',
      ior: 1.333,
      metallic: 0.0,
      emissive: 0.05,
      absorption: [0.35, 0.12, 0.04],
      density: 1.0,
      viscosity: 0.02,
      restitution: 0.4,
      surfaceTension: 0.07,
    },
    palette: [
      [0.18, 0.62, 0.94],
      [0.92, 0.64, 0.22],
      [0.08, 0.28, 0.65],
    ],
    shellKind: 'tumbler',
    shellVisible: true,
    shellRBase: 0.42,
    shellRRim: 0.48,
    shellHeight: 0.85,
    shellBase: 0.08,
    shellWall: 0.035,
    shellAngle: 0,
    shellLiftY: 0,
    coherence: 0.94,
    splatRadius: 0.088,
    emissiveBoost: 0,
    horizonRadius: 0,
    habit: null,
    voiceActive: false,
    pointerEnergy: 0,
    px,
    py,
    pz,
    vx,
    vy,
    vz,
    latField,
    latMom,
    amps,
    phases,
    acoustic,
    qualityTier: 'photoreal',
    isSettled: false,
    ...overrides,
  };
}

describe('GPU-softspace WebGPU WGSL optical compute cavity (INV-003)', () => {
  it('validates WGSL compute/present shader structure, Hilbert N2 binding, and bare-metal INV-003 trust seam', () => {
    // 16-byte uniform-aligned 64-float block + all 7 persistent VRAM bindings (incl. Hilbert N2 schedule)
    expect(SOFTSPACE_OPTICS_WGSL).toContain('@group(0) @binding(0) var<uniform> uBlocks: array<vec4<f32>, 16>;');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('@group(0) @binding(1) var<storage, read> entities: array<f32>;');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('@group(0) @binding(2) var<storage, read> lattice: array<i32>;');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('@group(0) @binding(3) var<storage, read> harmonics: array<f32>;');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('@group(0) @binding(4) var<storage, read_write> rgbaPlate: array<u32>;');
    expect(SOFTSPACE_OPTICS_WGSL).toContain(
      '@group(0) @binding(5) var<storage, read_write> shardDigests: array<atomic<u32>, 16>;'
    );
    expect(SOFTSPACE_OPTICS_WGSL).toContain(
      '@group(0) @binding(6) var<storage, read> dirtyTileSchedule: array<u32>;'
    );

    // Workgroup config, uniform-control-flow barrier, direction-safe ssRamp (no WGSL UB smoothstep), and all 4 modes
    expect(SOFTSPACE_OPTICS_WGSL).toContain('@compute @workgroup_size(8, 8, 1)');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('fn renderOpticsPlate');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('fn shadeStillnessRay');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('fn shadeWorldRay');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('fn shadeCrystalFieldRay');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('fn loadMode3Splat');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('fn synthPhyllotaxisSplat');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('if (mode == 3u)');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('var<workgroup> wgSpPosRad: array<vec4<f32>, 64>;');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('fn ssRamp(');
    expect(SOFTSPACE_OPTICS_WGSL).not.toContain('smoothstep(');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('workgroupBarrier()');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('atomicAdd(&shardDigests[shard], wgVal)');
    expect(SOFTSPACE_OPTICS_WGSL).toContain('hContrib = hNew - hOld;');

    // INV-003 strict boundary: NEVER per-pixel Pass-H / INV-015 M1 swirl or crypto inside WGSL optical shader
    expect(SOFTSPACE_OPTICS_WGSL).not.toContain('encodeSwirl');
    expect(SOFTSPACE_OPTICS_WGSL).not.toContain('decodeSwirl');
    expect(SOFTSPACE_OPTICS_WGSL).not.toContain('siphash');
    expect(SOFTSPACE_OPTICS_WGSL).not.toContain('sha256');

    // Fullscreen VRAM scanout shader reads rgbaPlate directly in GPU memory
    expect(SOFTSPACE_OPTICS_PRESENT_WGSL).toContain('@vertex');
    expect(SOFTSPACE_OPTICS_PRESENT_WGSL).toContain('@fragment');
    expect(SOFTSPACE_OPTICS_PRESENT_WGSL).toContain('var<storage, read> rgbaPlate: array<u32>');
  });

  it('keeps VRAM buffers 100% persistent with 0 steady-state allocations and 0 full-frame RGBA D2H copies', async () => {
    const harness = createMockWebGpuHarness();
    const cavity = new WebGpuOpticsCavity({
      device: harness.device,
      canvasContext: harness.canvasContext,
      maxWidth: 1920,
      maxHeight: 1080,
      adapterName: 'Mock Hardware WebGPU',
    });

    // Warmup creates 9 persistent buffers once (uniforms, entities, lattice, harmonics, rgbaPlate,
    // shardDigest, dirtyTileSchedule, 2x MAP_READ staging ring)
    expect(harness.buffers.length).toBe(9);

    const uniforms = new Float32Array(OPTICS_CAVITY_UNIFORM_SLOTS);
    const entities = new Float32Array(OPTICS_CAVITY_MAX_PARCELS * 6);
    const lattice = new Int32Array(OPTICS_CAVITY_LATTICE_WORDS);
    const harmonics = new Float32Array(OPTICS_CAVITY_HARMONICS_FLOATS);
    const frameInput = makeSampleFrameInput({ width: 1920, height: 1080 });
    packOpticsUniforms(uniforms, 1920, 1080, frameInput);

    const expectedTiles1080p = Math.ceil(1920 / OPTICS_HILBERT_TILE_SIZE) * Math.ceil(1080 / OPTICS_HILBERT_TILE_SIZE);
    expect(expectedTiles1080p).toBe(2040);

    // Warmup frame (all descriptors dirty -> full Hilbert plate)
    const warmup = cavity.dispatchFrame({
      width: 1920,
      height: 1080,
      mode: 1,
      stage: 1,
      sceneGen: 1,
      dirtyMask: OPTICS_CAVITY_DIRTY.ALL,
      uniforms,
      entities,
      lattice,
      harmonics,
    });
    expect(warmup.presentedOnGpu).toBe(true);
    expect(warmup.rgbaD2hBytes).toBe(0);
    expect(warmup.innerLoopPcieTransfers).toBe(0);
    expect(warmup.workgroupsX).toBe(OPTICS_HILBERT_SUB_WG);
    expect(warmup.workgroupsY).toBe(OPTICS_HILBERT_SUB_WG);
    expect(warmup.workgroupsZ).toBe(expectedTiles1080p);
    expect(warmup.dirtyTileCount).toBe(expectedTiles1080p);
    expect(warmup.isStaticFrame).toBe(false);
    expect(warmup.isPartialTileUpdate).toBe(false);

    const allocsAfterWarmup = harness.buffers.length;
    const writesAfterWarmup = harness.writeBufferCalls.length;

    // 20 steady-state frames: camera uniforms evolve, entities/lattice stay VRAM-resident (not re-uploaded)
    for (let f = 0; f < 20; f++) {
      uniforms[OPTICS_UNIFORM.TIME] = 1.25 + f * 0.016;
      uniforms[OPTICS_UNIFORM.YAW] = 0.4 + f * 0.02;
      const receipt = cavity.dispatchFrame({
        width: 1920,
        height: 1080,
        mode: 1,
        stage: 0,
        sceneGen: f + 2,
        dirtyMask: OPTICS_CAVITY_DIRTY.UNIFORMS,
        uniforms,
        entities,
        lattice,
        harmonics,
      });
      expect(receipt.presentedOnGpu).toBe(true);
      expect(receipt.rgbaD2hBytes).toBe(0);
      expect(receipt.innerLoopPcieTransfers).toBe(0);
      // Only 256 B uniform delta uploaded (0 B entities/lattice/harmonics re-upload)
      expect(receipt.descriptorH2dBytes).toBe(256);
    }

    // ZERO steady-state createBuffer / destroy calls, ZERO full-frame D2H copies during live presentation
    expect(harness.buffers.length).toBe(allocsAfterWarmup);
    expect(harness.buffers.every((b) => !b.destroyed)).toBe(true);
    expect(harness.copyCalls.length).toBe(0);
    expect(harness.renderDraws).toBe(21);
    expect(harness.workDoneSyncs).toBe(0);
    // 3 writeBuffer calls per full steady frame (256 B uniforms + Hilbert schedule + 64 B digest zero)
    expect(harness.writeBufferCalls.length - writesAfterWarmup).toBe(60);

    // Coarse INV-003 commit seal copies ONLY 64 B digest (never 8,294,400 B RGBA plate!)
    const { commit, verification } = await cavity.sealFrameCommit();
    expect(verification.ok).toBe(true);
    expect(verification.status).toBe('verified');
    expect(commit.frameBytes.byteLength).toBe(OPTICS_HWM1_FRAME_BYTES);
    expect(harness.buffers.length).toBe(allocsAfterWarmup);
    expect(harness.copyCalls.length).toBe(1);
    expect(harness.copyCalls[0].size).toBe(OPTICS_DIGEST_READBACK_BYTES);

    const metrics = cavity.getMetrics();
    expect(metrics.steadyStateBufferAllocations).toBe(0);
    expect(metrics.steadyStateBufferDestroys).toBe(0);
    expect(metrics.innerLoopPcieTransfers).toBe(0);
    expect(metrics.fullFrameRgbaD2hCopies).toBe(0);
    expect(metrics.fullFrameRgbaD2hBytes).toBe(0);
    expect(metrics.digestReadbackBytesTotal).toBe(64);
    expect(metrics.framesPresentedOnGpu).toBe(21);
    expect(metrics.framesSealed).toBe(1);

    const fullRgbaBytes1080p = 1920 * 1080 * 4;
    const d2hReduction = fullRgbaBytes1080p / OPTICS_DIGEST_READBACK_BYTES;
    expect(d2hReduction).toBe(129600);

    // Clean disposal destroys every single allocated persistent GPU buffer (0 VRAM leaks)
    cavity.dispose();
    expect(harness.buffers.every((b) => b.destroyed)).toBe(true);
  });

  it('schedules 32x32 Hilbert N2 dirty tiles: 0 workgroups on static frames & bit-exact partial entity/glyph updates', async () => {
    // 1. Verify 2D Hilbert curve bijection across orders 2, 4, 8, 16, 64
    for (const order of [2, 4, 8, 16, 64]) {
      expect(hilbertGridOrder(order, order)).toBe(order);
      const seen = new Set<number>();
      for (let y = 0; y < order; y++) {
        for (let x = 0; x < order; x++) {
          const d = xyToHilbert(order, x, y);
          const [rx, ry] = hilbertToXy(order, d);
          expect(rx).toBe(x);
          expect(ry).toBe(y);
          seen.add(d);
        }
      }
      expect(seen.size).toBe(order * order);
    }

    // 2. Verify cavity static frame (0 workgroups) and partial 64x64 glyph update (4/2040 tiles = 99.8% reduction)
    const harness = createMockWebGpuHarness();
    const cavity = new WebGpuOpticsCavity({
      device: harness.device,
      canvasContext: harness.canvasContext,
      maxWidth: 1920,
      maxHeight: 1080,
    });
    const uniforms = new Float32Array(OPTICS_CAVITY_UNIFORM_SLOTS);
    const frameIn = makeSampleFrameInput({ width: 1920, height: 1080, mode: 1 });
    packOpticsUniforms(uniforms, 1920, 1080, frameIn);
    const entities = new Float32Array(frameIn.count * 6);
    for (let i = 0; i < frameIn.count; i++) {
      entities[i * 6 + 0] = frameIn.px[i];
      entities[i * 6 + 1] = frameIn.py[i];
      entities[i * 6 + 2] = frameIn.pz[i];
    }

    const rFull = cavity.dispatchFrame({
      width: 1920,
      height: 1080,
      mode: 1,
      stage: 1,
      sceneGen: 1,
      dirtyMask: OPTICS_CAVITY_DIRTY.ALL,
      uniforms,
      entities,
      lattice: null,
      harmonics: null,
    });
    expect(rFull.dirtyTileCount).toBe(2040);
    expect(rFull.totalWorkgroups).toBe(2040 * 16);
    const dispatchesAfterFull = harness.computeDispatches.length;

    // Static frame: dirtyMask === NONE -> ZERO compute workgroups, still re-presents resident VRAM plate!
    const rStatic = cavity.dispatchFrame({
      width: 1920,
      height: 1080,
      mode: 1,
      stage: 1,
      sceneGen: 1,
      dirtyMask: OPTICS_CAVITY_DIRTY.NONE,
      uniforms,
      entities,
      lattice: null,
      harmonics: null,
    });
    expect(rStatic.isStaticFrame).toBe(true);
    expect(rStatic.dirtyTileCount).toBe(0);
    expect(rStatic.totalWorkgroups).toBe(0);
    expect(rStatic.workgroupsX).toBe(0);
    expect(rStatic.workgroupsY).toBe(0);
    expect(rStatic.workgroupsZ).toBe(0);
    expect(rStatic.tileWorkReductionRatio).toBe(1);
    expect(rStatic.presentedOnGpu).toBe(true);
    expect(rStatic.rgbaD2hBytes).toBe(0);
    expect(harness.computeDispatches.length).toBe(dispatchesAfterFull);

    // Localized 64x64 glyph update at (928, 512) -> exactly 4 Hilbert tiles out of 2,040 (99.80% reduction)
    const rGlyph = cavity.dispatchFrame({
      width: 1920,
      height: 1080,
      mode: 1,
      stage: 1,
      sceneGen: 2,
      dirtyMask: OPTICS_CAVITY_DIRTY.NONE,
      dirtyRects: [{ x: 928, y: 512, width: 64, height: 64 }],
      uniforms,
      entities,
      lattice: null,
      harmonics: null,
    });
    expect(rGlyph.isPartialTileUpdate).toBe(true);
    expect(rGlyph.dirtyTileCount).toBe(4);
    expect(rGlyph.skippedTileCount).toBe(2036);
    expect(rGlyph.totalWorkgroups).toBe(64);
    expect(rGlyph.tileWorkReductionRatio).toBeCloseTo(2036 / 2040, 5);
    expect(harness.computeDispatches.length).toBe(dispatchesAfterFull + 1);

    // Partial single-entity update with automatic projection -> dispatches only dirty Hilbert tiles
    const movedEntities = entities.slice();
    movedEntities[0] += 0.06;
    movedEntities[1] += 0.04;
    const rEntity = cavity.dispatchFrame({
      width: 1920,
      height: 1080,
      mode: 1,
      stage: 1,
      sceneGen: 3,
      dirtyMask: OPTICS_CAVITY_DIRTY.ENTITIES,
      uniforms,
      entities: movedEntities,
      lattice: null,
      harmonics: null,
    });
    expect(rEntity.isPartialTileUpdate).toBe(true);
    expect(rEntity.dirtyTileCount).toBeGreaterThan(0);
    expect(rEntity.dirtyTileCount).toBeLessThan(120);
    expect(rEntity.tileWorkReductionRatio).toBeGreaterThan(0.94);

    // Full-plate INV-003 commit still seals cleanly over the partial-updated resident VRAM plate
    const { commit, verification } = await cavity.sealFrameCommit();
    expect(verification.ok).toBe(true);
    expect(verification.status).toBe('verified');
    expect(commit.frameBytes.byteLength).toBe(OPTICS_HWM1_FRAME_BYTES);

    const metrics = cavity.getMetrics();
    expect(metrics.staticFramesSkipped).toBe(1);
    expect(metrics.partialTileFramesDispatched).toBe(2);
    expect(metrics.steadyStateBufferAllocations).toBe(0);
    expect(metrics.totalWorkgroupsSaved).toBeGreaterThan(2040 * 16 * 2);
    cavity.dispose();

    // 3. Bit-exact partial vs full pixel & 16-shard digest parity in deterministic WGSL evaluator
    const w = 160;
    const h = 120;
    const uSmall = new Float32Array(OPTICS_CAVITY_UNIFORM_SLOTS);
    packOpticsUniforms(uSmall, w, h, makeSampleFrameInput({ width: w, height: h, mode: 1 }));
    const baseEval = evaluateSoftspaceOpticsWgslReference({ width: w, height: h, uniforms: uSmall, entities });
    const rects = projectEntitiesToDirtyRects(w, h, uSmall, entities, frameIn.count, movedEntities, frameIn.count);
    const partialPlan = buildHilbertTilePlan(w, h, { mode: 'partial', dirtyRects: rects });
    expect(partialPlan.dirtyTileCount).toBeGreaterThan(0);
    expect(partialPlan.dirtyTileCount).toBeLessThan(partialPlan.totalTiles);

    const partialEval = evaluateSoftspaceOpticsWgslReference({
      width: w,
      height: h,
      uniforms: uSmall,
      entities: movedEntities,
      tilePlan: partialPlan,
      existingPlateU32: baseEval.rgbaU32,
      existingShardDigests: baseEval.shardDigests,
    });
    const fullEval = evaluateSoftspaceOpticsWgslReference({
      width: w,
      height: h,
      uniforms: uSmall,
      entities: movedEntities,
    });

    // BIT-IDENTICAL full plate pixels AND 64 B shardDigests between partial Hilbert update and full render
    expect(Array.from(partialEval.rgbaU32)).toEqual(Array.from(fullEval.rgbaU32));
    expect(Array.from(partialEval.shardDigests)).toEqual(Array.from(fullEval.shardDigests));

    // Sealed 160 B HWM1-ORACLE frame catches 1,280/1,280 single-bit altered frames
    const partialSeal = sealOpticsHwm1Frame({
      frameTick: 2,
      width: w,
      height: h,
      mode: 1,
      stage: 1,
      sceneGen: 2,
      dirtyShardMask: 0xffff,
      shardDigests: partialEval.shardDigests,
      prevPulseHash128: new Uint8Array(16),
    });
    const fullSeal = sealOpticsHwm1Frame({
      frameTick: 2,
      width: w,
      height: h,
      mode: 1,
      stage: 1,
      sceneGen: 2,
      dirtyShardMask: 0xffff,
      shardDigests: fullEval.shardDigests,
      prevPulseHash128: new Uint8Array(16),
    });
    expect(Array.from(partialSeal.frameBytes)).toEqual(Array.from(fullSeal.frameBytes));
    let alteredCaught = 0;
    for (let b = 0; b < OPTICS_HWM1_FRAME_BYTES; b++) {
      for (let bit = 0; bit < 8; bit++) {
        const mut = partialSeal.frameBytes.slice();
        mut[b] ^= 1 << bit;
        const r = verifyOpticsHwm1Frame(mut);
        if (!r.ok && r.status === 'altered') alteredCaught++;
      }
    }
    expect(alteredCaught).toBe(1280);
  });

  it('executes live softspace_optics.wasm differential parity across Modes 0, 1, 2, and 3 (Cycle 91 EWA + phyllotaxis) with Hilbert N2 Mode 3 parity and negative_control refusal', async () => {
    const wasmBytes = fs.readFileSync(LIVE_OPTICS_WASM_PATH);
    const wasmSha256 = crypto.createHash('sha256').update(wasmBytes).digest('hex');
    expect(wasmBytes.byteLength).toBe(122365);
    expect(wasmSha256.startsWith('fcada396')).toBe(true);

    const { instance } = await WebAssembly.instantiate(wasmBytes, {});
    const ex = instance.exports as {
      memory: WebAssembly.Memory;
      ss_opt_uniforms_ptr: () => number;
      ss_opt_entities_ptr: () => number;
      ss_opt_lattice_ptr: () => number;
      ss_opt_harmonics_ptr: () => number;
      ss_opt_rgba_ptr: (bytes: number) => number;
      ss_opt_splat_ptr: (bytes: number) => number;
      ss_opt_load_splat: (bytes: number) => number;
      ss_opt_prepare_scene: () => void;
      ss_opt_render_rows: (y0: number, y1: number, dstPtr: number) => number;
    };

    const w = 128;
    const h = 96;
    const renderWasm = (
      uniforms: Float32Array,
      entities: Float32Array,
      lattice: Int32Array,
      harmonics: Float32Array,
      ssplBytes?: Uint8Array
    ): Uint8Array => {
      if (ssplBytes && ssplBytes.byteLength > 0) {
        const sPtr = ex.ss_opt_splat_ptr(ssplBytes.byteLength);
        new Uint8Array(ex.memory.buffer, sPtr, ssplBytes.byteLength).set(ssplBytes);
        const loaded = ex.ss_opt_load_splat(ssplBytes.byteLength) >>> 0;
        expect(loaded).toBeGreaterThan(0);
      }
      const byteLen = w * h * 4;
      const rgbaPtr = ex.ss_opt_rgba_ptr(byteLen);
      const buf = ex.memory.buffer;
      new Float32Array(buf, ex.ss_opt_uniforms_ptr(), 64).set(uniforms);
      if (entities.length > 0 && Math.round(uniforms[0]) !== 3) {
        new Float32Array(buf, ex.ss_opt_entities_ptr(), entities.length).set(entities);
      }
      if (lattice.length > 0) new Int32Array(buf, ex.ss_opt_lattice_ptr(), lattice.length).set(lattice);
      if (harmonics.length > 0) new Float32Array(buf, ex.ss_opt_harmonics_ptr(), harmonics.length).set(harmonics);
      ex.ss_opt_prepare_scene();
      ex.ss_opt_render_rows(0, h, rgbaPtr);
      return new Uint8Array(ex.memory.buffer, rgbaPtr, byteLen).slice();
    };

    // Mode 0: Sovereign stillness meniscus lens
    const u0 = new Float32Array(64);
    packOpticsUniforms(u0, w, h, makeSampleFrameInput({ mode: 0, width: w, height: h, time: 1.25 }));
    const h0 = new Float32Array(96);
    for (let i = 0; i < 12; i++) {
      h0[i] = 0.35 + (i % 4) * 0.12;
      h0[32 + i] = i * 0.21;
      h0[64 + i] = 0.15;
    }
    const wasm0 = renderWasm(u0, new Float32Array(0), new Int32Array(2048), h0);
    const ref0 = evaluateSoftspaceOpticsWgslReference({ width: w, height: h, uniforms: u0, harmonics: h0 });
    const diff0 = computeOpticalDifferentialMetrics(wasm0, ref0.rgbaBytes, w, h);
    expect(diff0.maeRgb).toBeLessThan(9.0);
    expect(diff0.pearsonLuma).toBeGreaterThan(0.88);
    expect(diff0.apertureBlackExactMatchRate).toBe(1);

    // Mode 1: Revolved glass vessel + fluid parcels
    const m1In = makeSampleFrameInput({ mode: 1, width: w, height: h, time: 2.0 });
    const u1 = new Float32Array(64);
    packOpticsUniforms(u1, w, h, m1In);
    const e1 = new Float32Array(m1In.count * 6);
    for (let i = 0; i < m1In.count; i++) {
      e1[i * 6 + 0] = m1In.px[i];
      e1[i * 6 + 1] = m1In.py[i];
      e1[i * 6 + 2] = m1In.pz[i];
    }
    const wasm1 = renderWasm(u1, e1, new Int32Array(2048), new Float32Array(96));
    const ref1 = evaluateSoftspaceOpticsWgslReference({ width: w, height: h, uniforms: u1, entities: e1 });
    const diff1 = computeOpticalDifferentialMetrics(wasm1, ref1.rgbaBytes, w, h);
    expect(diff1.maeRgb).toBeLessThan(8.0);
    expect(diff1.pearsonLuma).toBeGreaterThan(0.82);
    expect(diff1.apertureBlackExactMatchRate).toBe(1);

    // Mode 2: Universal crystal field 96-float analytical SDF bytecode
    const u2 = new Float32Array(64);
    packOpticsUniforms(u2, w, h, makeSampleFrameInput({ mode: 2, width: w, height: h, time: 1.5, yaw: 0.18, pitch: 0.35 }));
    const h2 = new Float32Array(96);
    h2[0] = 1.0;
    h2[1] = 0.42; h2[2] = 0.68; h2[3] = -0.60;
    h2[4] = 0.10; h2[5] = 0.28; h2[6] = 0.62;
    h2[7] = 0.62; h2[8] = 0.72; h2[9] = 0.84;
    h2[10] = 1.25; h2[11] = 1.05; h2[12] = 0.85;
    h2[13] = 0.045;
    h2[14] = 0.32;
    h2[16] = 1.0; h2[17] = 0.42; h2[18] = 0.34; h2[19] = 0.35;
    h2[20] = 0.24; h2[21] = 0.32; h2[22] = 0.22;
    h2[23] = 0.48; h2[24] = 0.52; h2[25] = 0.38;
    h2[32] = 1.0; h2[33] = -0.18; h2[34] = 0.025; h2[35] = 3.8; h2[36] = 1.333;
    h2[37] = 0.45; h2[38] = 0.18; h2[39] = 0.08;
    h2[40] = 0.03; h2[41] = 0.12; h2[42] = 0.22; h2[43] = 0.35;
    h2[45] = 1.25; h2[46] = 0.35; h2[47] = 0.4;
    h2[48] = 1; h2[49] = 0.0; h2[50] = 0.55; h2[51] = -2.1; h2[52] = 0.52; h2[54] = 2; h2[55] = 0.35;
    h2[80] = 1.0; h2[85] = 0.25;
    const wasm2 = renderWasm(u2, new Float32Array(0), new Int32Array(2048), h2);
    const ref2 = evaluateSoftspaceOpticsWgslReference({ width: w, height: h, uniforms: u2, harmonics: h2 });
    const diff2 = computeOpticalDifferentialMetrics(wasm2, ref2.rgbaBytes, w, h);
    expect(diff2.maeRgb).toBeLessThan(1.5);
    expect(diff2.psnrDb).toBeGreaterThan(42);
    expect(diff2.pearsonLuma).toBeGreaterThan(0.985);
    expect(diff2.apertureBlackExactMatchRate).toBeGreaterThan(0.97);

    // Mode 3: Cycle 91 EWA anisotropic Gaussian macro-splats + phyllotaxis botanical morphology (SSPL)
    const ssplFixture = buildPhyllotaxisSsplFixture({ count: 144, radius: 1.0, dome: 0.42, flat: 3.6, elong: 8.5 });
    expect(ssplFixture.count).toBe(144);
    expect(ssplFixture.entities.length).toBe(144 * OPTICS_SPLAT_STRIDE_FLOATS);
    const reDecoded = decodeSsplToOpticsEntities(ssplFixture.ssplBytes);
    expect(reDecoded.count).toBe(144);

    const u3 = new Float32Array(64);
    u3[0] = 3;
    u3[1] = w;
    u3[2] = h;
    u3[3] = 1.0;
    u3[4] = 0.35;
    u3[5] = 0.42;
    u3[6] = 1.05;
    u3[7] = ssplFixture.count;
    const wasm3 = renderWasm(u3, ssplFixture.entities, new Int32Array(2048), new Float32Array(96), ssplFixture.ssplBytes);
    const ref3 = evaluateSoftspaceOpticsWgslReference({ width: w, height: h, uniforms: u3, entities: ssplFixture.entities });
    const diff3 = computeOpticalDifferentialMetrics(wasm3, ref3.rgbaBytes, w, h);
    expect(diff3.maeRgb).toBeLessThan(0.5);
    expect(diff3.psnrDb).toBeGreaterThan(45.0);
    expect(diff3.pearsonLuma).toBeGreaterThan(0.999);
    expect(diff3.apertureBlackExactMatchRate).toBe(1);

    // Mode 3 Hilbert N2 partial dirty-tile update: moving a single EWA splat yields 0 pixel & 0 shard diffs vs full render
    const movedSplats = ssplFixture.entities.slice();
    movedSplats[0] += 0.08;
    movedSplats[1] += 0.05;
    const m3DirtyRects = projectEntitiesToDirtyRects(
      w,
      h,
      u3,
      ssplFixture.entities,
      ssplFixture.count,
      movedSplats,
      ssplFixture.count
    );
    const m3PartialPlan = buildHilbertTilePlan(w, h, { mode: 'partial', dirtyRects: m3DirtyRects });
    expect(m3PartialPlan.dirtyTileCount).toBeGreaterThan(0);
    expect(m3PartialPlan.dirtyTileCount).toBeLessThan(m3PartialPlan.totalTiles);
    const m3PartialEval = evaluateSoftspaceOpticsWgslReference({
      width: w,
      height: h,
      uniforms: u3,
      entities: movedSplats,
      tilePlan: m3PartialPlan,
      existingPlateU32: ref3.rgbaU32,
      existingShardDigests: ref3.shardDigests,
    });
    const m3FullEval = evaluateSoftspaceOpticsWgslReference({
      width: w,
      height: h,
      uniforms: u3,
      entities: movedSplats,
    });
    expect(Array.from(m3PartialEval.rgbaU32)).toEqual(Array.from(m3FullEval.rgbaU32));
    expect(Array.from(m3PartialEval.shardDigests)).toEqual(Array.from(m3FullEval.shardDigests));

    // Mode 3 HWM1-ORACLE 160 B sealing + 1,280/1,280 altered bits rejection
    const m3Seal = sealOpticsHwm1Frame({
      frameTick: 3,
      width: w,
      height: h,
      mode: 3,
      stage: 1,
      sceneGen: 1,
      dirtyShardMask: 0xffff,
      shardDigests: m3PartialEval.shardDigests,
      prevPulseHash128: new Uint8Array(16),
    });
    expect(verifyOpticsHwm1Frame(m3Seal.frameBytes, { expectedMerkleRoot: m3Seal.merkleRoot }).ok).toBe(true);
    let m3AlteredCaught = 0;
    for (let b = 0; b < OPTICS_HWM1_FRAME_BYTES; b++) {
      for (let bit = 0; bit < 8; bit++) {
        const mut = m3Seal.frameBytes.slice();
        mut[b] ^= 1 << bit;
        const r = verifyOpticsHwm1Frame(mut);
        if (!r.ok && r.status === 'altered') m3AlteredCaught++;
      }
    }
    expect(m3AlteredCaught).toBe(1280);

    // Negative control 1: turning off Mode 2 sky MUST fail the differential tolerance gate
    const h2Neg = h2.slice();
    h2Neg[0] = 0.0;
    const ref2Neg = evaluateSoftspaceOpticsWgslReference({ width: w, height: h, uniforms: u2, harmonics: h2Neg });
    const negDiff = computeOpticalDifferentialMetrics(wasm2, ref2Neg.rgbaBytes, w, h);
    expect(negDiff.maeRgb).toBeGreaterThan(25.0);

    // Negative control 2: invalid mode 4 (and -1) MUST be refused fail-closed across validators, evaluator, and cavity
    expect(isValidOpticsMode(3)).toBe(true);
    expect(isValidOpticsMode(4)).toBe(false);
    expect(isValidOpticsMode(-1)).toBe(false);
    const uBadMode = u3.slice();
    uBadMode[0] = 4;
    expect(() => evaluateSoftspaceOpticsWgslReference({ width: w, height: h, uniforms: uBadMode })).toThrow(/invalid_mode/);
    const negHarness = createMockWebGpuHarness();
    const negCavity = new WebGpuOpticsCavity({ device: negHarness.device, maxWidth: w, maxHeight: h });
    expect(() =>
      negCavity.dispatchFrame({
        width: w,
        height: h,
        mode: 4 as unknown as 3,
        stage: 1,
        sceneGen: 1,
        dirtyMask: OPTICS_CAVITY_DIRTY.ALL,
        uniforms: uBadMode,
        entities: null,
        lattice: null,
        harmonics: null,
      })
    ).toThrow(/invalid_mode/);
    expect(OPTICS_CAVITY_MAX_SPLATS).toBe(768);
    negCavity.dispose();
  });

  it('probes native desktop denserender (wgpu) 4K bridge while enforcing strict web-vessel isolation', async () => {
    expect(isLoopbackOrigin('http://127.0.0.1:4173')).toBe(true);
    expect(isLoopbackOrigin('http://localhost:7440')).toBe(true);
    expect(isLoopbackOrigin('http://[::1]:7440')).toBe(true);
    expect(isLoopbackOrigin('https://computer.aquariuslab.org')).toBe(false);
    expect(isLoopbackOrigin('https://127.0.0.1.evil.example')).toBe(false);

    let fetchCount = 0;
    const mockFetch: NativeDenserenderFetch = async (url, init) => {
      fetchCount++;
      if (url.endsWith('/capabilities')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            schema: DENSERENDER_BRIDGE_SCHEMA,
            engine: 'denserender',
            backend: 'wgpu',
            adapterName: 'NVIDIA RTX wgpu',
            maxWidth: 3840,
            maxHeight: 2160,
            formats: ['rgba8', 'bgra8', 'nv12'],
            hwm1Oracle: true,
            renderEndpoint: '/api/local-softspace/denserender/frame',
          }),
        };
      }
      if (url.endsWith('/frame') && init?.method === 'POST') {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            ok: true,
            width: 3840,
            height: 2160,
            frameSha256: 'a'.repeat(64),
          }),
        };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    };

    // 1. Remote web origin is strictly isolated: ZERO loopback probes attempted
    const webIsolated = await probeNativeDenserenderBridge({
      sessionOrigin: 'https://computer.aquariuslab.org',
      endpointUrl: 'http://127.0.0.1:7440/capabilities',
      fetchImpl: mockFetch,
    });
    expect(webIsolated.available).toBe(false);
    expect(webIsolated.isolated).toBe(true);
    expect(webIsolated.reason).toBe('web_vessel_isolated');
    expect(fetchCount).toBe(0);

    // 2. Non-loopback explicit endpoint is refused with ZERO network calls
    const nonLoopback = await probeNativeDenserenderBridge({
      sessionOrigin: 'http://127.0.0.1:4173',
      endpointUrl: 'https://remote.example.org/capabilities',
      fetchImpl: mockFetch,
    });
    expect(nonLoopback.available).toBe(false);
    expect(nonLoopback.reason).toBe('non_loopback_endpoint_refused');
    expect(fetchCount).toBe(0);

    // 3. Sovereign local desktop session discovers native 4K wgpu denserender endpoint
    const localProbe = await probeNativeDenserenderBridge({
      sessionOrigin: 'http://127.0.0.1:4173',
      fetchImpl: mockFetch,
    });
    expect(localProbe.available).toBe(true);
    expect(localProbe.isolated).toBe(false);
    expect(localProbe.engine).toBe('denserender');
    expect(localProbe.backend).toBe('wgpu');
    expect(localProbe.supports4k).toBe(true);
    expect(localProbe.hwm1Oracle).toBe(true);
    expect(localProbe.renderEndpoint).toBe('http://127.0.0.1:4173/api/local-softspace/denserender/frame');
    expect(fetchCount).toBe(1);

    // 4. Routing policy: 4K frames -> denserender-native-4k; interactive 720p -> webgpu-cavity; isolated -> webgpu-cavity
    expect(
      selectNativeDenserenderRoute(localProbe, { width: 3840, height: 2160, qualityTier: '4k', webgpuReady: true }).route
    ).toBe('denserender-native-4k');
    expect(
      selectNativeDenserenderRoute(localProbe, { width: 1280, height: 720, qualityTier: 'photoreal', webgpuReady: true }).route
    ).toBe('webgpu-cavity');
    expect(
      selectNativeDenserenderRoute(webIsolated, { width: 3840, height: 2160, qualityTier: '4k', webgpuReady: true }).route
    ).toBe('webgpu-cavity');
    expect(
      selectNativeDenserenderRoute(webIsolated, { width: 1280, height: 720, qualityTier: 'photoreal', webgpuReady: false }).route
    ).toBe('wasm-simd');

    // 5. Authorized loopback 4K dispatch succeeds for Mode 1 and Mode 3; mode 4 & isolated dispatch are refused
    const frameRes = await dispatchNativeDenserenderFrame(
      localProbe,
      { width: 3840, height: 2160, mode: 1, frameTick: 1, sceneGen: 1, uniforms: new Float32Array(64) },
      { fetchImpl: mockFetch }
    );
    expect(frameRes.ok).toBe(true);
    expect(frameRes.status).toBe('rendered');
    expect(frameRes.frameSha256).toBe('a'.repeat(64));

    const frameResMode3 = await dispatchNativeDenserenderFrame(
      localProbe,
      { width: 3840, height: 2160, mode: 3, frameTick: 2, sceneGen: 1, uniforms: new Float32Array(64) },
      { fetchImpl: mockFetch }
    );
    expect(frameResMode3.ok).toBe(true);
    expect(frameResMode3.status).toBe('rendered');

    const refusedBadMode = await dispatchNativeDenserenderFrame(
      localProbe,
      { width: 3840, height: 2160, mode: 4 as unknown as 3, frameTick: 3, sceneGen: 1, uniforms: new Float32Array(64) },
      { fetchImpl: mockFetch }
    );
    expect(refusedBadMode.ok).toBe(false);
    expect(refusedBadMode.status).toBe('refused');
    expect(refusedBadMode.reason).toBe('invalid_mode');

    const refusedRes = await dispatchNativeDenserenderFrame(
      webIsolated,
      { width: 3840, height: 2160, mode: 1, frameTick: 1, sceneGen: 1, uniforms: new Float32Array(64) },
      { fetchImpl: mockFetch }
    );
    expect(refusedRes.ok).toBe(false);
    expect(refusedRes.status).toBe('refused');

    // 6. Malicious non-loopback renderEndpoint inside capability payload is refused
    const evilFetch: NativeDenserenderFetch = async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        schema: DENSERENDER_BRIDGE_SCHEMA,
        engine: 'denserender',
        backend: 'wgpu',
        maxWidth: 3840,
        maxHeight: 2160,
        renderEndpoint: 'https://evil.example.org/exfiltrate',
      }),
    });
    const evilProbe = await probeNativeDenserenderBridge({
      sessionOrigin: 'http://127.0.0.1:4173',
      fetchImpl: evilFetch,
    });
    expect(evilProbe.available).toBe(false);
    expect(evilProbe.reason).toBe('non_loopback_render_endpoint_refused');
  });

  it('seals INV-003 160 B HWM1-ORACLE + 16-shard Merkle commits and catches 100% of single-bit altered frames', async () => {
    // Verify client split-u32 siphash24_128 matches worker oracle implementation bit-for-bit
    const testKey = new Uint8Array(16);
    for (let i = 0; i < 16; i++) testKey[i] = (i * 17 + 5) & 0xff;
    for (const len of [0, 1, 7, 8, 64, 144, 160]) {
      const msg = new Uint8Array(len);
      for (let i = 0; i < len; i++) msg[i] = (i * 29 + 3) & 0xff;
      expect(Array.from(opticsSiphash24_128(msg, testKey))).toEqual(Array.from(siphash24_128(msg, testKey)));
    }

    const harness = createMockWebGpuHarness();
    const cavity = new WebGpuOpticsCavity({
      device: harness.device,
      canvasContext: harness.canvasContext,
      maxWidth: 640,
      maxHeight: 360,
    });

    const uniforms = new Float32Array(OPTICS_CAVITY_UNIFORM_SLOTS);
    packOpticsUniforms(uniforms, 640, 360, makeSampleFrameInput({ width: 640, height: 360, mode: 0 }));

    let prevPulse = new Uint8Array(16);
    let lastCommit = null;
    for (let tick = 1; tick <= 4; tick++) {
      uniforms[OPTICS_UNIFORM.TIME] = tick * 0.25;
      cavity.dispatchFrame({
        width: 640,
        height: 360,
        mode: 0,
        stage: 1,
        sceneGen: tick,
        dirtyMask: OPTICS_CAVITY_DIRTY.UNIFORMS,
        uniforms,
        entities: null,
        lattice: null,
        harmonics: null,
      });
      const { commit, verification } = await cavity.sealFrameCommit();
      expect(verification.ok).toBe(true);
      expect(verification.status).toBe('verified');
      expect(commit.frameBytes.byteLength).toBe(OPTICS_HWM1_FRAME_BYTES);
      expect(commit.dirtyShardMask).toBe(0xffff);
      const recheck = verifyOpticsHwm1Frame(commit.frameBytes, {
        expectedPrevPulseHash128: prevPulse,
        expectedMerkleRoot: commit.merkleRoot,
      });
      expect(recheck.ok).toBe(true);
      prevPulse = commit.pulseHash128;
      lastCommit = commit;
    }

    expect(lastCommit).not.toBeNull();
    const validFrame = lastCommit!.frameBytes;

    // Negative control 1: Exhaustive single-bit flip across ALL 1,280 bits of the 160 B HWM1-ORACLE frame
    let alteredCaught = 0;
    const totalBits = OPTICS_HWM1_FRAME_BYTES * 8;
    for (let byteIdx = 0; byteIdx < OPTICS_HWM1_FRAME_BYTES; byteIdx++) {
      for (let bit = 0; bit < 8; bit++) {
        const mutated = validFrame.slice();
        mutated[byteIdx] ^= 1 << bit;
        const res = verifyOpticsHwm1Frame(mutated);
        if (!res.ok && res.status === 'altered') {
          alteredCaught++;
        }
      }
    }
    expect(alteredCaught).toBe(totalBits);

    // Negative control 2: Single-bit alteration in each of the 16 GPU shard digests -> state_mismatch
    let shardMismatchesCaught = 0;
    for (let shard = 0; shard < OPTICS_SHARD_COUNT; shard++) {
      const alteredShards = lastCommit!.shardDigests.slice();
      alteredShards[shard] = (alteredShards[shard] ^ 0x00000001) >>> 0;
      const recomputedRoot = computeOpticsMerkleRoot16(alteredShards, {
        frameTick: lastCommit!.frameTick,
        width: 640,
        height: 360,
        mode: 0,
        sceneGen: 4,
      });
      const res = verifyOpticsHwm1Frame(validFrame, { expectedMerkleRoot: recomputedRoot });
      if (!res.ok && res.status === 'state_mismatch') {
        shardMismatchesCaught++;
      }
    }
    expect(shardMismatchesCaught).toBe(OPTICS_SHARD_COUNT);

    // Negative control 3: Wrong previous pulse hash -> state_mismatch
    const wrongPrev = new Uint8Array(16).fill(0xaa);
    const replayCheck = verifyOpticsHwm1Frame(validFrame, { expectedPrevPulseHash128: wrongPrev });
    expect(replayCheck.ok).toBe(false);
    expect(replayCheck.status).toBe('state_mismatch');

    // Standalone sealOpticsHwm1Frame roundtrip
    const direct = sealOpticsHwm1Frame({
      frameTick: 99,
      width: 1280,
      height: 720,
      mode: 2,
      stage: 2,
      sceneGen: 7,
      dirtyShardMask: 0x00ff,
      shardDigests: lastCommit!.shardDigests,
      prevPulseHash128: new Uint8Array(16),
    });
    expect(verifyOpticsHwm1Frame(direct.frameBytes, { expectedMerkleRoot: direct.merkleRoot }).ok).toBe(true);

    cavity.dispose();
  });

  it('detects WebGPU capability cleanly, wires GPU-first SoftspaceWasmOpticsPool, and falls back to softspace_optics.wasm', async () => {
    // In Node without navigator.gpu, capability detection returns false cleanly without throwing
    expect(isWebGpuOpticsAvailable()).toBe(false);
    const probeAbsent = await probeWebGpuOpticsDevice();
    expect(probeAbsent.available).toBe(false);
    expect(probeAbsent.reason).toBe('navigator_gpu_absent');

    // Verify positive detection when navigator.gpu.requestAdapter exists
    const navObj = globalThis.navigator as unknown as { gpu?: unknown };
    const origGpuDesc = Object.getOwnPropertyDescriptor(navObj, 'gpu');
    try {
      Object.defineProperty(navObj, 'gpu', {
        configurable: true,
        value: { requestAdapter: async () => null },
      });
      expect(isWebGpuOpticsAvailable()).toBe(true);
      const probeNullAdapter = await probeWebGpuOpticsDevice();
      expect(probeNullAdapter.available).toBe(false);
      expect(probeNullAdapter.reason).toBe('adapter_unavailable');
    } finally {
      if (origGpuDesc) {
        Object.defineProperty(navObj, 'gpu', origGpuDesc);
      } else {
        delete navObj.gpu;
      }
    }

    // GPU-first pool with injected mock WebGPU device
    const harness = createMockWebGpuHarness();
    const gpuPool = new SoftspaceWasmOpticsPool({
      preferWebGpu: true,
      webgpuDevice: harness.device,
      webgpuCanvasContext: harness.canvasContext,
      maxGpuWidth: 1920,
      maxGpuHeight: 1080,
      disableWasmWorkers: true,
    });
    expect(gpuPool.activeBackend).toBe('webgpu-cavity');
    expect(gpuPool.isReady).toBe(true);

    const mock2dCtx = {
      save: () => {},
      restore: () => {},
      drawImage: () => {},
      imageSmoothingEnabled: true,
      imageSmoothingQuality: 'high',
    } as unknown as CanvasRenderingContext2D;

    const input0 = makeSampleFrameInput({ width: 960, height: 540, time: 0.5, isSettled: false });
    expect(gpuPool.renderOrBlit(mock2dCtx, input0)).toBe(true);
    expect(gpuPool.hasFrame).toBe(true);
    const allocsAfterFirst = harness.buffers.length;

    // 5 more frames through SoftspaceWasmOpticsPool -> 0 steady-state buffer allocations
    for (let i = 1; i <= 5; i++) {
      expect(gpuPool.renderOrBlit(mock2dCtx, makeSampleFrameInput({ width: 960, height: 540, time: 0.5 + i * 0.1 }))).toBe(
        true
      );
    }
    expect(harness.buffers.length).toBe(allocsAfterFirst);
    expect(gpuPool.webgpuCavity!.getMetrics().steadyStateBufferAllocations).toBe(0);
    expect(gpuPool.webgpuCavity!.getMetrics().fullFrameRgbaD2hCopies).toBe(0);

    // Mid-session WebGPU device loss triggers automatic seamless fallback off WebGPU cavity
    harness.triggerDeviceLost('unknown');
    await Promise.resolve();
    await Promise.resolve();
    expect(gpuPool.webgpuCavity).toBeNull();
    expect(gpuPool.activeBackend).toBe('uninitialized');
    expect(harness.buffers.every((b) => b.destroyed)).toBe(true);
    gpuPool.dispose();

    // Explicit preferWebGpu: false preserves legacy WASM-only pool initialization cleanly
    const wasmOnlyPool = new SoftspaceWasmOpticsPool({ preferWebGpu: false });
    expect(wasmOnlyPool.webgpuCavity).toBeNull();
    expect(wasmOnlyPool.activeBackend).toBe('uninitialized');
    expect(wasmOnlyPool.isReady).toBe(false);
    wasmOnlyPool.dispose();
  });

  it('synthesizes living botanical Mode 3 SSPL plates from open utterances and renders them live in both softspace_optics.wasm and WebGpuOpticsCavity', async () => {
    expect(isMacroMorphologyQuery('blooming common daisy petals')).toBe(true);
    expect(isMacroMorphologyQuery('pinecone fibonacci spiral rosette')).toBe(true);
    expect(isMacroMorphologyQuery('Show me a tree')).toBe(true);
    expect(isMacroMorphologyQuery('autumn maple tree')).toBe(true);
    expect(isMacroMorphologyQuery('Möbius strip')).toBe(true);
    expect(isMacroMorphologyQuery('half-twist non-orientable surface')).toBe(true);
    expect(isMacroMorphologyQuery('show organic form', ['op_c91_phyllotaxis_macro_morphology'])).toBe(true);
    expect(isMacroMorphologyQuery('write a c11 red black tree')).toBe(false);
    expect(isMacroMorphologyQuery('titanium flexure cutaway')).toBe(false);

    const mobius = synthesizeMacroMorphologySspl('Möbius strip');
    expect(mobius.count).toBe(648);
    expect(mobius.lawLine).toBe('One half-twist joins two rings into one side.');

    const tree = synthesizeMacroMorphologySspl('Show me a tree');
    const treeRepeat = synthesizeMacroMorphologySspl('Show me a tree');
    expect(tree.count).toBeGreaterThanOrEqual(400);
    expect(tree.count).toBeLessThanOrEqual(OPTICS_CAVITY_MAX_SPLATS);
    expect(tree.ssplBytes).toEqual(treeRepeat.ssplBytes);
    expect(tree.lawLine).toBe("Murray's law branches living form.");

    const daisy = synthesizeMacroMorphologySspl('blooming common daisy petals');
    const daisyRepeat = synthesizeMacroMorphologySspl('blooming common daisy petals');
    const cone = synthesizeMacroMorphologySspl('pinecone fibonacci rosette');
    expect(daisy.count).toBe(233);
    expect(cone.count).toBe(377);
    expect(daisy.ssplBytes).toEqual(daisyRepeat.ssplBytes);
    expect(daisy.entities.length).toBe(233 * OPTICS_SPLAT_STRIDE_FLOATS);
    expect(daisy.lawLine).toBe('Golden angle packs living forms evenly.');

    // Execute synthesized tree SSPL directly inside the live freestanding softspace_optics.wasm (Mode 3) at iPhone portrait 390x844
    const wasmBytes = fs.readFileSync(LIVE_OPTICS_WASM_PATH);
    const { instance } = await WebAssembly.instantiate(wasmBytes, {});
    const ex = instance.exports as unknown as {
      memory: WebAssembly.Memory;
      ss_opt_uniforms_ptr: () => number;
      ss_opt_splat_ptr: (cap: number) => number;
      ss_opt_load_splat: (len: number) => number;
      ss_opt_rgba_ptr: (cap: number) => number;
      ss_opt_prepare_scene: () => void;
      ss_opt_render_rows: (y0: number, y1: number, dst: number) => number;
    };

    const spPtr = ex.ss_opt_splat_ptr(tree.ssplBytes.byteLength);
    expect(spPtr).toBeGreaterThan(0);
    new Uint8Array(ex.memory.buffer, spPtr, tree.ssplBytes.byteLength).set(tree.ssplBytes);
    expect(ex.ss_opt_load_splat(tree.ssplBytes.byteLength)).toBe(tree.count);

    const W = 390;
    const H = 844;
    const uView = new Float32Array(ex.memory.buffer, ex.ss_opt_uniforms_ptr(), OPTICS_CAVITY_UNIFORM_SLOTS);
    uView.fill(0);
    uView[OPTICS_UNIFORM.MODE] = 3;
    uView[OPTICS_UNIFORM.WIDTH] = W;
    uView[OPTICS_UNIFORM.HEIGHT] = H;
    uView[OPTICS_UNIFORM.YAW] = 0.28;
    uView[OPTICS_UNIFORM.PITCH] = 0.12;
    uView[OPTICS_UNIFORM.ZOOM] = 1.08;
    ex.ss_opt_prepare_scene();
    const rgbaPtr = ex.ss_opt_rgba_ptr(W * H * 4);
    const lit = ex.ss_opt_render_rows(0, H, rgbaPtr);
    const out = new Uint8Array(ex.memory.buffer, rgbaPtr, W * H * 4);
    expect(lit).toBeGreaterThan(20000);
    let upperGreen = 0;
    let lowerBark = 0;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const o = (y * W + x) * 4;
        const r = out[o], g = out[o + 1], b = out[o + 2];
        if (y < H * 0.56 && g > r + 10 && g > b + 10) upperGreen++;
        if (y >= H * 0.56 && r > b + 10 && r > 30 && r >= g) lowerBark++;
      }
    }
    expect(upperGreen).toBeGreaterThan(10000);
    expect(lowerBark).toBeGreaterThan(800);

    // Also route Mode 3 through SoftspaceWasmOpticsPool -> WebGpuOpticsCavity with 0 steady-state allocs
    const harness = createMockWebGpuHarness();
    const gpuPool = new SoftspaceWasmOpticsPool({
      preferWebGpu: true,
      webgpuDevice: harness.device,
      webgpuCanvasContext: harness.canvasContext,
      maxGpuWidth: 1920,
      maxGpuHeight: 1080,
      disableWasmWorkers: true,
    });
    expect(gpuPool.activeBackend).toBe('webgpu-cavity');
    const mock2dCtx = {
      save: () => {},
      restore: () => {},
      drawImage: () => {},
      imageSmoothingEnabled: true,
      imageSmoothingQuality: 'high',
    } as unknown as CanvasRenderingContext2D;

    const baseMode3 = makeSampleFrameInput({
      mode: 3,
      width: 640,
      height: 360,
      time: 0.4,
      splatEntities: daisy.entities,
      splatBytes: daisy.ssplBytes,
      splatCount: daisy.count,
      isSettled: false,
    });
    expect(gpuPool.renderOrBlit(mock2dCtx, baseMode3)).toBe(true);
    const allocsAfterFirst = harness.buffers.length;
    for (let i = 1; i <= 3; i++) {
      expect(
        gpuPool.renderOrBlit(mock2dCtx, { ...baseMode3, time: 0.4 + i * 0.1, yaw: 0.55 + i * 0.15 })
      ).toBe(true);
    }
    expect(harness.buffers.length).toBe(allocsAfterFirst);
    expect(gpuPool.webgpuCavity!.getMetrics().steadyStateBufferAllocations).toBe(0);
    gpuPool.dispose();

    // Guard against Mode 1 glass-vessel downgrade: when WASM workers are enabled (default browser
    // configuration), Mode 1 must route to the full 5-piece photorealistic softspace_optics.wasm
    // raytracer instead of dispatching WebGpuOpticsCavity's simplified Mode 1 stub, while Modes 0/2/3
    // continue dispatching GPU-first on WebGPU.
    const hybridHarness = createMockWebGpuHarness();
    const hybridPool = new SoftspaceWasmOpticsPool({
      preferWebGpu: true,
      webgpuDevice: hybridHarness.device,
      webgpuCanvasContext: hybridHarness.canvasContext,
      maxGpuWidth: 1920,
      maxGpuHeight: 1080,
      disableWasmWorkers: false,
    });
    expect(hybridPool.activeBackend).toBe('webgpu-cavity');
    expect(
      hybridPool.renderOrBlit(mock2dCtx, makeSampleFrameInput({ mode: 0, width: 320, height: 180, isSettled: false }))
    ).toBe(true);
    const gpuFramesAfterMode0 = hybridPool.webgpuCavity!.dispatchedFrames;
    expect(gpuFramesAfterMode0).toBe(1);
    // Mode 1 must NOT dispatch onto the simplified WebGPU stub (returns false while headless WASM workers are absent)
    expect(
      hybridPool.renderOrBlit(mock2dCtx, makeSampleFrameInput({ mode: 1, width: 320, height: 180, isSettled: false }))
    ).toBe(false);
    expect(hybridPool.webgpuCavity!.dispatchedFrames).toBe(gpuFramesAfterMode0);
    hybridPool.dispose();
  });
});
