import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { siphash24_128 } from '../src/worker/oracle';
import {
  ABSORB_SCHEMA,
  createHwm1Coordinate,
  decodeBinaryDaat,
  decodeBinaryDwellingAbsorbDetailed,
  decodeBinaryHwm1,
  decodeCompactDaat,
  decodeCompactHwm1,
  encodeBinaryDaat,
  encodeBinaryDwellingAbsorbPayload,
  encodeBinaryHwm1,
  encodeCompactDaat,
  encodeCompactHwm1,
  handleDwellingRequest,
  sealDaatFrame,
  verifyDaatFrameBlob,
  verifyHwm1CoordinateBlob,
} from '../src/worker/dwelling';
import {
  OPTICS_DIRTY,
  OPTICS_UNIFORM,
  OpticsTransferRing,
  computeOpticsSceneDelta,
} from '../src/client/plato/softspaceWasmOptics';
import {
  CAPACITOR_ERR_READBACK_BYTES,
  PARTICLE_CAPACITOR_WGSL,
} from '../src/client/array/webgpuParticleCapacitor';
import { ParticleSubstrateManager } from '../src/client/runtime/particleSubstrateManager';
import type { WgBuffer, WgDevice } from '../src/client/runtime/engine/webgpuRv32Driver';
import type { Env } from '../src/worker/env';
import { CANONICAL_SHA256, CANONICAL_OPERATOR_HASHES } from '../src/worker/canonicalCatalog';

const __dir = dirname(fileURLToPath(import.meta.url));
const ORIGIN = 'https://' + 'computer.aquariuslab.org';

const MASK64 = 0xffffffffffffffffn;
function rotl64Ref(x: bigint, b: bigint): bigint {
  return (((x << b) & MASK64) | (x >> (64n - b))) & MASK64;
}
function sipRoundRef(s: [bigint, bigint, bigint, bigint]): void {
  s[0] = (s[0] + s[1]) & MASK64;
  s[1] = rotl64Ref(s[1], 13n) ^ s[0];
  s[0] = rotl64Ref(s[0], 32n);
  s[2] = (s[2] + s[3]) & MASK64;
  s[3] = rotl64Ref(s[3], 16n) ^ s[2];
  s[0] = (s[0] + s[3]) & MASK64;
  s[3] = rotl64Ref(s[3], 21n) ^ s[0];
  s[2] = (s[2] + s[1]) & MASK64;
  s[1] = rotl64Ref(s[1], 17n) ^ s[2];
  s[2] = rotl64Ref(s[2], 32n);
}
function siphash24_128BigIntRef(msg: Uint8Array, key: Uint8Array): Uint8Array {
  const kv = new DataView(key.buffer, key.byteOffset, 16);
  const k0 = kv.getBigUint64(0, true);
  const k1 = kv.getBigUint64(8, true);
  const s: [bigint, bigint, bigint, bigint] = [
    0x736f6d6570736575n ^ k0,
    0x646f72616e646f6dn ^ k1 ^ 0xeen,
    0x6c7967656e657261n ^ k0,
    0x7465646279746573n ^ k1,
  ];
  const len = msg.length;
  const full = len - (len % 8);
  const mv = new DataView(msg.buffer, msg.byteOffset, msg.byteLength);
  for (let off = 0; off < full; off += 8) {
    const m = mv.getBigUint64(off, true);
    s[3] ^= m;
    sipRoundRef(s);
    sipRoundRef(s);
    s[0] ^= m;
  }
  let b = BigInt(len & 0xff) << 56n;
  for (let i = full; i < len; i++) {
    b |= BigInt(msg[i]) << BigInt((i - full) * 8);
  }
  s[3] ^= b;
  sipRoundRef(s);
  sipRoundRef(s);
  s[0] ^= b;
  s[2] ^= 0xeen;
  for (let i = 0; i < 4; i++) sipRoundRef(s);
  const lo = (s[0] ^ s[1] ^ s[2] ^ s[3]) & MASK64;
  s[1] ^= 0xddn;
  for (let i = 0; i < 4; i++) sipRoundRef(s);
  const hi = (s[0] ^ s[1] ^ s[2] ^ s[3]) & MASK64;
  const out = new Uint8Array(16);
  const ov = new DataView(out.buffer);
  ov.setBigUint64(0, lo, true);
  ov.setBigUint64(8, hi, true);
  return out;
}

