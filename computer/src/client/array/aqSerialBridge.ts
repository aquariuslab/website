/**
 * Aquarius Dual-Mode Serial / Command Bridge (`aquarius-computer/src/client/array/aqSerialBridge.ts`)
 *
 * Supports BOTH:
 *   1. `UnifiedComputerBridge` (direct `aq info|mem|grow|engines|policy|files|cancel|help` CLI
 *      against the Substrate-First RV32IMA particle runtime).
 *   2. `AqArrayManager` (framed `__AQ_BEGIN__ <id> / CMD / ARG / FILE / __AQ_COMMIT__ <id>`
 *      RPC protocol for `aq info|size|fib|run|bench|verify|trace|capacitor|help` with
 *      immediate Ctrl-C cancellation via `cancelActive({ silent })`).
 */

import {
  aqArrayManager,
  formatCapacitorSummaryAscii,
  formatElasticSummaryLineAscii,
  formatJunctionRateAscii,
  isAqCancelledError,
  type AqArrayManager,
  type ArrayInfoSnapshot,
  type CapacitorDensityMode,
} from './aqArrayManager';
import { formatNativeBenchReport } from './fibNativeBench';
import { JUNCTION_BREAKDOWN } from './netlistCompile';
import {
  unifiedComputerBridge,
  type UnifiedComputerBridge,
} from '../runtime/unifiedComputerBridge.ts';

export interface SerialTransport {
  sendBytes(bytes: Uint8Array): void;
}

export type Serial1Transport = SerialTransport;

interface ParsedRequest {
  id: string;
  cmd: string;
  args: string[];
  fileName?: string;
  fileContent?: string;
}

interface ActiveRequestContext {
  readonly id: string;
  readonly controller: AbortController;
  silentCancel: boolean;
  closed: boolean;
  writeChain: Promise<void>;
}

const MIB = 1024 * 1024;

export const UNIFIED_AQ_HELP_TEXT = [
  'aq - Aquarius unified RV32IMA particle runtime CLI',
  '',
  'usage:',
  '  aq info                  show authoritative backend, adapter tier, codec, particles, and boot timings',
  '  aq mem                   show logical Theorem A13 junctions, committed pages, GPU/host bytes, and guest RAM',
  '  aq grow [MiB]            demand-grow guest RAM (up to device/RV32 ceiling) preserving particle words',
  '  aq engines               show elastic engine population, warm pool status, and per-engine allocation',
  '  aq policy                show flagship adaptive operating point (throughput optimum vs economic knee)',
  '  aq files                 list locally staged sandbox files in guest ParticleMemory',
  '  aq cancel                cancel active guest workload immediately',
  '  aq help                  show this help',
].join('\n');

const ARRAY_HELP_TEXT = [
  'aq - Aquarius 180,737-junction AQ-8R elastic array',
  '',
  'usage:',
  '  aq info [--max]               show live elastic state, headroom, and measured rate (--max overrides to device headroom)',
  '  aq size [--auto|--max]        show or switch sizing mode (--auto sizes to demand; --max overrides to headroom)',
  '  aq fib [N] [--all]            run fib N on light demand (default N=10; optional --machines M)',
  '  aq run PROGRAM [args...]      run .asm file, inline asm, or monitor command (--broadcast or --machines M expands)',
  '  aq run --batch IN1 IN2 ...    expand elastically for batch inputs in parallel',
  '  aq bench [cycles]             grow to measured headroom and measure junction evals/s (Ctrl-C cancels)',
  '  aq bench --native [ticks]     compare 200-junction Fibonacci vs bit-sliced & scalar native (Ctrl-C cancels)',
  '  aq trace fib [N] [opts]       record GPU junction + array sample trace (.aqtrace.gz + sha256)',
  '  aq verify [programs]          run differential gate at elastic capacity (default 1000 programs x 24 cycles)',
  '  aq capacitor [--pass-h]       pulse headless particle-engine capacitor (52.00 b/p Pass G or 57.585 b/p Pass H)',
  '  aq help                       show this help',
].join('\n');

