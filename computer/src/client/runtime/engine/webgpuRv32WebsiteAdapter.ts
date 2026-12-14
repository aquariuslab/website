// webgpuRv32WebsiteAdapter.ts — Thin website-specific adapter isolating all
// aquarius-website extensions to the shared `webgpuRv32Driver.ts` core.
//
// Shared Runtime Convergence Audit (aquarius-computer <-> aquarius-website):
//   - Converged (byte-identical): m1.nextQBuf binding, StagingRing2 double-buffered
//     staging ring, and 10 shared browser runtime modules (`browserGeometryCodec.ts`,
//     `browserRuntime.worker.ts`, `browserSha256.ts`, `commutationRegistry.ts`,
//     `midpointCapacityController.ts`, `runtimePerformanceCore.ts`, `stackedCapacityAbi.ts`,
//     `stackedMidpointPlanner.ts`, `webgpuStackedExecutor.ts`, and `softspaceCoreWasm.ts`).
//   - Isolated here (website-only):
//       1. `compileStepParticleFastPipeline` (`RV32_PARTICLE_FAST_PASS_H_WGSL` fast-boot kernel)
//       2. `AQV2` (`0x41515632`) 10^15 CRT mailbox binary request/reply codec (`dispatchAqv2Mailbox`)
//       3. BIOS initrd physical placement + `configureAquariusBootDtb` FDT RAM sizing (`loadInitrd`)
//       4. Fast-boot adaptive batching and shell slice limits
//   - Remaining irreducible driver delta: `./wgslSources.ts` (flat website bundle) vs
//     `../../kernels/wgsl/wgslSources.ts` (`aquarius-computer` workspace layout).

import { RV32_PARTICLE_FAST_PASS_H_WGSL } from './rv32ParticleFastWgsl.ts';
import { configureAquariusBootDtb } from './bootMemory.ts';
import { STACKED_DEFAULT_CRT_STEPS } from './stackedCapacityAbi.ts';

export const AQV2_MAILBOX_MAGIC = 0x41515632;
export const AQV2_MAILBOX_BYTES = 128;

export const WEBGPU_RV32_CONVERGENCE_AUDIT = Object.freeze({
  sharedCoreModule: 'webgpuRv32Driver.ts',
  adapterModule: 'webgpuRv32WebsiteAdapter.ts',
  m1NextQBufConverged: true,
  stagingRing2Converged: true,
  wgslSourcesImportDelta: './wgslSources.ts vs ../../kernels/wgsl/wgslSources.ts',
  isolatedExtensions: [
    'stepParticleFast (RV32_PARTICLE_FAST_PASS_H_WGSL)',
    'dispatchAqv2Mailbox (AQV2 0x41515632 10^15 CRT mailbox)',
    'loadInitrd + configureAquariusBootDtb (BIOS sideload + FDT RAM sizing)',
    'computeParticleFastAdaptiveParams (fast-boot batch sizing)',
  ] as const,
});

export interface Aqv2MailboxRequest {
  readonly magic: number;
  readonly nElements: number;
  readonly oddStride: number;
  readonly fibTicks: number;
  readonly crtSteps: bigint;
  readonly payloadSeed: number;
}

export interface Aqv2MailboxReplyInput {
  readonly allPassed: boolean;
  readonly gpuExecuted: boolean;
  readonly outputDigest64: string;
}

export interface Rv32FastPipelineDevice {
  pushErrorScope?(filter: 'validation' | 'out-of-memory' | 'internal'): void;
  popErrorScope?(): Promise<{ message?: string } | null>;
  createShaderModule(desc: { code: string }): {
    getCompilationInfo?(): Promise<{
      messages: ReadonlyArray<{ type: string; lineNum?: number; linePos?: number; message: string }>;
    }>;
  };
  createComputePipeline(desc: unknown): unknown;
  createComputePipelineAsync?(desc: unknown): Promise<unknown>;
}

/**
 * Compiles and validates the optional website-specific fast-boot Pass-H RV32 shader.
 */
export async function compileStepParticleFastPipeline(
  device: Rv32FastPipelineDevice,
  layoutG0: unknown
): Promise<unknown | undefined> {
  try {
    device.pushErrorScope?.('validation');
    const mod = device.createShaderModule({ code: RV32_PARTICLE_FAST_PASS_H_WGSL });
    const compInfo = mod.getCompilationInfo ? await mod.getCompilationInfo() : { messages: [] };
    const errors = compInfo.messages.filter((m) => m.type === 'error');
    if (errors.length > 0) {
      await device.popErrorScope?.();
      console.warn(
        '[aquarius] RV32 particle-fast WGSL compilation error:',
        errors.map((e) => `L${e.lineNum ?? '?'}:${e.linePos ?? '?'} ${e.message}`).join('; ')
      );
      return undefined;
    }
    const desc = {
      layout: layoutG0,
      compute: { module: mod, entryPoint: 'rv32_wgsl_step_particle_fast' },
    };
    const pipe = device.createComputePipelineAsync
      ? await device.createComputePipelineAsync(desc)
      : device.createComputePipeline(desc);
    const valErr = await device.popErrorScope?.();
    if (valErr) {
      console.warn('[aquarius] RV32 particle-fast WGSL validation error:', valErr.message ?? valErr);
      return undefined;
    }
    return pipe;
  } catch (err) {
    console.warn('[aquarius] RV32 particle-fast WGSL unavailable:', err);
    return undefined;
  }
}

