import { describe, expect, it } from 'vitest';
import { AqArrayManager } from '../src/client/array/aqArrayManager';
import { AqSerialBridge } from '../src/client/array/aqSerialBridge';
import {
  AQTRACE_CYCLE_META_WORDS,
  AQTRACE_JUNCTION_COUNT,
  AQTRACE_JUNCTION_WORDS_PER_CYCLE,
  AQTRACE_MAGIC,
  AQTRACE_SAMPLE_WORDS,
  decodeAqTraceBinary,
  gzipDecompress,
  selectSampleIndices,
  sha256Hex,
} from '../src/client/array/aqTraceRecorder';
import { UEXT, UNIFIED_AQ8R_NETLIST } from '../src/client/vendor/computer/unifiedNetlist';

async function runBridgeCommand(
  manager: AqArrayManager,
  cmd: string,
  args: string[]
): Promise<{ output: string; exitCode: number }> {
  const chunks: string[] = [];
  const decoder = new TextDecoder();
  let resolveDone: (code: number) => void = () => {};
  const donePromise = new Promise<number>((r) => {
    resolveDone = r;
  });
  const id = `test_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`;
  let rxAcc = '';

  const bridge = new AqSerialBridge(
    {
      sendBytes: (bytes) => {
        const text = decoder.decode(bytes);
        rxAcc += text;
        let nl = rxAcc.indexOf('\n');
        while (nl >= 0) {
          const line = rxAcc.slice(0, nl).replace(/\r$/, '');
          rxAcc = rxAcc.slice(nl + 1);
          const prefix = `__AQ_END__ ${id} `;
          if (line.startsWith(prefix)) {
            resolveDone(Number.parseInt(line.slice(prefix.length), 10));
          } else {
            chunks.push(line);
          }
          nl = rxAcc.indexOf('\n');
        }
      },
    },
    manager
  );

  const feedLine = (line: string) => {
    for (let i = 0; i < line.length; i++) bridge.onGuestByte(line.charCodeAt(i));
    bridge.onGuestByte(0x0a);
  };

  feedLine(`__AQ_BEGIN__ ${id}`);
  feedLine(`CMD ${Buffer.from(cmd).toString('base64')}`);
  for (const a of args) {
    feedLine(`ARG ${Buffer.from(a).toString('base64')}`);
  }
  feedLine(`__AQ_COMMIT__ ${id}`);

  const exitCode = await donePromise;
  bridge.dispose();
  return { output: chunks.join('\n'), exitCode };
}