function decodeBase64Utf8(b64: string): string {
  const clean = b64.replace(/\s+/g, '');
  if (!clean) return '';
  if (typeof atob === 'function') {
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(clean, 'base64').toString('utf8');
}

function isUnifiedBridge(
  target: UnifiedComputerBridge | AqArrayManager
): target is UnifiedComputerBridge {
  return typeof (target as UnifiedComputerBridge).getSnapshot === 'function';
}

export class AqSerialBridge {
  private readonly unifiedBridge: UnifiedComputerBridge | null;
  private readonly manager: AqArrayManager;
  private readonly transport: SerialTransport;
  private readonly encoder = new TextEncoder();

  private rxLineBuf = '';
  private pending: ParsedRequest | null = null;
  private activeReq: ActiveRequestContext | null = null;
  private destroyed = false;

  constructor(
    transport: SerialTransport,
    target: UnifiedComputerBridge | AqArrayManager = unifiedComputerBridge
  ) {
    this.transport = transport;
    if (isUnifiedBridge(target)) {
      this.unifiedBridge = target;
      this.manager = aqArrayManager;
    } else {
      this.unifiedBridge = null;
      this.manager = target;
    }
  }

  cancelActive(opts?: { silent?: boolean }): boolean {
    if (this.activeReq && !this.activeReq.controller.signal.aborted) {
      this.activeReq.silentCancel = opts?.silent ?? true;
      this.activeReq.controller.abort();
      this.manager.cancelActive();
      return true;
    }
    if (this.unifiedBridge) {
      return this.unifiedBridge.cancelActive();
    }
    return false;
  }

  hasActiveRequest(): boolean {
    return this.activeReq !== null && !this.activeReq.controller.signal.aborted;
  }

  onGuestByte(byte: number): void {
    if (this.destroyed) return;
    if (byte === 0x0d) return;
    if (byte === 0x0a) {
      const line = this.rxLineBuf;
      this.rxLineBuf = '';
      this.handleLine(line);
      return;
    }
    this.rxLineBuf += String.fromCharCode(byte);
    if (this.rxLineBuf.length > 262144) {
      this.rxLineBuf = '';
      this.pending = null;
    }
  }

  private handleLine(rawLine: string): void {
    const line = rawLine.trim();
    if (!line) return;

    // Framed RPC protocol (used by AqArrayManager serial tests & ttyS1)
    if (line.startsWith('__AQ_BEGIN__ ')) {
      const id = line.slice('__AQ_BEGIN__ '.length).trim();
      this.pending = { id, cmd: '', args: [] };
      return;
    }
    if (this.pending) {
      if (line.startsWith('CMD ')) {
        this.pending.cmd = decodeBase64Utf8(line.slice(4)).trim();
        return;
      }
      if (line.startsWith('ARG ')) {
        this.pending.args.push(decodeBase64Utf8(line.slice(4)));
        return;
      }
      if (line.startsWith('FILE ')) {
        const rest = line.slice(5);
        const sp = rest.indexOf(' ');
        if (sp > 0) {
          this.pending.fileName = decodeBase64Utf8(rest.slice(0, sp));
          this.pending.fileContent = decodeBase64Utf8(rest.slice(sp + 1));
        }
        return;
      }
      if (line === `__AQ_COMMIT__ ${this.pending.id}`) {
        const req = this.pending;
        this.pending = null;
        void this.executeArrayRequest(req);
        return;
      }
      return;
    }

    if (this.unifiedBridge) {
      void this.handleCommandLine(line);
    }
  }

  async handleCommandLine(line: string): Promise<string> {
    if (!this.unifiedBridge) {
      const out = 'aq: serial bridge bound to AQ-8R array manager; use framed RPC protocol.';
      this.transport.sendBytes(this.encoder.encode(`${out}\n`));
      return out;
    }

    const parts = line.trim().split(/\s+/);
    const head = (parts[0] || '').toLowerCase();
    const args = head === 'aq' ? parts.slice(1) : parts;
    const sub = (args[0] || 'help').toLowerCase();

    const snap = this.unifiedBridge.getSnapshot();
    let out = '';

    if (sub === 'help' || sub === '-h' || sub === '--help') {
      out = UNIFIED_AQ_HELP_TEXT;
    } else if (sub === 'info') {
      const gpuStatus = snap.backend.isHardwareGpuCompute
        ? `yes (hardware WebGPU: ${snap.backend.deviceName})`
        : snap.backend.isSoftwareWebGpuFallback
          ? `software WebGPU fallback (${snap.backend.deviceName})`
          : 'no (CPU FP32 host-typed-array)';
      const schedLine = snap.schedule
        ? `${snap.schedule.scheduleMode} (${snap.schedule.combOpsPerCycle} ops, ${snap.schedule.combBarriersPerCycle}/${snap.schedule.baselineRawBarriers} barriers, ${snap.schedule.barrierReductionVs503}x, wg=${snap.schedule.workgroupSize}, ${snap.schedule.measurementClass})`
        : `${snap.operatingPoint.scheduleMode} (${snap.operatingPoint.combBarriersPerCycle}/503 barriers)`;
      out = [
        `backend:      ${snap.backend.computeBackend} (${snap.backend.label})`,
        `adapter tier: ${snap.backend.adapterTier}`,
        `gpu compute:  ${gpuStatus}`,
        `render hint:  ${snap.backend.renderBackendHint}`,
        `schedule:     ${schedLine}`,
        `mode:         ${snap.backend.actualMode}`,
        `cold boot:    ${snap.coldBootDefault ? 'default (Image + aquarius_16mb.dtb)' : 'off'}`,
        `junctions:    ${snap.coreLogicalJunctions.toLocaleString('en-US')} core + ${BigInt(snap.memory.logicalRamJunctions).toLocaleString('en-US')} logical A13 RAM`,
        `particles:    ${snap.memory.allocatedParticles.toLocaleString('en-US')} (${snap.memory.bitsPerParticle.toFixed(3)} b/p alphabet, 56-bit / 7-byte full-state)`,
        `instructions: ${snap.instructions} (cycles: ${snap.cycles}, pc: 0x${snap.pc.toString(16)})`,
      ].join('\n');
    } else if (sub === 'mem') {
      out = [
        `guest RAM:    ${snap.memory.requestedGuestMiB} MiB (${snap.memory.requestedGuestBytes} B, addrBits=${snap.memory.addrBits}, ceiling=${Math.round(snap.profile.maxRecommendedGuestRamBytes / MIB)} MiB)`,
        `committed:    ${snap.memory.committedGuestBytes} B (${snap.memory.allocatedPages} pages, ${snap.memory.dirtyPages} dirty)`,
        `available:    ${snap.memory.availableGuestBytes} B`,
        `resident GPU: ${snap.memory.measuredGpuBufferBytes} B GPU device buffers`,
        `resident CPU: ${snap.memory.measuredResidentHostBytes} B host typed arrays`,
        `a13 logical:  ${BigInt(snap.memory.logicalRamJunctions).toLocaleString('en-US')} junctions (logical network, not host bytes)`,
        `erasure:      ${snap.memory.erasureMode}`,
      ].join('\n');
    } else if (sub === 'grow') {
      const mib = Number.parseInt(args[1] || '32', 10);
      if (!Number.isFinite(mib) || mib <= 0) {
        out = 'usage: aq grow [MiB]';
      } else {
        try {
          const res = await this.unifiedBridge.growGuestMemory(mib * MIB);
          out = `grown guest RAM: ${Math.round(res.oldBytes / MIB)} MiB -> ${Math.round(res.newBytes / MIB)} MiB (addrBits=${res.addrBits}, preservedLowerBytes=${res.preservedLowerBytes})`;
        } catch (err) {
          out = `aq grow error: ${err instanceof Error ? err.message : String(err)}`;
        }
      }
    } else if (sub === 'engines') {
      out = [
        `engines:      ${snap.population.allocatedEngines} allocated (${snap.population.warmReadyEngines} warm-ready, ceiling ${snap.population.maxRecommendedEngines})`,
        `idle loops:   ${snap.operatingPoint.idleBackgroundLoops} (seed work: ${snap.operatingPoint.seedWorkInstructions})`,
        `particles:    ${snap.population.totalAllocatedParticles.toLocaleString('en-US')} total`,
        `committed:    ${snap.population.totalCommittedGuestBytes} B / ${snap.population.totalRequestedGuestBytes} B requested`,
        `resident GPU: ${snap.population.totalMeasuredGpuBufferBytes} B · host: ${snap.population.totalMeasuredResidentHostBytes} B`,
        ...snap.population.engines.map(
          (e) =>
            `  engine[${e.engineId}] (${e.role}, ${e.status}): insns=${e.instructions} pc=0x${e.pc.toString(16)} particles=${e.allocatedParticles}`
        ),
      ].join('\n');
    } else if (sub === 'policy') {
      const op = snap.operatingPoint;
      out = [
        `policy:       ${op.policy}`,
        `codec:        ${op.chosenCodecFamily} (research ${op.researchAlphabetBitsPerParticle.toFixed(3)} b/p, active ${op.activeProfileBitsPerParticle.toFixed(3)} b/p, payload ${op.guestWordPayloadBits} b/word)`,
        `schedule:     ${op.scheduleMode} (${op.combBarriersPerCycle}/503 barriers, ${op.barrierReductionVs503}x reduction, wg=${op.workgroupSize})`,
        `batch insns:  ${op.adaptiveBatchInsns} (target chunk ${op.targetInteractiveChunkMs} ms, ema ${op.observedEmaDispatchMs ?? 'n/a'} ms)`,
        `throughput:   ${op.observedUsefulInsnsPerSec ?? 'n/a'} insns/s`,
        `optimum/knee: throughput optimum ${op.throughputOptimumEngines} engine(s) vs economic knee ${op.economicKneeEngines ?? 'n/a'}`,
        `warm pool:    ${op.warmPoolEnginesReady} ready · ${op.activeJobWorkers} busy · idle loops=${op.idleBackgroundLoops}`,
      ].join('\n');
    } else if (sub === 'files') {
      const files = this.unifiedBridge.listSandboxFiles();
      out =
        files.length === 0
          ? 'no local sandbox files staged'
          : files
              .map(
                (f) =>
                  `${f.path} (${f.bytes.byteLength} B @ 0x${f.guestPhysAddr.toString(16)})`
              )
              .join('\n');
    } else if (sub === 'cancel') {
      const did = this.unifiedBridge.cancelActive();
      out = did ? 'cancelled active workload' : 'no active workload';
    } else {
      out = `aq: unknown command '${sub}'. Run 'aq help'.`;
    }

    this.transport.sendBytes(this.encoder.encode(`${out}\n`));
    return out;
  }

  private isSuppressed(ctx: ActiveRequestContext): boolean {
    return this.destroyed || ctx.closed || (ctx.controller.signal.aborted && ctx.silentCancel);
  }

  private sendTextChunked(text: string, ctx: ActiveRequestContext): Promise<void> {
    const task = async () => {
      if (this.isSuppressed(ctx)) return;
      const bytes = this.encoder.encode(text);
      const chunkSize = 256;
      for (let off = 0; off < bytes.length; off += chunkSize) {
        if (this.isSuppressed(ctx)) return;
        this.transport.sendBytes(bytes.subarray(off, Math.min(bytes.length, off + chunkSize)));
        if (off + chunkSize < bytes.length) {
          await new Promise((r) => setTimeout(r, 4));
        }
      }
    };
    ctx.writeChain = ctx.writeChain.then(task, task);
    return ctx.writeChain;
  }

  private sendLine(line: string, ctx: ActiveRequestContext): Promise<void> {
    return this.sendTextChunked(`${line}\n`, ctx);
  }

  private async printArrayInfo(info: ArrayInfoSnapshot, ctx: ActiveRequestContext): Promise<void> {
    const memMb =
      info.maxStorageBufferBindingSize > 0
        ? ` (${Math.round(info.maxStorageBufferBindingSize / MIB)} MiB max storage binding)`
        : '';
    const modeNote = info.isMaxSized
      ? 'manual --max override; use aq size --auto for elastic demand'
      : `auto elastic (peak ${info.peakReachedCount.toLocaleString('en-US')}; use --max for manual override)`;
    await this.sendLine(formatElasticSummaryLineAscii(info), ctx);
    await this.sendLine(
      `backend:      ${info.backend}${info.isPhone ? ' (phone profile)' : info.lowEnd ? ' (low-end profile)' : ''}`,
      ctx
    );
    await this.sendLine(`adapter:      ${info.adapterName}${memMb}`, ctx);
    await this.sendLine(
      `machines:     ${info.machineCount.toLocaleString('en-US')} AQ-8R (${modeNote})`,
      ctx
    );
    await this.sendLine(
      `junctions:    ${info.junctionsPerMachine.toLocaleString('en-US')} per machine (${JUNCTION_BREAKDOWN.cpu.toLocaleString('en-US')} CPU + ${JUNCTION_BREAKDOWN.rom.toLocaleString('en-US')} ROM + ${JUNCTION_BREAKDOWN.ram.toLocaleString('en-US')} RAM)`,
      ctx
    );
    await this.sendLine(`array total:  ${info.totalJunctions.toLocaleString('en-US')} junctions`, ctx);
    const cap = info.capacitor ?? this.manager.getInfo().capacitor;
    if (cap) {
      await this.sendLine(formatCapacitorSummaryAscii(cap), ctx);
    }
    await this.sendLine(`measured:     ${formatJunctionRateAscii(info.measuredJunctionEvalsPerSec)}`, ctx);
    await this.sendLine(`parity:       exact against single-machine AQ-8R reference`, ctx);
  }

  private async executeArrayRequest(req: ParsedRequest): Promise<void> {
    const ctx: ActiveRequestContext = {
      id: req.id,
      controller: new AbortController(),
      silentCancel: false,
      closed: false,
      writeChain: Promise.resolve(),
    };
    const signal = ctx.controller.signal;
    this.activeReq = ctx;
    let exitCode = 0;

    try {
      const cmd = (req.cmd || 'help').toLowerCase();

      if (cmd === 'help' || cmd === '-h' || cmd === '--help') {
        await this.sendLine(ARRAY_HELP_TEXT, ctx);
      } else if (cmd === 'info') {
        const wantMax = req.args.includes('--max');
        if (wantMax) {
          await this.sendLine('ramping AQ-8R array to device maximum (Ctrl-C to cancel)...', ctx);
          const info = await this.manager.sizeToMax(signal);
          await this.printArrayInfo(info, ctx);
        } else {
          const info = await this.manager.initializeAndSize({ signal });
          await this.printArrayInfo(info, ctx);
        }
      } else if (cmd === 'size') {
        const wantMax = req.args.includes('--max');
        const wantAuto = req.args.includes('--auto') || req.args.includes('--default');
        if (wantMax) {
          await this.sendLine('expanding AQ-8R array to measured device headroom (Ctrl-C to cancel)...', ctx);
          const info = await this.manager.sizeToMax(signal);
          await this.printArrayInfo(info, ctx);
        } else if (wantAuto) {
          const info = await this.manager.sizeToAuto(signal);
          await this.printArrayInfo(info, ctx);
        } else {
          const info = await this.manager.initializeAndSize({ signal });
          await this.printArrayInfo(info, ctx);
        }
      } else if (cmd === 'fib') {
        const showAll = req.args.includes('--all') || req.args.includes('-a');
        let requestedMachines: number | undefined;
        let numArg: string | undefined;
        for (let i = 0; i < req.args.length; i++) {
          const a = req.args[i];
          if (a === '--all' || a === '-a') continue;
          if (a === '--machines' || a === '-m') {
            const v = Number.parseInt(req.args[++i] ?? '', 10);
            if (Number.isFinite(v) && v > 0) requestedMachines = v;
          } else if (a.startsWith('--machines=')) {
            const v = Number.parseInt(a.slice('--machines='.length), 10);
            if (Number.isFinite(v) && v > 0) requestedMachines = v;
          } else if (!a.startsWith('-') && numArg === undefined) {
            numArg = a;
          }
        }
        const n = numArg !== undefined ? Number.parseInt(numArg, 10) : 10;
        if (!Number.isFinite(n) || n < 1 || n > 32) {
          await this.sendLine('aq fib: N must be an integer between 1 and 32', ctx);
          exitCode = 2;
        } else {
          const res = await this.manager.runFib(n, signal, requestedMachines);
          await this.sendLine(res.output, ctx);
          if (showAll) {
            const limit = Math.min(res.perMachineOutputs.length, 32);
            for (let i = 0; i < limit; i++) {
              await this.sendLine(`  m[${i}]: ${res.perMachineOutputs[i]}`, ctx);
            }
            if (res.perMachineOutputs.length > limit) {
              await this.sendLine(
                `  ... (${res.perMachineOutputs.length - limit} more machines identical)`,
                ctx
              );
              const last = res.perMachineOutputs.length - 1;
              await this.sendLine(`  m[${last}]: ${res.perMachineOutputs[last]}`, ctx);
            }
          }
          await this.sendLine(
            `machines: ${res.matchedCount}/${res.machineCount} matched (exact vs single-machine AQ-8R reference)`,
            ctx
          );
          await this.sendLine(
            `cycles: ${res.cycles.toLocaleString('en-US')} | junctions: ${res.totalJunctionEvals.toLocaleString('en-US')} | time: ${res.elapsedMs} ms | rate: ${formatJunctionRateAscii(res.junctionEvalsPerSec)}`,
            ctx
          );
          if (!res.exactMatch) exitCode = 1;
        }
      } else if (cmd === 'run') {
        let batchMode = false;
        let broadcastMax = false;
        let requestedMachines: number | undefined;
        const filteredArgs: string[] = [];
        for (let i = 0; i < req.args.length; i++) {
          const a = req.args[i];
          if (a === '--batch' || a === '-b') {
            batchMode = true;
          } else if (a === '--broadcast') {
            broadcastMax = true;
          } else if (a === '--machines' || a === '-m') {
            const v = Number.parseInt(req.args[++i] ?? '', 10);
            if (Number.isFinite(v) && v > 0) requestedMachines = v;
          } else if (a.startsWith('--machines=')) {
            const v = Number.parseInt(a.slice('--machines='.length), 10);
            if (Number.isFinite(v) && v > 0) requestedMachines = v;
          } else {
            filteredArgs.push(a);
          }
        }
        if (filteredArgs.length === 0 && !req.fileContent) {
          await this.sendLine('usage: aq run PROGRAM [args...] | aq run --batch IN1 IN2 ...', ctx);
          exitCode = 2;
        } else {
          const program = filteredArgs[0] ?? req.fileName ?? '';
          const rest = filteredArgs.slice(1);
          const res = await this.manager.runProgram({
            program,
            args: rest,
            programSource: req.fileContent,
            batchMode,
            broadcastMax,
            requestedMachines,
            signal,
          });
          if (res.mode === 'broadcast') {
            if (res.uniqueOutput) {
              await this.sendLine(res.uniqueOutput, ctx);
            }
            await this.sendLine(
              `machines: ${res.matchedCount}/${res.machineCount} matched (exact vs single-machine AQ-8R reference)`,
              ctx
            );
          } else {
            for (const item of res.batchItems ?? []) {
              const tag = item.matched ? 'ok' : `MISMATCH (expected ${item.expected})`;
              await this.sendLine(`m[${item.machineIndex}] (${item.input}): ${item.output} [${tag}]`, ctx);
            }
            await this.sendLine(
              `batch: ${res.matchedCount}/${Math.max(res.machineCount, res.batchItems?.length ?? 0)} machines matched (${res.label})`,
              ctx
            );
          }
          await this.sendLine(
            `cycles: ${res.cycles.toLocaleString('en-US')} | junctions: ${res.totalJunctionEvals.toLocaleString('en-US')} | time: ${res.elapsedMs} ms | rate: ${formatJunctionRateAscii(res.junctionEvalsPerSec)}`,
            ctx
          );
          if (!res.exactMatch) exitCode = 1;
        }
      } else if (cmd === 'bench') {
        const isNative = req.args.some((a) => a === '--native' || a === '-n');
        const numArg = req.args.find((a) => !a.startsWith('-'));
        if (isNative) {
          const tickArg = numArg ? Number.parseInt(numArg, 10) : undefined;
          const ticks =
            tickArg && Number.isFinite(tickArg) && tickArg > 0 ? Math.min(2_000_000, tickArg) : undefined;
          await this.sendLine(
            'benchmarking 200-junction Fibonacci against bit-sliced native and scalar native...',
            ctx
          );
          const res = await this.manager.runNativeBenchmark(
            ticks ? { ticks, signal } : { signal }
          );
          await this.sendLine(formatNativeBenchReport(res), ctx);
          if (!res.allVerified) exitCode = 1;
        } else {
          const cycArg = numArg ? Number.parseInt(numArg, 10) : undefined;
          const cycles =
            cycArg && Number.isFinite(cycArg) && cycArg > 0 ? Math.min(2048, cycArg) : undefined;
          await this.sendLine('expanding AQ-8R array to measured headroom and benchmarking...', ctx);
          const res = await this.manager.runBenchmark(cycles, signal);
          await this.sendLine(`backend:      ${res.backend} (${res.adapterName})`, ctx);
          await this.sendLine(
            `machines:     ${res.machineCount.toLocaleString('en-US')} AQ-8R (headroom ${res.headroomPct}%, 180,737 junctions/machine)`,
            ctx
          );
          if (res.growthSteps.length > 0) {
            const ladder = res.growthSteps
              .map((s) => `${s.machineCount}${s.accepted ? '' : '!'}`)
              .join(' -> ');
            await this.sendLine(`growth:       ${ladder}`, ctx);
          }
          await this.sendLine(`cycles:       ${res.cycles.toLocaleString('en-US')}`, ctx);
          await this.sendLine(`junctions:    ${res.totalJunctionEvals.toLocaleString('en-US')} evaluated`, ctx);
          await this.sendLine(`elapsed:      ${res.elapsedMs} ms`, ctx);
          await this.sendLine(`throughput:   ${formatJunctionRateAscii(res.junctionEvalsPerSec)}`, ctx);
          await this.sendLine(
            `parity:       ${res.parityOk ? 'exact (matches single-machine AQ-8R reference)' : 'MISMATCH'}`,
            ctx
          );
          if (!res.parityOk) exitCode = 1;
        }
      } else if (cmd === 'verify') {
        const countArg = req.args[0] ? Number.parseInt(req.args[0], 10) : 1000;
        const count = Number.isFinite(countArg) && countArg > 0 ? Math.min(1000, countArg) : 1000;
        await this.sendLine(
          `running ${count}-program x 24-cycle differential gate at sized array count...`,
          ctx
        );
        const res = await this.manager.runDifferentialGate(
          count,
          24,
          (msg) => {
            if (!this.isSuppressed(ctx)) {
              void this.sendLine(`  ${msg}`, ctx);
            }
          },
          signal
        );
        await ctx.writeChain;
        await this.sendLine(
          `result:       ${res.passed ? 'PASS' : 'FAIL'} (${res.programsTested} programs, ${res.machineInstancesTested} array instances, ${res.totalCyclesCompared.toLocaleString('en-US')} cycles, ${res.disagreements} disagreements)`,
          ctx
        );
        if (res.firstMismatch) {
          await this.sendLine(`first error:  ${res.firstMismatch}`, ctx);
        }
        await this.sendLine(`elapsed:      ${res.elapsedMs} ms on ${res.backend} (${res.adapterName})`, ctx);
        if (!res.passed) exitCode = 1;
      } else if (cmd === 'trace') {
        const sub = (req.args[0] || '').toLowerCase();
        if (sub !== 'fib') {
          await this.sendLine(
            'usage: aq trace fib [N] [--machine M] [--sample S] [--no-download]',
            ctx
          );
          exitCode = 2;
        } else {
          let fibN = 10;
          let machineIndex = 0;
          let sampleCount = 256;
          let download = true;
          let parseErr: string | null = null;
          let positionalSeen = false;

          for (let i = 1; i < req.args.length; i++) {
            const arg = req.args[i];
            if (arg === '--no-download') {
              download = false;
            } else if (arg === '--machine' || arg === '-m') {
              const val = Number.parseInt(req.args[++i] ?? '', 10);
              if (!Number.isFinite(val) || val < 0) {
                parseErr = 'aq trace: --machine must be a non-negative integer';
                break;
              }
              machineIndex = val;
            } else if (arg.startsWith('--machine=')) {
              const val = Number.parseInt(arg.slice('--machine='.length), 10);
              if (!Number.isFinite(val) || val < 0) {
                parseErr = 'aq trace: --machine must be a non-negative integer';
                break;
              }
              machineIndex = val;
            } else if (arg === '--sample' || arg === '-s') {
              const val = Number.parseInt(req.args[++i] ?? '', 10);
              if (!Number.isFinite(val) || val < 1) {
                parseErr = 'aq trace: --sample must be a positive integer';
                break;
              }
              sampleCount = val;
            } else if (arg.startsWith('--sample=')) {
              const val = Number.parseInt(arg.slice('--sample='.length), 10);
              if (!Number.isFinite(val) || val < 1) {
                parseErr = 'aq trace: --sample must be a positive integer';
                break;
              }
              sampleCount = val;
            } else if (!arg.startsWith('-') && !positionalSeen) {
              const val = Number.parseInt(arg, 10);
              if (!Number.isFinite(val) || val < 1 || val > 32) {
                parseErr = 'aq trace fib: N must be an integer between 1 and 32';
                break;
              }
              fibN = val;
              positionalSeen = true;
            } else {
              parseErr = `aq trace: unknown argument '${arg}'`;
              break;
            }
          }

          if (parseErr) {
            await this.sendLine(parseErr, ctx);
            exitCode = 2;
          } else {
            await this.sendLine(
              `recording GPU trace: fib ${fibN} (machine ${machineIndex}, sample ${sampleCount})...`,
              ctx
            );
            const res = await this.manager.recordFibTrace(
              {
                fibN,
                machineIndex,
                sampleCount,
                download,
              },
              signal
            );
            const h = res.header;
            const ex = h.exactness;
            if (typeof window !== 'undefined') {
              (window as unknown as Record<string, unknown>).__aqLastTrace = {
                filename: res.filename,
                header: res.header,
                uncompressedBytes: res.uncompressedBytes,
                compressedBytes: res.compressedBytes,
                uncompressedSha256: res.uncompressedSha256,
                sha256: res.sha256,
                elapsedMs: res.elapsedMs,
                downloaded: res.downloaded,
                compressedData: res.compressedData,
              };
            }
            await this.sendLine(h.txOutput, ctx);
            await this.sendLine(`trace:        ${h.format} (${h.backend} / ${h.adapterName})`, ctx);
            await this.sendLine(
              `array:        ${h.machineCount.toLocaleString('en-US')} AQ-8R machines | traced machine: ${h.machineIndex} | sample: ${h.sampleCount}`,
              ctx
            );
            await this.sendLine(
              `cycles:       ${h.cycles.toLocaleString('en-US')} | junctions/cycle: ${h.junctionCount.toLocaleString('en-US')} | total: ${(h.cycles * h.junctionCount).toLocaleString('en-US')}`,
              ctx
            );
            await this.sendLine(
              `exactness:    ${ex.matchedCount}/${ex.machineCount} machines matched | ${ex.tracedMachineCycleDisagreements} cycle disagreements | ${ex.theoremA10Mismatches} A10 mismatches`,
              ctx
            );
            await this.sendLine(
              `file:         ${res.filename} (${res.compressedBytes.toLocaleString('en-US')} B gzip / ${res.uncompressedBytes.toLocaleString('en-US')} B raw)`,
              ctx
            );
            await this.sendLine(`sha256:       ${res.sha256}`, ctx);
            await this.sendLine(`raw sha256:   ${res.uncompressedSha256}`, ctx);
            await this.sendLine(
              `elapsed:      ${res.elapsedMs} ms | download: ${res.downloaded ? 'triggered' : 'skipped'}`,
              ctx
            );
            if (
              !ex.allMachinesMatched ||
              ex.tracedMachineCycleDisagreements !== 0 ||
              ex.theoremA10Mismatches !== 0
            ) {
              exitCode = 1;
            }
          }
        }
      } else if (cmd === 'capacitor') {
        let densityMode: CapacitorDensityMode = 'pass-g';
        let requestedEngines: number | undefined;
        for (let i = 0; i < req.args.length; i++) {
          const a = req.args[i];
          if (a === '--pass-h' || a === '--eft' || a === '--57') {
            densityMode = 'pass-h';
          } else if (a === '--pass-g' || a === '--52') {
            densityMode = 'pass-g';
          } else if (a === '--engines' || a === '-e') {
            const v = Number.parseInt(req.args[++i] ?? '', 10);
            if (Number.isFinite(v) && v > 0) requestedEngines = v;
          } else if (a.startsWith('--engines=')) {
            const v = Number.parseInt(a.slice('--engines='.length), 10);
            if (Number.isFinite(v) && v > 0) requestedEngines = v;
          }
        }
        const info = await this.manager.initializeAndSize({ signal });
        const pulse = this.manager.runCapacitorPulse({
          engines: requestedEngines ?? Math.max(1, info.machineCount),
          densityMode,
        });
        await this.sendLine(
          `capacitor:    ${pulse.engines.toLocaleString('en-US')} headless particle engines (${pulse.particles.toLocaleString('en-US')} particles)`,
          ctx
        );
        await this.sendLine(
          `density:      ${pulse.bitsPerParticle.toFixed(3)} b/p (${pulse.densityMode === 'pass-h' ? 'Pass H EFT, 216.2 quadrillion states' : 'Pass G peak efficiency'})`,
          ctx
        );
        await this.sendLine(
          `encoded:      ${pulse.totalEncodedBits.toLocaleString('en-US')} verified bits | ${(pulse.verifiedBitsPerSec / 1e6).toFixed(2)} Mb/s (${pulse.elapsedMs.toFixed(2)} ms)`,
          ctx
        );
        await this.sendLine(`mismatches:   ${pulse.mismatches}`, ctx);
        if (!pulse.passed) exitCode = 1;
      } else {
        await this.sendLine(`aq: unknown command '${cmd}'. Run 'aq help'.`, ctx);
        exitCode = 2;
      }
    } catch (err) {
      if (isAqCancelledError(err)) {
        exitCode = 130;
        if (!ctx.silentCancel) {
          await this.sendLine(`aq: ${err instanceof Error ? err.message : 'cancelled'}`, ctx);
        }
      } else {
        await this.sendLine(
          `aq error: ${err instanceof Error ? err.message : String(err)}`,
          ctx
        );
        exitCode = 1;
      }
    } finally {
      if (this.activeReq === ctx) {
        this.activeReq = null;
      }
    }

    if (!this.isSuppressed(ctx)) {
      await this.sendLine(`__AQ_END__ ${req.id} ${exitCode}`, ctx);
    }
    ctx.closed = true;
  }

  dispose(): void {
    this.destroyed = true;
    this.cancelActive({ silent: true });
    this.pending = null;
    this.rxLineBuf = '';
  }
}