describe('Roofline WebGPU bus elimination, optics zero-copy bus, and split-u32 oracle parity', () => {
  it('split-u32 siphash24_128 matches BigInt reference bit-for-bit across lengths/alignments and beats BigInt speed', () => {
    const key = new Uint8Array(16);
    for (let i = 0; i < 16; i++) key[i] = i;

    for (const len of [0, 1, 7, 8, 15, 16, 72, 144, 255, 513]) {
      const backing = new Uint8Array(len + 7);
      for (let i = 0; i < backing.length; i++) backing[i] = (i * 37 + 11) & 0xff;
      for (const off of [0, 1, 3, 5]) {
        const msg = backing.subarray(off, off + len);
        const fast = siphash24_128(msg, key);
        const ref = siphash24_128BigIntRef(msg, key);
        expect(Array.from(fast)).toEqual(Array.from(ref));
      }
    }

    // Paired interleaved benchmark on 144 B HWM1-ORACLE payload (4,000 hashes each across 4 pairs)
    const msg144 = new Uint8Array(144);
    for (let i = 0; i < 144; i++) msg144[i] = (i * 19 + 3) & 0xff;
    let fastMs = 0;
    let refMs = 0;
    let sink = 0;
    const iters = 1500;
    for (let round = 0; round < 4; round++) {
      const t0 = performance.now();
      for (let i = 0; i < iters; i++) sink ^= siphash24_128BigIntRef(msg144, key)[0];
      refMs += performance.now() - t0;

      const t1 = performance.now();
      for (let i = 0; i < iters; i++) sink ^= siphash24_128(msg144, key)[0];
      fastMs += performance.now() - t1;
    }
    expect(sink).toBeGreaterThanOrEqual(0);
    const speedup = refMs / Math.max(0.01, fastMs);
    console.log(
      `[bench] oracle siphash24_128 (6000x144B): bigint=${refMs.toFixed(2)}ms split_u32=${fastMs.toFixed(2)}ms speedup=${speedup.toFixed(2)}x`
    );
    expect(speedup).toBeGreaterThan(2.5);
  });

  it('optics transfer ring recycles buffers cleanly and scene delta skips redundant clones on stage 1 -> 2', async () => {
    const ring = new OpticsTransferRing(2, 4);
    const bufA = new ArrayBuffer(4096);
    const bufB = new ArrayBuffer(8192);
    ring.returnBuffer(0, bufA);
    ring.returnBuffer(0, bufB);
    expect(ring.takeForLane(0)).toBe(bufB);
    expect(ring.takeForLane(0)).toBe(bufA);
    expect(ring.takeForLane(0)).toBeUndefined();
    expect(ring.totalRecycled).toBe(2);

    const u = new Float32Array(OPTICS_UNIFORM.COUNT_SLOTS);
    u[OPTICS_UNIFORM.MODE] = 1;
    u[OPTICS_UNIFORM.WIDTH] = 1280;
    u[OPTICS_UNIFORM.HEIGHT] = 720;
    const entities = new Float32Array([1, 2, 3, 4, 5, 6]);
    const lattice = new Int32Array(2048);
    lattice[0] = 42;

    const d0 = computeOpticsSceneDelta(null, u, entities, lattice, null);
    expect(d0.dirtyMask).toBe(OPTICS_DIRTY.ALL);
    expect(d0.sceneContentChanged).toBe(true);

    // Refinement stage 1 -> 2: only resolution changes; entities & lattice are unchanged -> NOT dirty
    u[OPTICS_UNIFORM.WIDTH] = 2560;
    u[OPTICS_UNIFORM.HEIGHT] = 1440;
    const d1 = computeOpticsSceneDelta(d0.fingerprint, u, entities, lattice, null);
    expect(d1.dirtyMask).toBe(OPTICS_DIRTY.UNIFORMS);
    expect((d1.dirtyMask & OPTICS_DIRTY.ENTITIES) === 0).toBe(true);
    expect((d1.dirtyMask & OPTICS_DIRTY.LATTICE) === 0).toBe(true);

    // Identical scene & dimensions -> dirtyMask == NONE (skip prepare)
    const d2 = computeOpticsSceneDelta(d1.fingerprint, u, entities, lattice, null);
    expect(d2.dirtyMask).toBe(OPTICS_DIRTY.NONE);
    expect(d2.sceneContentChanged).toBe(false);

    // Verify worker script supports SharedArrayBuffer slab, recycleBuffer, and skipPrepare
    const workerSrc = readFileSync(resolve(__dir, '../public/space/softspace-optics-worker.js'), 'utf8');
    expect(workerSrc).toContain('SharedArrayBuffer');
    expect(workerSrc).toContain('recycleBuffer');
    expect(workerSrc).toContain('skipPrepare');
    expect(workerSrc).toContain('dirtyMask');

    // Execute worker message handler directly against a mock WASM instance to verify MAJOR-4 regressions:
    // (1) unprepared lane MUST NOT skip ss_opt_prepare_scene() even when msg.skipPrepare === true
    // (2) !strip fallback with SharedArrayBuffer active MUST clear stale pixels to 0xff000000 & set shared:true
    let prepareCalls = 0;
    let failRgbaAlloc = false;
    const wasmMem = new ArrayBuffer(65536);
    const mockExports = {
      memory: { buffer: wasmMem },
      ss_opt_rgba_ptr: (_bytes: number) => (failRgbaAlloc ? 0 : 16384),
      ss_opt_uniforms_ptr: () => 0,
      ss_opt_entities_ptr: () => 256,
      ss_opt_lattice_ptr: () => 4096,
      ss_opt_harmonics_ptr: () => 12288,
      ss_opt_prepare_scene: () => {
        prepareCalls++;
      },
      ss_opt_render_rows: (_y0: number, _y1: number, _ptr: number) => 0,
    };
    const posted: Array<Record<string, unknown>> = [];
    const mockSelf: {
      onmessage?: (ev: { data: Record<string, unknown> }) => Promise<void>;
      postMessage: (msg: Record<string, unknown>) => void;
    } = {
      postMessage: (msg) => {
        posted.push(msg);
      },
    };
    const origInstantiate = WebAssembly.instantiate;
    const origCompile = WebAssembly.compile;
    (WebAssembly as unknown as { compile: unknown }).compile = async () => ({});
    (WebAssembly as unknown as { instantiate: unknown }).instantiate = async () => ({ exports: mockExports });
    try {
      const fn = new Function('self', workerSrc);
      fn(mockSelf);
      expect(typeof mockSelf.onmessage).toBe('function');
      await mockSelf.onmessage!({ data: { type: 'init', workerId: 0, wasmBytes: new Uint8Array(8) } });
      expect(posted[posted.length - 1]?.type).toBe('ready');

      const shared = new SharedArrayBuffer(4 * 4 * 4);
      const shared32 = new Uint32Array(shared);
      shared32.fill(0xdeadbeef); // stale pixels from an earlier frame

      // Unprepared lane with skipPrepare:true MUST still call ss_opt_prepare_scene()
      await mockSelf.onmessage!({
        data: {
          type: 'frame',
          frameId: 1,
          width: 4,
          height: 4,
          maxBandRows: 2,
          sceneGen: 1,
          dirtyMask: OPTICS_DIRTY.UNIFORMS,
          skipPrepare: true,
          sharedRgba: shared,
          uniforms: u,
        },
      });
      expect(prepareCalls).toBe(1);
      expect(posted[posted.length - 1]?.prepareSkipped).toBe(false);

      // Prepared lane with identical sceneGen & dimensions safely skips prepare
      await mockSelf.onmessage!({
        data: {
          type: 'frame',
          frameId: 2,
          width: 4,
          height: 4,
          maxBandRows: 2,
          sceneGen: 1,
          dirtyMask: OPTICS_DIRTY.NONE,
          skipPrepare: true,
          sharedRgba: shared,
          uniforms: null,
        },
      });
      expect(prepareCalls).toBe(1);
      expect(posted[posted.length - 1]?.prepareSkipped).toBe(true);

      // Force renderBand -> null (!strip) on band [0, 2): must clear stale SAB pixels & emit shared:true
      failRgbaAlloc = true;
      await mockSelf.onmessage!({
        data: { type: 'band', frameId: 2, y0: 0, y1: 2 },
      });
      const stripMsg = posted[posted.length - 1];
      expect(stripMsg?.type).toBe('strip');
      expect(stripMsg?.void).toBe(true);
      expect(stripMsg?.shared).toBe(true);
      for (let i = 0; i < 8; i++) expect(shared32[i]).toBe(0xff000000);
      // Untouched rows [2, 4) remain unaffected
      for (let i = 8; i < 16; i++) expect(shared32[i]).toBe(0xdeadbeef);
    } finally {
      (WebAssembly as unknown as { instantiate: unknown }).instantiate = origInstantiate;
      (WebAssembly as unknown as { compile: unknown }).compile = origCompile;
    }
  });

  it('reduces particle capacitor errBuf on GPU via atomicAdd (4 B readback) and batches calibration waves with 0 inner-loop syncs', async () => {
    expect(CAPACITOR_ERR_READBACK_BYTES).toBe(4);
    expect(PARTICLE_CAPACITOR_WGSL).toContain('array<atomic<u32>>');
    expect(PARTICLE_CAPACITOR_WGSL).toContain('atomicAdd(&errBuf[0], errs)');
    expect(PARTICLE_CAPACITOR_WGSL).not.toContain('errBuf[idx] = errs');

    // Mock WgDevice to measure command-encoder batching & hoisted onSubmittedWorkDone
    let commandEncoders = 0;
    let computeDispatches = 0;
    let queueSubmits = 0;
    let workDoneSyncs = 0;
    let syncsBeforeCopy = 0;
    let sawCopy = false;

    const mockDevice: WgDevice = {
      limits: {
        maxBufferSize: 256 * 1024 * 1024,
        maxStorageBufferBindingSize: 128 * 1024 * 1024,
        maxComputeWorkgroupsPerDimension: 65535,
        maxComputeInvocationsPerWorkgroup: 256,
        maxComputeWorkgroupStorageSize: 16384,
        maxStorageBuffersPerShaderStage: 8,
      },
      createShaderModule: () => ({}),
      createComputePipeline: () => ({ getBindGroupLayout: () => ({}) }),
      createBuffer: (desc): WgBuffer => {
        const mem = new ArrayBuffer(desc.size);
        return {
          size: desc.size,
          mapAsync: async () => {},
          getMappedRange: (off = 0, sz = desc.size) => mem.slice(off, off + sz),
          unmap: () => {},
          destroy: () => {},
        };
      },
      createBindGroup: () => ({}),
      createCommandEncoder: () => {
        commandEncoders++;
        return {
          beginComputePass: () => ({
            setPipeline: () => {},
            setBindGroup: () => {},
            dispatchWorkgroups: () => {
              computeDispatches++;
            },
            end: () => {},
          }),
          copyBufferToBuffer: () => {
            sawCopy = true;
          },
          finish: () => ({}),
        };
      },
      queue: {
        writeBuffer: () => {},
        submit: () => {
          queueSubmits++;
        },
        onSubmittedWorkDone: async () => {
          workDoneSyncs++;
          if (!sawCopy) syncsBeforeCopy++;
        },
      },
      destroy: () => {},
    };

    const mgr = new ParticleSubstrateManager();
    const env = await mgr.initialize({
      calibrationWindowMs: 1,
      forceBackend: 'webgpu',
      gpuDevice: mockDevice,
      deviceName: 'Mock Hardware WebGPU',
      isFallbackAdapter: false,
      totalDeviceMemoryBytes: 4 * 1024 * 1024 * 1024,
    });
    expect(env.calibrationVerified).toBe(true);
    expect(env.calibrationDecodeMismatches).toBe(0);
    // Multiple dispatches batched per command encoder & 0 syncs inside the wave loop
    expect(computeDispatches).toBeGreaterThanOrEqual(8);
    expect(syncsBeforeCopy).toBe(0);
    expect(workDoneSyncs).toBe(1);
    expect(queueSubmits).toBeLessThan(computeDispatches);
    expect(commandEncoders).toBeLessThan(computeDispatches);
    mgr.dispose();
  });

  it('compacts HWM1-ORACLE & Daat-20 D1 persistence and enforces strict plato.dwelling.absorb.v1 validation', async () => {
    const wheel = new Uint8Array(256);
    for (let i = 0; i < 256; i++) wheel[i] = i & 0xff;
    const hwm1 = await createHwm1Coordinate(wheel, 7, 3);
    const daat = sealDaatFrame({ refId: 0x12345678, epoch: 7, tag: 2, sepArity: 2, relBits: 0x09, contId: 3 });

    const verboseHwm1Bytes = JSON.stringify(hwm1).length;
    const compactHwm1Str = encodeCompactHwm1(hwm1);
    expect(compactHwm1Str.length).toBeLessThan(verboseHwm1Bytes);
    expect(await decodeCompactHwm1(compactHwm1Str)).toEqual(hwm1);
    expect(await decodeCompactHwm1(JSON.stringify(hwm1))).toEqual(hwm1);

    const verboseDaatBytes = JSON.stringify(daat).length;
    const compactDaatStr = encodeCompactDaat(daat);
    expect(compactDaatStr.length).toBe(40);
    expect(compactDaatStr.length).toBeLessThan(verboseDaatBytes);
    expect(decodeCompactDaat(compactDaatStr)).toEqual(daat);
    expect(decodeCompactDaat(JSON.stringify(daat))).toEqual(daat);

    // Strict plato.dwelling.absorb.v1 validation through live /api/dwelling/absorb
    const validPayload = {
      schema: ABSORB_SCHEMA,
      canonical: CANONICAL_SHA256.slice(0, 12),
      operatorHits: [],
      facets: [['optics', '3af', 2]],
      controller: { deepen: 1, retry: 2, split: 1, stop: 3 },
    };

    const env: Env = {
      APP_ORIGIN: ORIGIN,
      ACCOUNT_ORIGIN: 'https://' + 'account.aquariuslab.org',
      COOKIE_DOMAIN: '.aquariuslab.org',
      COOKIE_SECURE: 'true',
    };
    const vesselRes = await handleDwellingRequest(new Request(new URL('/api/dwelling/vessel', ORIGIN)), env);
    expect(vesselRes.status).toBe(200);
    expect(((await vesselRes.json()) as { kind: string }).kind).toBe('collective-web');

    const okRes = await handleDwellingRequest(
      new Request(new URL('/api/dwelling/absorb', ORIGIN), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(validPayload),
      }),
      env
    );
    expect(okRes.status).toBe(200);

    const badRes = await handleDwellingRequest(
      new Request(new URL('/api/dwelling/absorb', ORIGIN), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...validPayload, userAgent: 'leak' }),
      }),
      env
    );
    expect(badRes.status).toBe(400);
  });

  it('eliminates per-call MAP_READ buffer churn and hot-loop pushErrorScope in WebGpuBitSlicedArray and WebGpuUnifiedTraceRunner', async () => {
    const bitSlicedSrc = readFileSync(resolve(__dir, '../src/client/array/webgpuBitSlicedArray.ts'), 'utf8');
    const traceRecSrc = readFileSync(resolve(__dir, '../src/client/array/aqTraceRecorder.ts'), 'utf8');

    // Persistent double-buffered staging rings present in both modules
    expect(bitSlicedSrc).toContain('StagingRing2');
    expect(bitSlicedSrc).toContain('acquireStagingRing2');
    expect(bitSlicedSrc).toContain('destroyStagingRing2');
    // stepCycles() hot path no longer calls pushErrorScope
    const stepCyclesBody = bitSlicedSrc.slice(
      bitSlicedSrc.indexOf('async stepCycles('),
      bitSlicedSrc.indexOf('async stepCyclesWithTrace(')
    );
    expect(stepCyclesBody).not.toContain('pushErrorScope');
    expect(stepCyclesBody).not.toContain('popErrorScope');

    // WebGpuUnifiedTraceRunner uses persistent double-buffered chunkReadRing + mismatchReadBuf
    expect(traceRecSrc).toContain('chunkReadRing');
    expect(traceRecSrc).toContain('mismatchReadBuf');
    const readMismatchBody = traceRecSrc.slice(
      traceRecSrc.indexOf('async readA10MismatchCount('),
      traceRecSrc.indexOf('dispose(): void')
    );
    expect(readMismatchBody).not.toContain('createBuffer');
    expect(readMismatchBody).not.toContain('destroy');
  });

  it('persists raw 160 B HWM1 and 20 B Daat-20 D1 BLOBs and accepts compact ABS1 binary /api/dwelling/absorb frames fail-closed', async () => {
    const wheel = new Uint8Array(256);
    for (let i = 0; i < 256; i++) wheel[i] = (i * 13 + 7) & 0xff;
    const hwm1 = await createHwm1Coordinate(wheel, 9, 5);
    const daat = sealDaatFrame({ refId: 0x1a2b3c4d, epoch: 9, tag: 2, sepArity: 2, relBits: 0x09, contId: 5 });

    const hwm1Blob = encodeBinaryHwm1(hwm1);
    const daatBlob = encodeBinaryDaat(daat);
    expect(hwm1Blob.byteLength).toBe(160);
    expect(daatBlob.byteLength).toBe(20);
    expect(await decodeCompactHwm1(hwm1Blob)).toEqual(hwm1);
    expect(await decodeBinaryHwm1(Array.from(hwm1Blob))).toEqual(hwm1);
    expect(decodeCompactDaat(daatBlob)).toEqual(daat);
    expect(decodeBinaryDaat(Array.from(daatBlob))).toEqual(daat);

    // Single-bit tamper rejection on binary BLOBs
    const badHwm1 = hwm1Blob.slice();
    badHwm1[48] ^= 0x01;
    expect(await verifyHwm1CoordinateBlob(badHwm1)).toBe(false);
    expect(await decodeBinaryHwm1(badHwm1)).toBeNull();
    const badDaat = daatBlob.slice();
    badDaat[12] ^= 0x01;
    expect(verifyDaatFrameBlob(badDaat)).toBe(false);
    expect(decodeBinaryDaat(badDaat)).toBeNull();

    // Compact ABS1 binary frame over POST /api/dwelling/absorb
    const payload = {
      schema: ABSORB_SCHEMA,
      canonical: CANONICAL_SHA256.slice(0, 12),
      operatorHits: [[CANONICAL_OPERATOR_HASHES[0].toString(16).padStart(8, '0'), 3]] as [string, number][],
      facets: [['program', '1a4', 2]] as [string, string, number][],
      controller: { deepen: 2, retry: 1, split: 1, stop: 1 },
    };
    const jsonLen = JSON.stringify(payload).length;
    const abs1 = encodeBinaryDwellingAbsorbPayload(payload);
    expect(abs1.byteLength).toBeLessThan(jsonLen * 0.45);
    expect(decodeBinaryDwellingAbsorbDetailed(abs1)).toEqual({ ok: true, payload });

    const env = {} as Env;
    const okRes = await handleDwellingRequest(
      new Request('http://local.test/api/dwelling/absorb', {
        method: 'POST',
        headers: { 'content-type': 'application/vnd.aquarius.absorb+bin' },
        body: abs1,
      }),
      env
    );
    expect(okRes.status).toBe(200);
    const receipt = (await okRes.json()) as { ok: boolean; wire?: string; wireBytes?: number; absorbed: { operatorHits: number; facets: number } };
    expect(receipt.ok).toBe(true);
    expect(receipt.wire).toBe('abs1');
    expect(receipt.wireBytes).toBe(abs1.byteLength);
    expect(receipt.absorbed.operatorHits).toBe(1);
    expect(receipt.absorbed.facets).toBe(1);

    // Altered ABS1 frame must fail closed with 400 state_mismatch
    const tampered = abs1.slice();
    tampered[tampered.byteLength - 1] ^= 0x80;
    const badRes = await handleDwellingRequest(
      new Request('http://local.test/api/dwelling/absorb', {
        method: 'POST',
        headers: { 'content-type': 'application/octet-stream' },
        body: tampered,
      }),
      env
    );
    expect(badRes.status).toBe(400);
    const badBody = (await badRes.json()) as { error: string; reason: string };
    expect(badBody.error).toBe('binary_frame_rejected');
    expect(badBody.reason).toBe('state_mismatch');
  });
});
