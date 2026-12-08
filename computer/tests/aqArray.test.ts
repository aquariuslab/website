import { describe, expect, it } from 'vitest';
import {
  COMPILED_AQ8R_TABLES,
  JUNCTION_BREAKDOWN,
  TOTAL_JUNCTIONS_PER_MACHINE,
} from '../src/client/array/netlistCompile';
import { CpuBitSlicedArray } from '../src/client/array/cpuBitSlicedArray';
import { runArrayDifferentialGate } from '../src/client/array/differentialGate';
import { AqArrayManager } from '../src/client/array/aqArrayManager';
import { AqSerialBridge } from '../src/client/array/aqSerialBridge';

describe('AQ-8R junction-kernel array engine', () => {
  it('compiles the exact 180,737-junction netlist split cleanly into Phase A and Phase B DAG levels', () => {
    expect(TOTAL_JUNCTIONS_PER_MACHINE).toBe(180737);
    expect(JUNCTION_BREAKDOWN.cpu).toBe(2391);
    expect(JUNCTION_BREAKDOWN.rom).toBe(163776);
    expect(JUNCTION_BREAKDOWN.ram).toBe(14570);
    expect(COMPILED_AQ8R_TABLES.phaseAGates.length / 3).toBe(1495);
    expect(COMPILED_AQ8R_TABLES.phaseBGates.length / 3).toBe(136);
    expect(COMPILED_AQ8R_TABLES.latchCount).toBe(95);
  });

  it('passes the full 1,000-program x 24-cycle differential gate with zero disagreements', async () => {
    const arr = new CpuBitSlicedArray(64);
    const res = await runArrayDifferentialGate(arr, 1000, 24);
    expect(res.disagreements).toBe(0);
    expect(res.firstMismatch).toBeNull();
    expect(res.passed).toBe(true);
    expect(res.programsTested).toBe(1000);
    expect(res.totalCyclesCompared).toBeGreaterThanOrEqual(24000);
    arr.dispose();
  }, 60_000);

  it('sizes by measurement on CPU fallback, runs fib 10 identically on every machine, and supports broadcast + batch programs', async () => {
    const mgr = new AqArrayManager();
    const info = await mgr.initializeAndSize({ forceCpu: true, isPhoneOverride: false });
    expect(info.state).toBe('ready');
    expect(info.backend).toBe('cpu');
    expect(info.machineCount).toBeGreaterThanOrEqual(32);
    expect(info.machineCount % 32).toBe(0);
    expect(info.junctionsPerMachine).toBe(180737);
    expect(info.measuredJunctionEvalsPerSec).toBeGreaterThan(0);
    expect(info.probeSteps.length).toBeGreaterThan(0);
    expect(info.probeSteps[0].differentialOk).toBe(true);

    // aq fib 10 across every machine
    const fib = await mgr.runFib(10);
    expect(fib.output).toBe('0 1 1 2 3 5 8 13 21 34');
    expect(fib.matchedCount).toBe(info.machineCount);
    expect(fib.exactMatch).toBe(true);
    expect(fib.perMachineOutputs.every((o) => o === '0 1 1 2 3 5 8 13 21 34')).toBe(true);

    // aq run inline assembly on every machine
    const asmRes = await mgr.runProgram({
      program: "LDI R0, 'O'; ST R0, [0xF0]; LDI R0, 'K'; ST R0, [0xF0]; LDI R0, 10; ST R0, [0xF0]; HALT",
    });
    expect(asmRes.mode).toBe('broadcast');
    expect(asmRes.exactMatch).toBe(true);
    expect(asmRes.matchedCount).toBe(info.machineCount);
    expect(asmRes.uniqueOutput).toBe('OK');

    // aq run batch of Monitor inputs spread across machines
    const batchRes = await mgr.runProgram({
      program: 'fib',
      args: ['5', '8', '10'],
      batchMode: true,
    });
    expect(batchRes.mode).toBe('batch');
    expect(batchRes.exactMatch).toBe(true);
    expect(batchRes.matchedCount).toBe(info.machineCount);
    expect(batchRes.batchItems?.[0].output).toBe('0 1 1 2 3');
    expect(batchRes.batchItems?.[1].output).toBe('0 1 1 2 3 5 8 13');
    expect(batchRes.batchItems?.[2].output).toBe('0 1 1 2 3 5 8 13 21 34');

    // aq bench
    const bench = await mgr.runBenchmark(16);
    expect(bench.parityOk).toBe(true);
    expect(bench.junctionEvalsPerSec).toBeGreaterThan(0);

    mgr.dispose();
  }, 60_000);

  it('uses a sane phone default when sizing on narrow mobile viewports', async () => {
    const phoneMgr = new AqArrayManager();
    const info = await phoneMgr.initializeAndSize({ forceCpu: true, isPhoneOverride: true });
    expect(info.isPhone).toBe(true);
    expect(info.machineCount).toBe(32);
    expect(info.measuredJunctionEvalsPerSec).toBeGreaterThan(0);
    phoneMgr.dispose();
  }, 30_000);

  it('handles aq info, aq fib 10, aq run FILE, aq run --batch, and aq bench over the serial1 bridge', async () => {
    const mgr = new AqArrayManager();
    await mgr.initializeAndSize({ forceCpu: true, isPhoneOverride: true });

    let rxOut = '';
    const decoder = new TextDecoder();
    const bridge = new AqSerialBridge(
      {
        sendBytes: (bytes) => {
          rxOut += decoder.decode(bytes);
        },
      },
      mgr
    );

    const sendReq = async (
      id: string,
      cmd: string,
      args: string[] = [],
      file?: { name: string; content: string }
    ): Promise<{ body: string; exitCode: number }> => {
      rxOut = '';
      const lines = [`__AQ_BEGIN__ ${id}`, `CMD ${Buffer.from(cmd).toString('base64')}`];
      if (file) {
        lines.push(
          `FILE ${Buffer.from(file.name).toString('base64')} ${Buffer.from(file.content).toString('base64')}`
        );
      }
      for (const a of args) {
        lines.push(`ARG ${Buffer.from(a).toString('base64')}`);
      }
      lines.push(`__AQ_COMMIT__ ${id}`);
      const payload = lines.join('\n') + '\n';
      for (let i = 0; i < payload.length; i++) {
        bridge.onGuestByte(payload.charCodeAt(i));
      }
      const endMarker = `__AQ_END__ ${id} `;
      const deadline = Date.now() + 20_000;
      while (!rxOut.includes(endMarker) && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 10));
      }
      const idx = rxOut.indexOf(endMarker);
      expect(idx).toBeGreaterThanOrEqual(0);
      const tail = rxOut.slice(idx + endMarker.length).trim();
      const exitCode = Number.parseInt(tail.split(/\s+/)[0], 10);
      return { body: rxOut.slice(0, idx), exitCode };
    };

    const infoRes = await sendReq('1', 'info');
    expect(infoRes.exitCode).toBe(0);
    expect(infoRes.body).toContain('180,737 per machine');
    expect(infoRes.body).toContain('32 AQ-8R');

    const fibRes = await sendReq('2', 'fib', ['10']);
    expect(fibRes.exitCode).toBe(0);
    expect(fibRes.body).toContain('0 1 1 2 3 5 8 13 21 34');
    expect(fibRes.body).toContain('32/32 matched');

    const asmSrc = '; hello\nLDI R2, 0\nLDI R3, msg\nloop:\nLDROM R0\nCMPI R0, 0\nBEQ done\nST R0, [0xF0]\nADDI R3, 1\nJMP loop\ndone:\nHALT\nmsg:\n.asciz "hello aquarius\\n"\n';
    const runFileRes = await sendReq('3', 'run', ['/root/examples/hello.asm'], {
      name: '/root/examples/hello.asm',
      content: asmSrc,
    });
    expect(runFileRes.exitCode).toBe(0);
    expect(runFileRes.body).toContain('hello aquarius');
    expect(runFileRes.body).toContain('32/32 matched');

    const batchRes = await sendReq('4', 'run', ['--batch', 'fib 5', '23 + 89']);
    expect(batchRes.exitCode).toBe(0);
    expect(batchRes.body).toContain('0 1 1 2 3');
    expect(batchRes.body).toContain('112 (0x70)');
    expect(batchRes.body).toContain('32/32 machines matched');

    const benchRes = await sendReq('5', 'bench', ['16']);
    expect(benchRes.exitCode).toBe(0);
    expect(benchRes.body).toContain('throughput:');
    expect(benchRes.body).toContain('exact');

    bridge.dispose();
    mgr.dispose();
  }, 60_000);
});
