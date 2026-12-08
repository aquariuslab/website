import { describe, expect, it } from 'vitest';
import {
  buildStage5Summary,
  detectDeviceCapabilities,
  expectedFibPair,
  renderHomologationSvg,
  runStage1,
  runStage2,
  runStage3,
  runStage4,
} from '../src/benchmark/aquariusMarkEngine';

describe('AquariusMark 5-stage engine (exact arithmetic verification)', () => {
  it('Stage 1: matches native bitwise and compiled LUT-3 against F(k) mod 256 with 0 errors', async () => {
    const [f10, f11] = expectedFibPair(10);
    expect(f10).toBe(55);
    expect(f11).toBe(89);

    const [expA, expB] = expectedFibPair(64);
    expect(expA).toBe(187);

    const res = await runStage1(null, { lanes: 256, ticks: 64 });
    expect(res.passed).toBe(true);
    expect(res.mismatches).toBe(0);
    expect(res.observedFinalA).toBe(expA);
    expect(res.observedFinalB).toBe(expB);
  });

  it('Stage 2: sweeps 1.00 -> 52.00 Pass G -> 57.585 b/p Pass H EFT with 0 decode errors', async () => {
    const res = await runStage2(null, { particles: 512, steps: 4 });
    expect(res.passed).toBe(true);
    expect(res.totalMismatches).toBe(0);
    expect(res.points).toHaveLength(5);
    expect(res.peakBitsPerParticle).toBeCloseTo(57.5849625, 5);
  });

  it('Stage 3: verifies full 20-bit (1,048,576 states) swirl sweep for strides 1, 1,001, and 1,000,001 with 0 errors', async () => {
    const res = await runStage3(null, [1, 1001, 1_000_001]);
    expect(res.passed).toBe(true);
    expect(res.positions).toBe(1_048_576);
    expect(res.geometryMismatches).toBe(0);
    expect(res.grayEdgesWrong).toBe(0);
    expect(res.totalErrors).toBe(0);
    expect(res.totalVerifiedCases).toBe(3_145_728);
    expect(res.strides.every((s) => s.passed)).toBe(true);
  }, 30_000);

  it('Stage 4 & Stage 5: verifies Pass D 13-particle Fibonacci, 65,536 A10 adder pairs, and black-ink SVG card', async () => {
    const { caps } = await detectDeviceCapabilities();
    const s1 = await runStage1(null, { lanes: 64, ticks: 64 });
    const s2 = await runStage2(null, { particles: 256, steps: 2 });
    const s3 = await runStage3(null, [1, 1001, 1_000_001]);
    const s4 = runStage4();
    expect(s4.passed).toBe(true);
    expect(s4.passDFibMismatches).toBe(0);
    expect(s4.adderPairsChecked).toBe(65_536);
    expect(s4.adderMismatches).toBe(0);

    const stage5 = buildStage5Summary(caps, s1, s2, s3, s4);
    expect(stage5.allStagesPassed).toBe(true);
    expect(stage5.totalErrors).toBe(0);
    expect(stage5.aquariusMarkScore).toBeGreaterThan(0);

    const svg = renderHomologationSvg({
      schemaVersion: '1.0.0',
      suite: 'AquariusMark',
      device: caps,
      stage1: s1,
      stage2: s2,
      stage3: s3,
      stage4: s4,
      stage5,
    });
    expect(svg).toContain('<svg');
    expect(svg).toContain('VERIFIED 0 ERRORS');
    expect(svg).toContain('Sapphire Core');
  }, 30_000);
});
