import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ENCODED_CRT_STATE_DEPTH,
  PASS_H_PAGE_COORD_BYTES,
  PASS_H_PAGE_TOTAL_BYTES,
  PASS_H_PARTICLES_PER_4K_PAGE,
  THEOREM_A13_16MIB_RAM_LOGICAL_JUNCTIONS,
  THEOREM_A17_INDEPENDENT_CHANNELS,
  SUBSTRATE_MIB,
  SubstrateBudgetError,
  classifySubstrateBackendTier,
  computeTheoremA13EvalsPerWordRead,
  computeTheoremA13RamJunctions,
} from '../src/client/runtime/engine/substrateCapacityContract';
import {
  AQUARIUS_BIOS_SPLASH_WINDOW_MS,
  AQUARIUS_GLYPH_SVG_PATH,
  AquariusBiosBootloader,
  validateFdtDtb,
  validateSideloadImage,
} from '../src/client/runtime/engine/biosBootloader';
import { ParticleSubstrateManager } from '../src/client/runtime/particleSubstrateManager';
import { UnifiedComputerBridge } from '../src/client/runtime/unifiedComputerBridge';

const FIXTURES_DIR = join(process.cwd(), 'public', 'runtime', 'fixtures');

function createLocalFixtureLoader(rootDir: string) {
  return {
    async loadBytes(relativePath: string): Promise<Uint8Array> {
      return new Uint8Array(readFileSync(join(rootDir, relativePath)));
    },
    async loadJson<T = unknown>(relativePath: string): Promise<T> {
      return JSON.parse(readFileSync(join(rootDir, relativePath), 'utf8')) as T;
    },
  };
}

describe('Substrate-First Layer-0 Capacity, Aquarius BIOS & AQV2 10^15 CRT', () => {
  it('enforces exact Theorem A13 counts, non-compressed Pass H full-state backing, and backend honesty', () => {
    expect(computeTheoremA13RamJunctions(16 * SUBSTRATE_MIB)).toBe(
      THEOREM_A13_16MIB_RAM_LOGICAL_JUNCTIONS
    );
    expect(computeTheoremA13EvalsPerWordRead(16 * SUBSTRATE_MIB)).toBe(2880n);
    expect(PASS_H_PARTICLES_PER_4K_PAGE).toBe(586);
    expect(PASS_H_PAGE_COORD_BYTES).toBeGreaterThan(4096);
    expect(PASS_H_PAGE_TOTAL_BYTES).toBeGreaterThan(4096);
    expect(ENCODED_CRT_STATE_DEPTH).toBe(1_000_000_000_000_000n);
    expect(THEOREM_A17_INDEPENDENT_CHANNELS).toBe(12);
    expect(
      classifySubstrateBackendTier({
        hasWebGpuDevice: true,
        adapterDescription: 'Google SwiftShader',
      })
    ).toBe('software-webgpu-fallback');
    expect(classifySubstrateBackendTier({ hasWebGpuDevice: false })).toBe('cpu-fp32-particle');
  });

  it('calibrates Layer-0 Pass H substrate, scales elastically, and fails closed on PHYSICAL_BUDGET_EXCEEDED', async () => {
    const mgr = new ParticleSubstrateManager();
    const env = await mgr.initialize({
      calibrationWindowMs: 30,
      forceBackend: 'cpu-particle',
      totalDeviceMemoryBytes: 1024 * SUBSTRATE_MIB,
    });

    expect(env.calibrationVerified).toBe(true);
    expect(env.calibrationDecodeMismatches).toBe(0);
    expect(env.isHardwareWebGpu).toBe(false);
    expect(env.E_max).toBeGreaterThanOrEqual(1);
    expect(env.maxGuestRamBytes).toBeGreaterThanOrEqual(16 * SUBSTRATE_MIB);
    expect(env.derivedFlopsCeiling).toBeGreaterThan(0);

    const acq = mgr.acquireParticleEngines({
      targetEngines: 3,
      guestRamBytes: 16 * SUBSTRATE_MIB,
      role: 'primary',
    });
    expect(acq.envelope.E_active).toBe(3);

    const rec = mgr.reclaimIdleEngines(2);
    expect(rec.reclaimedCount).toBe(2);
    expect(rec.envelope.E_active).toBe(1);

    expect(() =>
      mgr.acquireParticleEngines({
        targetEngines: env.E_max + 5,
        guestRamBytes: 16 * SUBSTRATE_MIB,
      })
    ).toThrow(SubstrateBudgetError);

    mgr.dispose();
  });

  it('runs Aquarius BIOS state machine, validates real Linux Image + DTB, rejects ELF, and boots + dispatches AQV2 10^15 CRT', async () => {
    expect(AQUARIUS_BIOS_SPLASH_WINDOW_MS).toBe(1400);
    expect(AQUARIUS_GLYPH_SVG_PATH.startsWith('M2.5 13.5 6.8 8.5')).toBe(true);

    const realImage = new Uint8Array(readFileSync(join(FIXTURES_DIR, 'boot', 'Image')));
    const realDtb = new Uint8Array(readFileSync(join(FIXTURES_DIR, 'boot', 'aquarius_16mb.dtb')));
    expect(validateSideloadImage(realImage).ok).toBe(true);
    expect(validateFdtDtb(realDtb).ok).toBe(true);

    const fakeElf = new Uint8Array(64);
    fakeElf.set([0x7f, 0x45, 0x4c, 0x46, 1, 1, 1, 0]);
    fakeElf[18] = 243;
    const elfRes = validateSideloadImage(fakeElf);
    expect(elfRes.ok).toBe(false);
    expect(elfRes.errors[0].code).toBe('UNSUPPORTED_ELF_BINARY');

    const biosStandalone = new AquariusBiosBootloader({ maxGuestRamBytes: 64 * SUBSTRATE_MIB });
    expect(biosStandalone.handleKey('Enter')).toBe(true);
    expect(biosStandalone.getSnapshot().state).toBe('LOAD_IMAGE');

    const bridge = new UnifiedComputerBridge({
      assetLoader: createLocalFixtureLoader(FIXTURES_DIR),
    });
    await bridge.initSubstrate({
      calibrationWindowMs: 20,
      forceBackend: 'cpu-particle',
      totalDeviceMemoryBytes: 2048 * SUBSTRATE_MIB,
    });
    const bios = bridge.getBios();
    bios.handleKey('F2');
    bios.setConfiguredRamBytes(32 * SUBSTRATE_MIB);
    bios.beginLoad();

    const booted = await bridge.bootFromBiosPlan(bios.getSnapshot().activeBootPlan, {
      warmupInstructions: 8,
      backend: 'cpu-particle',
    });
    expect(booted.state).toBe('ready');
    expect(booted.bios.state).toBe('RUNNING');
    expect(booted.memory.requestedGuestBytes).toBe(32 * SUBSTRATE_MIB);

    const aqv2 = await bridge.dispatchAqv2CrtPulse();
    expect(aqv2.magic).toBe(0x41515632);
    expect(aqv2.status).toBe(0);
    expect(aqv2.crtSteps).toBe(1_000_000_000_000_000n);
    expect(aqv2.independentChannels).toBe(12);
    expect(aqv2.gpuExecuted).toBe(false);

    await bridge.dispose();
  });
});
