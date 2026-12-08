import { describe, expect, it } from 'vitest';
import computerMd from '../copy/computer.md';
import { parseStructuredCopy } from '../src/shared/copyParser';
import {
  AqArrayManager,
  renderArrayStatusText,
} from '../src/client/array/aqArrayManager';
import { AqSerialBridge } from '../src/client/array/aqSerialBridge';
import {
  COMPILED_FIB_LUT3_OPS,
  COMPILED_FIB_PHASE1_OPS,
  COMPILED_FIB_PHASE2_OPS,
  FIB_BITSLICE_WIDTH,
  FIB_NETLIST,
  buildGatedNativeBenchResult,
  formatNativeBenchReport,
  gateNativeBenchKernel,
  runFibNativeBenchCpu,
  verifyFibLut3Exhaustive,
  type NativeBenchKernelRawOutput,
} from '../src/client/array/fibNativeBench';

const COMPUTER_COPY = parseStructuredCopy(computerMd);

describe('aq bench --native (200-junction Fibonacci vs bit-sliced & scalar native)', () => {
  it('compiles the vendored 200-junction Fibonacci netlist and proves all 65,536 (A, B) states bit-exact', () => {
    expect(FIB_NETLIST.junctionCount).toBe(200);
    expect(FIB_NETLIST.totalSignals).toBe(204);
    expect(COMPILED_FIB_PHASE1_OPS.length).toBeGreaterThan(100);
    expect(COMPILED_FIB_PHASE2_OPS.length).toBeGreaterThan(100);
    expect(COMPILED_FIB_LUT3_OPS.length).toBe(16);

    const proof = verifyFibLut3Exhaustive();
    expect(proof.statesChecked).toBe(65536);
    expect(proof.mismatches).toBe(0);
  });

  it('runs all three kernels for the same (M, T), verifies every machine against F(k) mod 256, and reports rates and ratios', () => {
    const res = runFibNativeBenchCpu({ machineCount: 512, ticks: 500, isPhone: false });
    expect(res.backend).toBe('cpu');
    expect(res.bitSliceWidth).toBe(FIB_BITSLICE_WIDTH);
    expect(res.machineCount).toBe(512);
    expect(res.ticks).toBe(500);
    expect(res.allVerified).toBe(true);

    expect(res.junction.verified).toBe(true);
    expect(res.junction.mismatches).toBe(0);
    expect(res.junction.a10Mismatches).toBe(0);
    expect(res.junction.machinesVerified).toBe(512);
    expect(res.junction.machineTicksPerSec).toBeGreaterThan(0);

    expect(res.nativeBitSliced.verified).toBe(true);
    expect(res.nativeBitSliced.mismatches).toBe(0);
    expect(res.nativeBitSliced.machinesVerified).toBe(512);
    expect(res.nativeBitSliced.machineTicksPerSec).toBeGreaterThan(0);

    expect(res.nativeScalar.verified).toBe(true);
    expect(res.nativeScalar.mismatches).toBe(0);
    expect(res.nativeScalar.machinesVerified).toBe(512);
    expect(res.nativeScalar.machineTicksPerSec).toBeGreaterThan(0);

    expect(res.ratioVsBitSlicedNative).toBeGreaterThan(0);
    expect(res.ratioVsScalarNative).toBeGreaterThan(0);

    const report = formatNativeBenchReport(res);
    expect(report).toContain('200-junction Aquarius Fibonacci machine');
    expect(report).toContain('machine-ticks/s');
    expect(report).toContain('ratio vs bit-sliced native:');
    expect(report).toContain('ratio vs scalar native:');
    expect(report).toContain('(measured on this device)');
    expect(report).toContain('verification:                PASS');
  });

  it('withholds rate and both ratios when any single machine in the junction kernel mismatches F(k) mod 256', () => {
    const res = runFibNativeBenchCpu({
      machineCount: 256,
      ticks: 401,
      faultInjector: (raw) => {
        if (raw.id !== 'junction') return raw;
        const badA = new Uint8Array(raw.outA);
        badA[137] ^= 1; // flip 1 bit on machine 137
        return { ...raw, outA: badA };
      },
    });

    expect(res.junction.verified).toBe(false);
    expect(res.junction.mismatches).toBe(1);
    expect(res.junction.machineTicksPerSec).toBeNull();
    expect(res.allVerified).toBe(false);
    expect(res.ratioVsBitSlicedNative).toBeNull();
    expect(res.ratioVsScalarNative).toBeNull();

    const report = formatNativeBenchReport(res);
    const junctionLine = report.split('\n').find((l) => l.startsWith('junction:')) ?? '';
    expect(junctionLine).toContain('FAIL');
    expect(junctionLine).toContain('rate withheld');
    expect(junctionLine).not.toContain('machine-ticks/s');
    expect(report).toContain('ratios:                      withheld');
    expect(report).not.toContain('ratio vs bit-sliced native:');
    expect(report).not.toContain('ratio vs scalar native:');
  });

  it('withholds rate and both ratios when bit-sliced native or scalar native mismatches F(k) mod 256', () => {
    for (const target of ['native_bitsliced', 'native_scalar'] as const) {
      const res = runFibNativeBenchCpu({
        machineCount: 256,
        ticks: 403,
        faultInjector: (raw) => {
          if (raw.id !== target) return raw;
          const badB = new Uint8Array(raw.outB);
          badB[255] = (badB[255] + 1) & 0xff;
          return { ...raw, outB: badB };
        },
      });

      expect(res.allVerified).toBe(false);
      expect(res.ratioVsBitSlicedNative).toBeNull();
      expect(res.ratioVsScalarNative).toBeNull();
      const failed = target === 'native_bitsliced' ? res.nativeBitSliced : res.nativeScalar;
      expect(failed.verified).toBe(false);
      expect(failed.mismatches).toBe(1);
      expect(failed.machineTicksPerSec).toBeNull();

      const report = formatNativeBenchReport(res);
      expect(report).toContain('ratios:                      withheld');
      expect(report).not.toContain('ratio vs bit-sliced native:');
      expect(report).not.toContain('ratio vs scalar native:');
    }
  });

  it('withholds junction rate and both ratios when Theorem A10 junction audit reports mismatches even if A/B match', () => {
    const res = runFibNativeBenchCpu({
      machineCount: 256,
      ticks: 405,
      faultInjector: (raw) => (raw.id === 'junction' ? { ...raw, a10Mismatches: 2 } : raw),
    });

    expect(res.junction.verified).toBe(false);
    expect(res.junction.a10Mismatches).toBe(2);
    expect(res.junction.machineTicksPerSec).toBeNull();
    expect(res.allVerified).toBe(false);
    expect(res.ratioVsBitSlicedNative).toBeNull();
    expect(res.ratioVsScalarNative).toBeNull();
  });

  it('never reports a ratio when workload dimensions differ across kernels or timing is invalid', () => {
    const pass = runFibNativeBenchCpu({ machineCount: 128, ticks: 200 });
    expect(pass.allVerified).toBe(true);

    const badTiming = gateNativeBenchKernel({
      id: 'native_scalar',
      label: 'scalar',
      widthLanes: 1,
      machineCount: 128,
      ticks: 200,
      elapsedMs: 0,
      outA: new Uint8Array(128),
      outB: new Uint8Array(128),
    });
    expect(badTiming.verified).toBe(false);
    expect(badTiming.machineTicksPerSec).toBeNull();

    // Mismatched tick counts between junction (200) and scalar (199)
    const mkRaw = (id: NativeBenchKernelRawOutput['id'], ticks: number): NativeBenchKernelRawOutput => {
      const ok = runFibNativeBenchCpu({ machineCount: 128, ticks });
      const rawOutA = new Uint8Array(128);
      const rawOutB = new Uint8Array(128);
      // Extract exact expected F(m + ticks)
      let a = 0;
      let b = 1;
      const fib: number[] = [0];
      for (let i = 1; i < 384; i++) {
        fib.push(b);
        const nxt = (a + b) & 0xff;
        a = b;
        b = nxt;
      }
      for (let m = 0; m < 128; m++) {
        rawOutA[m] = fib[(m + ticks) % 384];
        rawOutB[m] = fib[(m + ticks + 1) % 384];
      }
      return {
        id,
        label: id,
        widthLanes: id === 'native_scalar' ? 1 : 128,
        machineCount: 128,
        ticks,
        elapsedMs: ok.junction.elapsedMs,
        outA: rawOutA,
        outB: rawOutB,
        ...(id === 'junction' ? { a10Mismatches: 0 } : {}),
      };
    };

    const mismatchedWorkload = buildGatedNativeBenchResult({
      backend: 'cpu',
      adapterName: 'CPU',
      isPhone: false,
      bitSliceWidth: 128,
      junctionRaw: mkRaw('junction', 200),
      nativeBitSlicedRaw: mkRaw('native_bitsliced', 200),
      nativeScalarRaw: mkRaw('native_scalar', 199),
    });
    expect(mismatchedWorkload.allVerified).toBe(false);
    expect(mismatchedWorkload.ratioVsBitSlicedNative).toBeNull();
    expect(mismatchedWorkload.ratioVsScalarNative).toBeNull();
  });

  it('shows the measured ratio in the array status bar ONLY after a verified run and clears it on any failed run', async () => {
    const mgr = new AqArrayManager();
    const initialInfo = await mgr.initializeAndSize({ forceCpu: true, isPhoneOverride: false });

    // Before aq bench --native has run: NO ratio and NO "measured on this device"
    expect(initialInfo.nativeBench).toBeNull();
    const beforeText = renderArrayStatusText(initialInfo, COMPUTER_COPY.fields);
    expect(beforeText).not.toContain('measured on this device');
    expect(beforeText).not.toContain('bit-sliced native');
    expect(beforeText).not.toContain('scalar native');

    // Verified run populates status bar with scribed copy labelled "measured on this device"
    const goodRes = await mgr.runNativeBenchmark({ machineCount: 256, ticks: 401 });
    expect(goodRes.allVerified).toBe(true);
    const afterGoodInfo = mgr.getInfo();
    expect(afterGoodInfo.nativeBench?.allVerified).toBe(true);
    const afterGoodText = renderArrayStatusText(afterGoodInfo, COMPUTER_COPY.fields);
    expect(afterGoodText).toContain('200-junction Fibonacci:');
    expect(afterGoodText).toContain('bit-sliced native');
    expect(afterGoodText).toContain('scalar native');
    expect(afterGoodText).toContain('(measured on this device)');

    // Subsequent mismatched run clears nativeBench so status bar never shows a failed or stale ratio
    const badRes = await mgr.runNativeBenchmark({
      machineCount: 256,
      ticks: 401,
      faultInjector: (raw) => {
        if (raw.id !== 'junction') return raw;
        const badA = new Uint8Array(raw.outA);
        badA[0] ^= 0xff;
        return { ...raw, outA: badA };
      },
    });
    expect(badRes.allVerified).toBe(false);
    expect(badRes.ratioVsBitSlicedNative).toBeNull();
    expect(badRes.ratioVsScalarNative).toBeNull();
    const afterBadInfo = mgr.getInfo();
    expect(afterBadInfo.nativeBench).toBeNull();
    const afterBadText = renderArrayStatusText(afterBadInfo, COMPUTER_COPY.fields);
    expect(afterBadText).not.toContain('measured on this device');
    expect(afterBadText).not.toContain('bit-sliced native');

    mgr.dispose();
  }, 30_000);

  it('dispatches aq bench --native over the serial1 bridge and returns exit code 0 on verified run', async () => {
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

    const id = 'native1';
    const lines = [
      `__AQ_BEGIN__ ${id}`,
      `CMD ${Buffer.from('bench').toString('base64')}`,
      `ARG ${Buffer.from('--native').toString('base64')}`,
      `ARG ${Buffer.from('401').toString('base64')}`,
      `__AQ_COMMIT__ ${id}`,
    ];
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
    const exitCode = Number.parseInt(rxOut.slice(idx + endMarker.length).trim().split(/\s+/)[0], 10);
    const body = rxOut.slice(0, idx);

    expect(exitCode).toBe(0);
    expect(body).toContain('200-junction Aquarius Fibonacci machine');
    expect(body).toContain('junction:');
    expect(body).toContain('native bitslice:');
    expect(body).toContain('native scalar:');
    expect(body).toContain('ratio vs bit-sliced native:');
    expect(body).toContain('ratio vs scalar native:');
    expect(body).toContain('(measured on this device)');
    expect(body).toContain('1.1x the speed and energy efficiency of matched-width native code, Tesla T4, measured');
    expect(/^[\x00-\x7f]*$/.test(body)).toBe(true);
    expect(body).toContain('PASS');
    expect(mgr.getInfo().nativeBench?.allVerified).toBe(true);

    bridge.dispose();
    mgr.dispose();
  }, 30_000);
});