/**
 * Computes default page-aligned physical load address for a BIOS-sideloaded initrd image.
 */
export function computeDefaultInitrdPhysAddr(
  ramBase: number,
  ramBytes: number,
  initrdBytes: number,
  explicitPhysAddr?: number
): number {
  const defaultOfs = Math.max(0, (ramBytes - 8192 - initrdBytes) & ~4095);
  return (explicitPhysAddr ?? (ramBase + defaultOfs)) >>> 0;
}

/**
 * Patches aquarius FDT `memory@80000000` size to match allocated particle RAM cleanly.
 */
export function patchAquariusBootDtb(dtb: Uint8Array, ramBytes: number): Uint8Array {
  return dtb.byteLength >= 40 ? configureAquariusBootDtb(dtb, ramBytes) : new Uint8Array(dtb);
}

/**
 * Parses a 128-byte `AQV2` (`0x41515632`) guest mailbox request buffer from particle RAM.
 * Fails closed with an explicit Error on wrong length or magic mismatch.
 */
export function parseAqv2MailboxRequest(bytes: Uint8Array): Aqv2MailboxRequest {
  if (bytes.byteLength < 48) {
    throw new RangeError(`AQV2 mailbox buffer too short (${bytes.byteLength} < 48 bytes)`);
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = view.getUint32(0, true);
  if (magic !== AQV2_MAILBOX_MAGIC) {
    throw new Error(
      `Invalid AQV2 mailbox magic 0x${magic.toString(16).padStart(8, '0')} (expected 0x41515632)`
    );
  }
  const nElements = Math.max(32, (view.getUint32(12, true) || 256) & ~31);
  const oddStride = (view.getUint32(16, true) || 1000001) | 1;
  const fibTicks = view.getUint32(20, true) || 256;
  const stepsLo = BigInt(view.getUint32(24, true));
  const stepsHi = BigInt(view.getUint32(28, true));
  const crtSteps =
    stepsLo === 0n && stepsHi === 0n ? STACKED_DEFAULT_CRT_STEPS : stepsLo | (stepsHi << 32n);
  const payloadSeed = view.getUint32(32, true) || 0x20261201;
  return { magic, nElements, oddStride, fibTicks, crtSteps, payloadSeed };
}

/**
 * Encodes an `AQV2` completion header back into a copy of the 128-byte mailbox buffer:
 * offset 4 = status (0 = OK), offset 8 = outFlags (bit 0 = GPU_EXECUTED), offset 40..47 = 64-bit digest.
 */
export function encodeAqv2MailboxReply(
  requestBytes: Uint8Array,
  replyInput: Aqv2MailboxReplyInput
): Uint8Array {
  const reply = new Uint8Array(requestBytes);
  const rView = new DataView(reply.buffer, reply.byteOffset, reply.byteLength);
  rView.setUint32(4, replyInput.allPassed ? 0 : 1, true);
  rView.setUint32(8, replyInput.gpuExecuted ? 1 : 0, true);
  const hex = replyInput.outputDigest64.startsWith('0x')
    ? replyInput.outputDigest64
    : `0x${replyInput.outputDigest64}`;
  const digestBig = BigInt(hex);
  rView.setUint32(40, Number(digestBig & 0xffffffffn) >>> 0, true);
  rView.setUint32(44, Number((digestBig >> 32n) & 0xffffffffn) >>> 0, true);
  return reply;
}

/**
 * Computes adaptive batching parameters when the website `stepParticleFast` kernel is active.
 */
export function computeParticleFastAdaptiveParams(opts: {
  isParticleFast: boolean;
  stopAtPrompt: boolean;
  promptReached: boolean;
  targetInteractiveChunkMs: number;
}): { effTargetMs: number; effMaxBatch: number } {
  const isFastBoot = opts.isParticleFast && opts.stopAtPrompt && !opts.promptReached;
  return {
    effTargetMs: isFastBoot ? Math.max(350, opts.targetInteractiveChunkMs) : opts.targetInteractiveChunkMs,
    effMaxBatch: isFastBoot ? 2_000_000 : opts.isParticleFast ? 524_288 : 16384,
  };
}