describe('AQ-8R GPU trace recorder (AQTRACE1)', () => {
  it('selectSampleIndices returns unique evenly-spaced indices starting at machineIndex', () => {
    const idx = selectSampleIndices(13088, 0, 256);
    expect(idx.length).toBe(256);
    expect(idx[0]).toBe(0);
    expect(idx[idx.length - 1]).toBe(13087);
    expect(new Set(idx).size).toBe(256);

    const idxMid = selectSampleIndices(64, 17, 16);
    expect(idxMid.length).toBe(16);
    expect(idxMid[0]).toBe(17);
    expect(idxMid[idxMid.length - 1]).toBe(63);
    expect(new Set(idxMid).size).toBe(16);

    const clamped = selectSampleIndices(32, 0, 256);
    expect(clamped.length).toBe(32);
    expect(new Set(clamped).size).toBe(32);
  });

  it('records full aq fib 10 (819 cycles x 180,737 junctions) with zero disagreements and valid gzip/sha256', async () => {
    const mgr = new AqArrayManager();
    await mgr.initializeAndSize({ forceCpu: true, isPhoneOverride: true });

    const res = await mgr.recordFibTrace({
      fibN: 10,
      machineIndex: 0,
      sampleCount: 16,
      download: false,
    });

    expect(res.header.format).toBe(AQTRACE_MAGIC);
    expect(res.header.command).toBe('fib 10');
    expect(res.header.fibN).toBe(10);
    expect(res.header.cycles).toBe(819);
    expect(res.header.junctionCount).toBe(AQTRACE_JUNCTION_COUNT);
    expect(res.header.junctionWordsPerCycle).toBe(AQTRACE_JUNCTION_WORDS_PER_CYCLE);
    expect(res.header.sampleCount).toBe(16);
    expect(res.header.txOutput).toBe('0 1 1 2 3 5 8 13 21 34');

    expect(res.header.exactness.allMachinesMatched).toBe(true);
    expect(res.header.exactness.matchedCount).toBe(res.header.machineCount);
    expect(res.header.exactness.tracedMachineCycleDisagreements).toBe(0);
    expect(res.header.exactness.theoremA10Mismatches).toBe(0);

    // Verify compressed SHA-256 and gzip round-trip
    expect(await sha256Hex(res.compressedData)).toBe(res.sha256);
    expect(res.compressedBytes).toBe(res.compressedData.byteLength);
    expect(res.compressedBytes).toBeLessThan(res.uncompressedBytes / 5);

    const raw = await gzipDecompress(res.compressedData);
    expect(raw.byteLength).toBe(res.uncompressedBytes);
    expect(await sha256Hex(raw)).toBe(res.uncompressedSha256);

    const decoded = decodeAqTraceBinary(raw);
    expect(decoded.header.cycles).toBe(819);
    expect(decoded.junctionWords.length).toBe(819 * AQTRACE_JUNCTION_WORDS_PER_CYCLE);
    expect(decoded.cycleMeta.length).toBe(819 * AQTRACE_CYCLE_META_WORDS);
    expect(decoded.sampleIndices.length).toBe(16);
    expect(decoded.sampleIndices[0]).toBe(0);
    expect(decoded.sampleIndices[15]).toBe(res.header.machineCount - 1);
    expect(decoded.sampleStates.length).toBe(819 * 16 * AQTRACE_SAMPLE_WORDS);

    // Reconstruct exact TX stream from cycleMeta.txByteThisCycle
    let txFromMeta = '';
    for (let c = 0; c < 819; c++) {
      const b = decoded.cycleMeta[c * AQTRACE_CYCLE_META_WORDS + 13];
      if (b !== 0xffffffff) {
        txFromMeta += String.fromCharCode(b & 0xff);
      }
    }
    expect(txFromMeta).toBe('aquarius aq-8r\n> fib 10\n0 1 1 2 3 5 8 13 21 34\n> ');

    // Verify Fibonacci register progression (FIB_A = RAM[0x48]) across all sampled machines
    const observedFibA: number[] = [];
    for (let c = 0; c < 819; c++) {
      const s0Word1 = decoded.sampleStates[(c * 16 + 0) * AQTRACE_SAMPLE_WORDS + 1];
      const fibA = s0Word1 & 0xff;
      const fibN = (s0Word1 >>> 16) & 0xff;
      if (fibN > 0 && (observedFibA.length === 0 || observedFibA[observedFibA.length - 1] !== fibA)) {
        observedFibA.push(fibA);
      }
      // Every sampled machine runs the same fib 10 program and must match machine 0
      const lastWord1 = decoded.sampleStates[(c * 16 + 15) * AQTRACE_SAMPLE_WORDS + 1];
      expect(lastWord1).toBe(s0Word1);
    }
    expect(observedFibA).toEqual([0, 1, 2, 3, 5, 8, 13, 21, 34]);

    // Exhaustively check all 180,737 unpacked junctions on representative cycles against Theorem A10
    const theta = UNIFIED_AQ8R_NETLIST.theta;
    for (const cyc of [0, 120, 450, 818]) {
      const baseW = cyc * AQTRACE_JUNCTION_WORDS_PER_CYCLE;
      for (let j = 0; j < AQTRACE_JUNCTION_COUNT; j++) {
        const w = decoded.junctionWords[baseW + (j >>> 3)];
        const nib = (w >>> ((j & 7) * 4)) & 0xf;
        expect(nib & 8).toBe(0);
        const a = nib & 1;
        const b = (nib >>> 1) & 1;
        const y = (nib >>> 2) & 1;
        const expY = (a + b) / 3.0 < theta[UEXT.COUNT + j] ? 1 : 0;
        expect(y).toBe(expY);
      }
    }

    mgr.dispose();
  }, 60_000);

  it('handles aq trace fib 10 and invalid args over the /dev/ttyS1 serial bridge', async () => {
    const mgr = new AqArrayManager();
    await mgr.initializeAndSize({ forceCpu: true, isPhoneOverride: true });

    const ok = await runBridgeCommand(mgr, 'trace', [
      'fib',
      '10',
      '--machine',
      '0',
      '--sample',
      '8',
      '--no-download',
    ]);
    expect(ok.exitCode).toBe(0);
    expect(ok.output).toContain('0 1 1 2 3 5 8 13 21 34');
    expect(ok.output).toContain('AQTRACE1');
    expect(ok.output).toContain('0 cycle disagreements');
    expect(ok.output).toContain('0 A10 mismatches');
    expect(ok.output).toMatch(/sha256:\s+[0-9a-f]{64}/);

    const badSub = await runBridgeCommand(mgr, 'trace', ['bogus']);
    expect(badSub.exitCode).toBe(2);

    const badN = await runBridgeCommand(mgr, 'trace', ['fib', '99']);
    expect(badN.exitCode).toBe(2);

    const badSample = await runBridgeCommand(mgr, 'trace', ['fib', '10', '--sample', '0']);
    expect(badSample.exitCode).toBe(2);

    mgr.dispose();
  }, 60_000);
});
