import { describe, expect, it } from 'vitest';
import {
  ARRAY_WATCHDOG_CONSECUTIVE_FRAMES,
  ARRAY_WATCHDOG_FRAME_MS,
  ArrayWatchdog,
  classifyComputerProfile,
  computeAdapterMachineLimit,
  computeHeadroomPct,
  isAqCancelledError,
} from '../src/client/array/deviceLimits';
import {
  AqArrayManager,
  formatElasticSummaryLineAscii,
  renderArrayStatusText,
} from '../src/client/array/aqArrayManager';
import { AqSerialBridge } from '../src/client/array/aqSerialBridge';
import {
  wrapWebGpuContext,
  type WgAdapter,
  type WgDevice,
  type WgDeviceLostInfo,
} from '../src/client/array/webgpuBitSlicedArray';
import { runFibNativeBenchCpuAsync } from '../src/client/array/fibNativeBench';
import appSrc from '../src/client/App.tsx?raw';
import linuxTermSrc from '../src/client/components/LinuxTerminal.tsx?raw';
import aq8rTermSrc from '../src/client/components/Aq8rTerminal.tsx?raw';
import deviceLimitsSrc from '../src/client/array/deviceLimits.ts?raw';

describe('Job 64 — Demand-driven elastic sizing, headroom, watchdog, device.lost, Ctrl-C & post-shell init', () => {
  it('removes static DEFAULT_CAPS ceilings and derives hardware limits purely from adapter limits and memory pressure', () => {
    expect(deviceLimitsSrc).not.toContain('DEFAULT_CAPS');

    const desktop = classifyComputerProfile({
      isPhone: false,
      deviceMemoryGb: 16,
      hardwareConcurrency: 10,
      maxStorageBufferBindingSize: 512 * 1024 * 1024,
      maxBufferSize: 512 * 1024 * 1024,
      maxComputeWorkgroupsPerDimension: 65535,
      isFallbackAdapter: false,
      reducedMotion: false,
      batterySaver: false,
      saveData: false,
    });
    expect(desktop.lowEnd).toBe(false);
    expect(desktop.minMachineCount).toBe(32);
    expect(desktop.gpuDispatchBudgetMs).toBe(8);
    expect(desktop.cpuSliceBudgetMs).toBe(12);

    const lowMemDesktop = classifyComputerProfile({
      isPhone: false,
      deviceMemoryGb: 2,
      hardwareConcurrency: 2,
      maxStorageBufferBindingSize: 128 * 1024 * 1024,
      maxBufferSize: 256 * 1024 * 1024,
      maxComputeWorkgroupsPerDimension: 65535,
      isFallbackAdapter: false,
      reducedMotion: false,
      batterySaver: false,
      saveData: false,
    });
    expect(lowMemDesktop.lowEnd).toBe(true);
    expect(lowMemDesktop.cpuSliceBudgetMs).toBe(8);
    expect(lowMemDesktop.memoryPressureFraction).toBeLessThan(desktop.memoryPressureFraction);

    const phone = classifyComputerProfile({
      isPhone: true,
      deviceMemoryGb: 6,
      hardwareConcurrency: 6,
      maxStorageBufferBindingSize: 128 * 1024 * 1024,
      maxBufferSize: 256 * 1024 * 1024,
      maxComputeWorkgroupsPerDimension: 65535,
      isFallbackAdapter: false,
      reducedMotion: false,
      batterySaver: false,
      saveData: false,
    });
    expect(phone.isPhone).toBe(true);
    expect(phone.growthFrameBudgetMs).toBe(28);

    // Physical limit scales with real adapter limits rather than a hardcoded 2,048 / 128 ceiling
    const bigLimit = computeAdapterMachineLimit({
      maxStorageBufferBindingSize: 512 * 1024 * 1024,
      maxBufferSize: 512 * 1024 * 1024,
      maxComputeWorkgroupsPerDimension: 65535,
      bytesPerMachine: 1728,
      distinctRomBytesPerGroup: 131072,
      traceBytesPerMachine: 6336,
      memoryPressureFraction: desktop.memoryPressureFraction,
      deviceMemoryGb: 16,
    });
    const phoneLimit = computeAdapterMachineLimit({
      maxStorageBufferBindingSize: 128 * 1024 * 1024,
      maxBufferSize: 256 * 1024 * 1024,
      maxComputeWorkgroupsPerDimension: 65535,
      bytesPerMachine: 1728,
      distinctRomBytesPerGroup: 131072,
      traceBytesPerMachine: 6336,
      memoryPressureFraction: phone.memoryPressureFraction,
      deviceMemoryGb: 6,
    });
    expect(bigLimit).toBeGreaterThan(2048);
    expect(phoneLimit).toBeGreaterThan(128);
    expect(bigLimit % 32).toBe(0);
    expect(phoneLimit % 32).toBe(0);

    expect(computeHeadroomPct(2, 8)).toBe(75);
    expect(computeHeadroomPct(8, 8)).toBe(0);
    expect(computeHeadroomPct(12, 8)).toBe(0);
  });

  it('starts idle, allocates light (32), expands on heavy demand, shrinks back on light demand, and reports one-line ASCII aq info', async () => {
    const mgr = new AqArrayManager();
    expect(mgr.getInfo().state).toBe('idle');
    expect(mgr.getBackend()).toBeNull();

    // Light initialization allocates 32 machines (no upfront heavy ramp)
    const initInfo = await mgr.initializeAndSize({ forceCpu: true, isPhoneOverride: false });
    expect(initInfo.state).toBe('ready');
    expect(initInfo.sizingMode).toBe('auto');
    expect(initInfo.isMaxSized).toBe(false);
    expect(initInfo.machineCount).toBe(32);

    const summaryLine = formatElasticSummaryLineAscii(initInfo);
    expect(summaryLine).toContain('sized to demand: 32 machines, headroom');
    expect(/^[\x00-\x7f]*$/.test(summaryLine)).toBe(true);

    // Light aq fib runs on 32 machines with exact parity
    const lightFib = await mgr.runFib(10);
    expect(lightFib.exactMatch).toBe(true);
    expect(lightFib.machineCount).toBe(32);
    expect(lightFib.output).toBe('0 1 1 2 3 5 8 13 21 34');

    // Heavy demand via serial1 bridge: aq bench / aq size --max / aq size --auto / aq info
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

    const runCmd = async (id: string, cmd: string, args: string[] = []) => {
      rxOut = '';
      const lines = [
        `__AQ_BEGIN__ ${id}`,
        `CMD ${Buffer.from(cmd).toString('base64')}`,
        ...args.map((a) => `ARG ${Buffer.from(a).toString('base64')}`),
        `__AQ_COMMIT__ ${id}`,
      ];
      const payload = lines.join('\n') + '\n';
      for (let i = 0; i < payload.length; i++) bridge.onGuestByte(payload.charCodeAt(i));
      const marker = `__AQ_END__ ${id} `;
      const deadline = Date.now() + 30_000;
      while (!rxOut.includes(marker) && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 10));
      }
      const idx = rxOut.indexOf(marker);
      expect(idx).toBeGreaterThanOrEqual(0);
      return {
        body: rxOut.slice(0, idx),
        exitCode: Number.parseInt(rxOut.slice(idx + marker.length).trim().split(/\s+/)[0], 10),
      };
    };

    const infoRes = await runCmd('i1', 'info');
    expect(infoRes.exitCode).toBe(0);
    expect(infoRes.body).toContain('sized to demand: 32 machines, headroom');
    expect(/^[\x00-\x7f]*$/.test(infoRes.body)).toBe(true);

    // Heavy batch with 96 queued inputs expands smoothly if headroom allows and verifies every item
    const batchInputs = Array.from({ length: 96 }, (_, i) => (i % 2 === 0 ? '23 + 89' : 'fib 6'));
    const batchRes = await mgr.runProgram({
      program: batchInputs[0],
      args: batchInputs.slice(1),
      batchMode: true,
    });
    expect(batchRes.exactMatch).toBe(true);
    expect(batchRes.matchedCount).toBeGreaterThanOrEqual(96);

    // Subsequent light aq fib shrinks back down to 32 machines automatically
    const afterBatchFib = await mgr.runFib(8);
    expect(afterBatchFib.exactMatch).toBe(true);
    expect(afterBatchFib.machineCount).toBe(32);
    expect(afterBatchFib.output).toBe('0 1 1 2 3 5 8 13');

    // Manual override: aq size --max expands and holds until aq size --auto
    const maxRes = await runCmd('m1', 'size', ['--max']);
    expect(maxRes.exitCode).toBe(0);
    expect(maxRes.body).toContain('manual --max override');
    expect(/^[\x00-\x7f]*$/.test(maxRes.body)).toBe(true);
    expect(mgr.getInfo().isMaxSized).toBe(true);
    expect(mgr.getInfo().sizingMode).toBe('max');

    const backToAuto = await runCmd('m2', 'size', ['--auto']);
    expect(backToAuto.exitCode).toBe(0);
    expect(backToAuto.body).toContain('sized to demand: 32 machines');
    expect(/^[\x00-\x7f]*$/.test(backToAuto.body)).toBe(true);
    expect(mgr.getInfo().isMaxSized).toBe(false);
    expect(mgr.getInfo().sizingMode).toBe('auto');
    expect(mgr.getInfo().machineCount).toBe(32);

    bridge.dispose();
    mgr.dispose();
  }, 60_000);

  it('watchdog steps down machine count after 3 consecutive >100 ms frames, then pauses and resumes cleanly', async () => {
    const wd = new ArrayWatchdog();

    expect(wd.recordFrameMs(ARRAY_WATCHDOG_FRAME_MS + 20, 128)).toEqual({ kind: 'ok' });
    expect(wd.recordFrameMs(ARRAY_WATCHDOG_FRAME_MS + 30, 128)).toEqual({ kind: 'ok' });
    expect(wd.recordFrameMs(12, 128)).toEqual({ kind: 'ok' });
    expect(wd.slowFrameStreak).toBe(0);

    let act = wd.recordFrameMs(120, 128);
    expect(act.kind).toBe('ok');
    act = wd.recordFrameMs(130, 128);
    expect(act.kind).toBe('ok');
    act = wd.recordFrameMs(140, 128);
    expect(act).toEqual({ kind: 'step-down', nextMachineCount: 64 });

    for (let i = 0; i < ARRAY_WATCHDOG_CONSECUTIVE_FRAMES - 1; i++) {
      expect(wd.recordFrameMs(150, 32).kind).toBe('ok');
    }
    expect(wd.recordFrameMs(150, 32)).toEqual({ kind: 'pause', reason: 'slow-frames' });

    const mgr = new AqArrayManager();
    await mgr.initializeAndSize({ forceCpu: true, isPhoneOverride: true });
    mgr.pauseByWatchdog('slow-frames');
    expect(mgr.getInfo().paused).toBe(true);
    expect(mgr.getInfo().state).toBe('paused');
    expect(renderArrayStatusText(mgr.getInfo())).toBe('paused to keep this device responsive');

    await mgr.resumeFromWatchdog();
    expect(mgr.getInfo().paused).toBe(false);
    expect(mgr.getInfo().state).toBe('ready');
    const fib = await mgr.runFib(10);
    expect(fib.exactMatch).toBe(true);
    mgr.dispose();
  }, 30_000);

  it('handles WebGPU device.lost cleanly with zero hang and recovers on Resume', async () => {
    let resolveLost!: (info: WgDeviceLostInfo) => void;
    const lostPromise = new Promise<WgDeviceLostInfo>((r) => {
      resolveLost = r;
    });

    const mockDevice: WgDevice = {
      limits: {
        maxStorageBufferBindingSize: 128 * 1024 * 1024,
        maxComputeWorkgroupsPerDimension: 65535,
      },
      lost: lostPromise,
      queue: {
        writeBuffer: () => {},
        submit: () => {},
        onSubmittedWorkDone: () => new Promise<void>(() => {}),
      },
      createBuffer: ({ size }) => ({
        size,
        mapAsync: () => new Promise<void>(() => {}),
        getMappedRange: () => new ArrayBuffer(size),
        unmap: () => {},
        destroy: () => {},
      }),
      createShaderModule: () => ({}),
      createBindGroupLayout: () => ({}),
      createPipelineLayout: () => ({}),
      createComputePipeline: () => ({}),
      createBindGroup: () => ({}),
      createCommandEncoder: () => ({
        beginComputePass: () => ({
          setBindGroup: () => {},
          setPipeline: () => {},
          dispatchWorkgroups: () => {},
          end: () => {},
        }),
        copyBufferToBuffer: () => {},
        finish: () => ({}),
      }),
    };
    const mockAdapter: WgAdapter = {
      limits: mockDevice.limits,
      requestDevice: async () => mockDevice,
    };

    const ctx = wrapWebGpuContext(mockAdapter, mockDevice, {
      available: true,
      isFallbackAdapter: false,
      adapterName: 'Mock GPU',
      vendor: 'mock',
      architecture: 'mock',
      maxStorageBufferBindingSize: 128 * 1024 * 1024,
      maxBufferSize: 256 * 1024 * 1024,
      maxComputeWorkgroupsPerDimension: 65535,
      maxComputeWorkgroupStorageSize: 16384,
      maxStorageBuffersPerShaderStage: 8,
    });

    const mgr = new AqArrayManager();
    const initPromise = mgr.initializeAndSize({
      forceCpu: false,
      isPhoneOverride: false,
      gpuCtxOverride: ctx,
    });

    setTimeout(() => resolveLost({ reason: 'unknown', message: 'simulated GPU reset' }), 20);
    const info = await initPromise;
    expect(ctx.isLost()).toBe(true);
    expect(info.backend).toBe('cpu');
    expect(info.machineCount).toBe(32);

    mgr.pauseByWatchdog('device-lost');
    expect(mgr.getInfo().paused).toBe(true);
    expect(mgr.getInfo().pauseReason).toBe('device-lost');
    await mgr.resumeFromWatchdog();
    expect(mgr.getInfo().paused).toBe(false);
    const fib = await mgr.runFib(8);
    expect(fib.exactMatch).toBe(true);
    expect(fib.output).toBe('0 1 1 2 3 5 8 13');
    mgr.dispose();
  }, 30_000);

  it('supports Ctrl-C cancellation on long aq bench, aq fib, and aq bench --native runs', async () => {
    const mgr = new AqArrayManager();
    await mgr.initializeAndSize({ forceCpu: true, isPhoneOverride: true });

    const ac1 = new AbortController();
    const pNative = runFibNativeBenchCpuAsync({
      machineCount: 2048,
      ticks: 50_000,
      signal: ac1.signal,
    });
    setTimeout(() => ac1.abort(), 15);
    await expect(pNative).rejects.toSatisfy((err: unknown) => isAqCancelledError(err));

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
    const id = 'cancel1';
    const payload =
      [
        `__AQ_BEGIN__ ${id}`,
        `CMD ${Buffer.from('bench').toString('base64')}`,
        `ARG ${Buffer.from('500').toString('base64')}`,
        `__AQ_COMMIT__ ${id}`,
      ].join('\n') + '\n';
    for (let i = 0; i < payload.length; i++) bridge.onGuestByte(payload.charCodeAt(i));

    await new Promise((r) => setTimeout(r, 20));
    const didCancel = bridge.cancelActive({ silent: true });
    expect(didCancel).toBe(true);

    await new Promise((r) => setTimeout(r, 40));
    rxOut = '';
    const id2 = 'after1';
    const payload2 =
      [
        `__AQ_BEGIN__ ${id2}`,
        `CMD ${Buffer.from('fib').toString('base64')}`,
        `ARG ${Buffer.from('6').toString('base64')}`,
        `__AQ_COMMIT__ ${id2}`,
      ].join('\n') + '\n';
    for (let i = 0; i < payload2.length; i++) bridge.onGuestByte(payload2.charCodeAt(i));
    const marker2 = `__AQ_END__ ${id2} `;
    const deadline = Date.now() + 20_000;
    while (!rxOut.includes(marker2) && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 10));
    }
    expect(rxOut).toContain('0 1 1 2 3 5');
    expect(rxOut).toContain(`${marker2}0`);

    bridge.dispose();
    mgr.dispose();
  }, 30_000);

  it('initializes Layer-0 particle substrate first, preserves BIOS/RV32 boot cancellation, and pauses hidden views', () => {
    // Replaces obsolete pre-RV32 v86 x86 checks with stronger Substrate-First RV32IMA invariants
    expect(linuxTermSrc).not.toContain('v86');
    expect(appSrc).toContain('unifiedComputerBridge\n      .initSubstrate(');
    expect(linuxTermSrc).toContain('bootFromBiosPlan');
    expect(linuxTermSrc).toContain('onShellReadyRef.current?.()');
    expect(appSrc).not.toContain(
      'const unsub = aqArrayManager.subscribe(setArrayInfo);\n    void aqArrayManager.initializeAndSize();'
    );
    expect(linuxTermSrc).toContain("data.includes('\\x03')");
    expect(linuxTermSrc).toContain('unifiedComputerBridge.cancelActive()');
    expect(appSrc).toContain('IntersectionObserver');
    expect(appSrc).toContain('visibilitychange');
    expect(aq8rTermSrc).toContain('aq8rBridge.setPaused(hidden)');
  });

  it('does not deadlock when runFib runs before initializeAndSize, and sizeToAuto returns cleanly from --max', async () => {
    const mgr = new AqArrayManager();
    const fib = await mgr.runFib(8);
    expect(fib.exactMatch).toBe(true);
    expect(fib.output).toBe('0 1 1 2 3 5 8 13');
    expect(mgr.getInfo().state).toBe('ready');
    expect(mgr.getInfo().isMaxSized).toBe(false);
    expect(mgr.getInfo().machineCount).toBe(32);

    const maxInfo = await mgr.sizeToMax();
    expect(maxInfo.isMaxSized).toBe(true);
    expect(maxInfo.sizingMode).toBe('max');

    const autoInfo = await mgr.sizeToAuto();
    expect(autoInfo.isMaxSized).toBe(false);
    expect(autoInfo.sizingMode).toBe('auto');
    expect(autoInfo.machineCount).toBe(32);

    const liveInfo = await mgr.initializeAndSize();
    expect(liveInfo.isMaxSized).toBe(false);
    expect(liveInfo.machineCount).toBe(32);
    mgr.dispose();
  }, 45_000);
});
