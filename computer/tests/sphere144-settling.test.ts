import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  buildCrystalGraphIndex,
  compileCrystalFieldProgram,
  crystallizeQuery,
} from '../src/shared/plato/crystalCore';
import { ensurePersonalCrystalState } from '../src/shared/plato/crystalMorphology';
import {
  createFoundingMonadIdentity,
  unpackIdentityCrystal,
} from '../src/shared/plato/monadPathways';
import {
  classifyOperatorDomainClass,
  computeBorromeanTriadGramDet,
  evalSoftspaceLawPort,
  initSoftspaceLawsWasmSync,
  mordellDecode12,
  mordellEncode12,
  mordellRecoverDual12,
  recoverFiniteBaselineParallax,
  settle144SphereFieldProgram,
  verifyDaat20Triad,
  zeckendorf144Decode,
  zeckendorf144Encode,
  type Sphere144CandidateLaw,
} from '../src/shared/plato/sphere144Settling';

describe('Cycle 94: Website 144-Sphere Freestanding WASM-Law Settler & Stallman-Sussman N5 Backtracking', () => {
  it('loads zero-import public/space/softspace_laws.wasm (<= 48 KB) and retires both 11-boolean regex table and 8-channel word mixer', () => {
    const wasmBytes = fs.readFileSync(
      fileURLToPath(new URL('../public/space/softspace_laws.wasm', import.meta.url))
    );
    expect(wasmBytes.byteLength).toBeLessThanOrEqual(49152);
    const st = initSoftspaceLawsWasmSync(wasmBytes);
    expect(st.ready).toBe(true);
    expect(st.backend).toBe('wasm');
    expect(st.importCount).toBe(0);
    expect(st.selfcheck).toBe(0);

    for (const port of ['hsp', 'cpr', 'abeles', 'bragg', 'km', 'murray', 'wulff'] as const) {
      const r = evalSoftspaceLawPort(port, [0.4, -0.25, 0.35, 0.2, 0.5], 12);
      expect(r.fromWasm).toBe(true);
      expect(r.written).toBeGreaterThanOrEqual(6);
    }

    const coreSrc = fs.readFileSync(
      fileURLToPath(new URL('../src/shared/plato/crystalCore.ts', import.meta.url)),
      'utf8'
    );
    const s144Src = fs.readFileSync(
      fileURLToPath(new URL('../src/shared/plato/sphere144Settling.ts', import.meta.url)),
      'utf8'
    );
    expect(coreSrc).not.toContain('const isMeadow =');
    expect(coreSrc).not.toContain('const wantsField =');
    expect(s144Src).not.toContain('CHANNEL_BASIS_TERMS');
    expect(s144Src).not.toContain('computeContinuousPhysicalChannels');

    const mcryBytes = new Uint8Array(
      fs.readFileSync(fileURLToPath(new URL('../public/dwelling/founding-crystal.mcry', import.meta.url)))
    );
    const unpacked = unpackIdentityCrystal(mcryBytes) ?? createFoundingMonadIdentity();
    const identity = ensurePersonalCrystalState(unpacked, '0123456789abcdef');
    const index = buildCrystalGraphIndex(identity);

    const meadow = crystallizeQuery(identity, 'sunlit meadow with wildflowers and a stream', index);
    expect(meadow.projection).toBe('field');
    expect(meadow.field!.program96[15]).toBe(0);
    expect(meadow.sphere144!.wasmLawsExecuted).toBe(true);
    expect(meadow.sphere144!.skyEnabled).toBe(true);
    expect(meadow.sphere144!.waterEnabled).toBe(true);
    expect(meadow.sphere144!.coverEnabled).toBe(true);
    for (const opId of meadow.sphere144!.recruitedOperatorIds) {
      expect(opId).not.toContain('aho_corasick');
      expect(opId).not.toContain('cobs_crc32c');
      const fullOp = index.byId.get(opId)?.op;
      expect(
        classifyOperatorDomainClass({
          id: opId,
          domain: fullOp?.domain ?? '',
          name: fullOp?.name ?? opId,
          lawLine: fullOp?.lawLine,
          portPrefix: fullOp?.port?.prefix,
        }).domainClass
      ).toBe('physical');
    }

    const cavern = crystallizeQuery(
      identity,
      'obsidian night cavern with incandescent ember plume and meltwater',
      index
    );
    expect(cavern.sphere144!.skyEnabled).toBe(false);
    expect(cavern.sphere144!.coverEnabled).toBe(false);
    expect(cavern.sphere144!.waterEnabled).toBe(true);
    expect(cavern.sphere144!.planckKelvin).toBeLessThan(2600);
    expect(cavern.sphere144!.recruitedOperatorIds).toContain('op_c93_continuum_pyro_planck_rte');

    const q1 = 'bioluminescent Rayleigh fjord under blackbody basalt fissure';
    const q2 = 'eutectic bismuth cleavage terrace in cold ultraviolet mist';
    const r1 = crystallizeQuery(identity, q1, index);
    const r2 = crystallizeQuery(identity, q2, index);

    expect(r1.field!.program96[15]).toBe(0);
    expect(r2.field!.program96[15]).toBe(0);
    expect(r1.sphere144!.metrologyGate).toBe(2);
    expect(r1.sphere144!.leakedBits).toBe(0);
    expect(r1.sphere144!.daatTriadVerified).toBe(true);

    let diff = 0;
    for (let i = 0; i < 96; i++) diff += Math.abs(r1.field!.program96[i] - r2.field!.program96[i]);
    expect(diff).toBeGreaterThan(4.0);

    const direct = compileCrystalFieldProgram(identity, q1, index);
    expect(Array.from(direct.program96)).toEqual(Array.from(r1.field!.program96));
  });

  it('proves 144 Mordell/Zeckendorf bijections, bore-sight parallax, V_BAD + 3-arity Borromean coplanar triad N5 rollback, and 160/160 Daat20 tamper rejection', () => {
    for (let i = 0; i < 144; i++) {
      const m = zeckendorf144Encode(i);
      expect(m & (m << 1)).toBe(0);
      expect(zeckendorf144Decode(m)).toBe(i);
      const d = mordellEncode12(i % 12);
      expect(mordellDecode12(d.r3, d.r4)).toBe(i % 12);
      expect(mordellRecoverDual12(d.r3 / 3 + 0.12, d.r4 / 4 + 0.12).value).toBe(i % 12);
    }
    expect(zeckendorf144Decode(0x0003)).toBe(-1);

    const p = recoverFiniteBaselineParallax(Math.atan2(0.5, 4.0), Math.atan2(-0.5, 4.0), 1.0);
    expect(Math.abs(p.depthZ - 4.0)).toBeLessThan(1e-12);
    expect(Math.abs(p.lateralX)).toBeLessThan(1e-12);

    const e0 = Array.from({ length: 32 }, (_, i) => (i === 0 ? 1 : 0));
    const e1 = Array.from({ length: 32 }, (_, i) => (i === 1 ? 1 : 0));
    const e2 = Array.from({ length: 32 }, (_, i) => (i === 2 ? 1 : 0));
    const coplanar = Array.from({ length: 32 }, (_, i) => (i === 0 || i === 1 ? Math.SQRT1_2 : 0));
    expect(computeBorromeanTriadGramDet(e0, e1, coplanar)).toBeLessThan(1e-12);

    const spec = Array.from({ length: 32 }, (_, i) => Math.cos(0.33 * (i + 1)));
    const laws: Sphere144CandidateLaw[] = [
      { id: 'op_aho_corasick_dfa_stream', domain: 'string-automata', name: 'Aho-Corasick stream', spectrum32: spec, score: 2.5, tokens: new Set(['stream']) },
      { id: 'op_1', domain: 'optics-radiometry', name: 'Planck optics', spectrum32: e0, score: 1.8, tokens: new Set(['rayleigh', 'fjord']) },
      { id: 'op_2', domain: 'fluid-capillary', name: 'Fresnel fluid', spectrum32: e1, score: 1.6, tokens: new Set(['stream', 'water']) },
      { id: 'op_3', domain: 'crystal-equilibrium-shape', name: 'Wulff cleavage', spectrum32: e2, score: 1.4, tokens: new Set(['basalt']) },
    ];
    const settled = settle144SphereFieldProgram(
      'rayleigh fjord stream blackbody basalt',
      { primaryRgb: [0.3, 0.5, 0.7], secondaryRgb: [0.2, 0.4, 0.6], accentRgb: [0.9, 0.7, 0.3], phaseAngleRad: 0.2, dispersionStrength: 0.018, surfaceRoughness: 0.035 },
      spec,
      laws,
      { stiefelWhitneyW1: 1, orientableFrustration: 0.48, doubleCover4PiFrustration: 0, opposingLinks: 1 },
      {
        promptTokens: ['rayleigh', 'fjord', 'stream', 'blackbody', 'basalt'],
        apertureSoft: 0,
        injectVBad: true,
        injectCoplanarTriad: true,
      }
    );
    expect(settled.vBadRejected).toBe(true);
    expect(settled.borromeanTriadRejections).toBeGreaterThanOrEqual(1);
    expect(settled.nogoodsRecorded).toBeGreaterThanOrEqual(1);
    expect(settled.recruitedOperatorIds).toEqual(['op_1', 'op_2', 'op_3']);
    expect(settled.leakedBits).toBe(0);
    expect(settled.program96[15]).toBe(0);
    expect(settled.metrologyGate).toBe(2);
    expect(settled.daatTriadVerified).toBe(true);

    let rejected = 0;
    for (let bit = 0; bit < 160; bit++) {
      const bad = new Uint8Array(settled.daat20Witness!);
      bad[bit >>> 3] ^= 1 << (bit & 7);
      if (!verifyDaat20Triad(bad)) rejected++;
    }
    expect(rejected).toBe(160);
  });
});
