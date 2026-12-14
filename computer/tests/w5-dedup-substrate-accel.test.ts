import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import * as workerSubstrate from '../src/worker/softspaceSubstrate';
import * as clientSubstrate from '../src/client/plato/softspaceSubstrate';
import * as sharedSubstrate from '../src/shared/plato/softspaceSubstrate';

import * as workerMonad from '../src/worker/monadPathways';
import * as clientMonad from '../src/client/plato/monadPathways';
import * as sharedMonad from '../src/shared/plato/monadPathways';

import * as workerMorphology from '../src/worker/crystalMorphology';
import * as clientMorphology from '../src/client/plato/crystalMorphology';
import * as sharedMorphology from '../src/shared/plato/crystalMorphology';

import * as workerCore from '../src/worker/crystalCore';
import * as clientCore from '../src/client/plato/crystalCore';
import * as sharedCore from '../src/shared/plato/crystalCore';

import {
  loadSoftspaceCoreWasmSync,
  type SoftspaceCore,
} from '../src/client/runtime/engine/softspaceCoreWasm';

const WASM_PATH = new URL('../public/space/softspace_core.wasm', import.meta.url);

function loadLiveWasmCore(): SoftspaceCore {
  const bytes = readFileSync(WASM_PATH);
  const core = loadSoftspaceCoreWasmSync({
    wasmBytes: new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength),
  });
  return core;
}

/** Exact two-sided Wilcoxon signed-rank p-value via full enumeration over 2^N sign assignments (N <= 20). */
function wilcoxonSignedRankTwoSidedP(diffs: readonly number[]): { wPlus: number; wMinus: number; pValue: number } {
  const nonzero = diffs.filter((d) => d !== 0);
  const n = nonzero.length;
  if (n === 0) return { wPlus: 0, wMinus: 0, pValue: 1 };
  const indexed = nonzero.map((d) => ({ abs: Math.abs(d), sign: d > 0 ? 1 : -1 }));
  indexed.sort((a, b) => a.abs - b.abs);

  const ranks = new Float64Array(n);
  let i = 0;
  while (i < n) {
    let j = i + 1;
    while (j < n && indexed[j].abs === indexed[i].abs) j++;
    const avgRank = (i + 1 + j) / 2;
    for (let k = i; k < j; k++) ranks[k] = avgRank;
    i = j;
  }

  let wPlus = 0;
  let wMinus = 0;
  for (let k = 0; k < n; k++) {
    if (indexed[k].sign > 0) wPlus += ranks[k];
    else wMinus += ranks[k];
  }
  const obsStat = Math.min(wPlus, wMinus);

  // Exact two-sided distribution via dynamic programming over 2*ranks (supports ties & any N cleanly)
  const scaledRanks = ranks.map((r) => Math.round(r * 2));
  const scaledSum = scaledRanks.reduce((a, b) => a + b, 0);
  const obsScaled = Math.round(obsStat * 2);
  let dp = new Float64Array(scaledSum + 1);
  dp[0] = 1;
  let curMax = 0;
  for (let k = 0; k < n; k++) {
    const rk = scaledRanks[k];
    const next = new Float64Array(scaledSum + 1);
    for (let s = 0; s <= curMax; s++) {
      const c = dp[s];
      if (c !== 0) {
        next[s] += c;
        next[s + rk] += c;
      }
    }
    dp = next;
    curMax += rk;
  }
  const total = Math.pow(2, n);
  let extreme = 0;
  for (let s = 0; s <= scaledSum; s++) {
    if (dp[s] === 0) continue;
    const stat = Math.min(s, scaledSum - s);
    if (stat <= obsScaled) extreme += dp[s];
  }
  return { wPlus, wMinus, pValue: Math.min(1, extreme / total) };
}

function holmBonferroniAdjust(pValues: readonly number[]): number[] {
  const m = pValues.length;
  const order = pValues.map((p, idx) => ({ p, idx })).sort((a, b) => a.p - b.p);
  const adjusted = new Array<number>(m);
  let runningMax = 0;
  for (let r = 0; r < m; r++) {
    const val = Math.min(1, order[r].p * (m - r));
    runningMax = Math.max(runningMax, val);
    adjusted[order[r].idx] = runningMax;
  }
  return adjusted;
}

function median(vals: readonly number[]): number {
  const s = [...vals].sort((a, b) => a - b);
  const mid = s.length >>> 1;
  return s.length % 2 === 1 ? s[mid] : 0.5 * (s[mid - 1] + s[mid]);
}

function buildRichBenchmarkIdentity(opCount: number): sharedMonad.MonadIdentity {
  const base = sharedMorphology.ensurePersonalCrystalState(
    sharedMonad.createFoundingMonadIdentity('w5-bench-monad'),
    'a1b2c3d4e5f60718',
  );
  const domains = [
    'cryptography',
    'compression',
    'geometry',
    'optics',
    'algebra',
    'signal',
    'parsing',
    'networking',
    'graphics',
    'simulation',
  ];
  const topics = [
    ['blake3', 'sha256', 'siphash', 'hash', 'digest', 'merkle'],
    ['lz77', 'huffman', 'rle', 'compress', 'decompress', 'entropy'],
    ['hilbert', 'morton', 'voxel', 'mesh', 'sdf', 'raymarch'],
    ['caustic', 'fresnel', 'refraction', 'dispersion', 'spectral', 'ray'],
    ['matrix', 'quaternion', 'fft', 'eigen', 'solver', 'simplex'],
    ['filter', 'wavelet', 'convolve', 'resample', 'spectrum', 'phase'],
    ['lexer', 'parser', 'ast', 'grammar', 'tokenize', 'bytecode'],
    ['packet', 'frame', 'routing', 'checksum', 'crc32', 'socket'],
    ['shader', 'bezier', 'spline', 'raster', 'triangle', 'bvh'],
    ['lattice', 'fluid', 'verlet', 'symplectic', 'orbital', 'nbody'],
  ];
  const langs: Array<{ srcLang: string; ext: string; makeCode: (fn: string, tok: string) => string }> = [
    {
      srcLang: 'c11',
      ext: 'c',
      makeCode: (fn, tok) =>
        `#include <stdint.h>\n/* ${tok} kernel */\nuint32_t ${fn}(uint32_t x, uint32_t y) {\n  uint32_t acc = x ^ 0x9e3779b9u;\n  for (uint32_t i = 0; i < 8; i++) acc = (acc * 2654435761u) ^ (y + i);\n  return acc;\n}\n`,
    },
    {
      srcLang: 'typescript',
      ext: 'ts',
      makeCode: (fn, tok) =>
        `// ${tok} operator\nexport function ${fn}(x: number, y: number): number {\n  let acc = (x ^ 0x9e3779b9) >>> 0;\n  for (let i = 0; i < 8; i++) acc = (Math.imul(acc, 2654435761) ^ ((y + i) >>> 0)) >>> 0;\n  return acc >>> 0;\n}\n`,
    },
    {
      srcLang: 'python',
      ext: 'py',
      makeCode: (fn, tok) =>
        `# ${tok} operator\ndef ${fn}(x: int, y: int) -> int:\n    acc = (x ^ 0x9E3779B9) & 0xFFFFFFFF\n    for i in range(8):\n        acc = ((acc * 2654435761) ^ (y + i)) & 0xFFFFFFFF\n    return acc\n`,
    },
  ];

  const operators: sharedMorphology.CrystallizedOperator[] = [];
  const savedModules: sharedMonad.SavedIrModule[] = [];
  const twinningPlanes: sharedMorphology.TwinningPlane[] = [];
  const nowIso = '2026-12-14T12:00:00.000Z';

  for (let i = 0; i < opCount; i++) {
    const domIdx = i % domains.length;
    const dom = domains[domIdx];
    const langSpec = langs[i % langs.length];
    const kw = topics[domIdx];
    const kw0 = kw[i % kw.length];
    const kw1 = kw[(i + 2) % kw.length];
    const opId = `op_${dom}_${kw0}_${i}`;
    const fnName = `${dom}_${kw0}_kernel_${i}`;
    const code = langSpec.makeCode(fnName, `${dom} ${kw0} ${kw1} softspace`);
    const spec = sharedMonad.computeConceptSpectrum(`${dom} ${kw0} ${kw1} ${fnName} ${langSpec.srcLang}`);
    const execVerified = i % 3 !== 2;
    const siliconVerified = i % 5 !== 4;
    const sealHex = (0x10000000 + i * 7919).toString(16).padStart(16, '0');

    operators.push({
      id: opId,
      name: `${dom} ${kw0} ${kw1} operator ${i}`,
      domain: dom,
      sourceLanguage: langSpec.srcLang,
      u32Spectrum: spec,
      symbolsCount: 2 + (i % 5),
      reversibleRatio: 0.75 + (i % 4) * 0.05,
      lawSummary: `Deterministic ${dom} ${kw0} transform preserving ${kw1} invariant`,
      verifiedInN5: true,
      aqssSealHex: sealHex,
      siliconVerified,
      siliconLanguage: langSpec.srcLang,
      execVerified,
      execProofSummary: execVerified ? `verified:${opId}` : undefined,
    });

    savedModules.push({
      moduleId: opId,
      sourceLanguage: langSpec.srcLang,
      kbFootprint: Number((code.length / 1024).toFixed(3)),
      symbolsCount: 2 + (i % 5),
      sealHex,
      updatedAt: nowIso,
      irJson: JSON.stringify({
        moduleId: opId,
        sourceLanguage: langSpec.srcLang,
        sealedSource: code,
        symbols: [{ name: fnName, kind: 'function' }],
      }),
    });

    if (i >= 2 && i % 4 === 0) {
      const mate = operators[i - 2];
      twinningPlanes.push({
        id: `twin_${i}`,
        facetA: opId,
        facetB: mate.id,
        domainA: dom,
        domainB: mate.domain,
        resonanceCosine: 0.91,
        sharedInvariant: 'u32-bijection',
        transferLaw: 'commuting-spectrum',
      });
    }
  }

  const crystal: sharedMorphology.PersonalCrystalState = {
    ...base.crystal!,
    monolayers: 24,
    phaseCurrent: sharedMorphology.crystalPhaseJump(base.crystal!.phase0, 24),
    operators,
    twinningPlanes,
  };
  const nextBase: Omit<sharedMonad.MonadIdentity, 'vaultSealHex'> = {
    ...base,
    epoch: 7,
    updatedAt: nowIso,
    savedModules,
    crystal,
  };
  return {
    ...nextBase,
    vaultSealHex: sharedMonad.computeIdentityVaultSeal(nextBase),
  };
}

describe('Wave 5C: shared/plato deduplication, split-u32 acceleration, SSMV & CrystalSlab WASM', () => {
  let wasmCore: SoftspaceCore;

  beforeAll(() => {
    wasmCore = loadLiveWasmCore();
  });

  afterAll(() => {
    sharedSubstrate.configurePlatoCoreWasm(null);
  });

  it('verifies worker and client re-export shims resolve to identical canonical shared bindings (===)', () => {
    const pairs: Array<[string, Record<string, unknown>, Record<string, unknown>, Record<string, unknown>]> = [
      ['softspaceSubstrate', workerSubstrate, clientSubstrate, sharedSubstrate],
      ['monadPathways', workerMonad, clientMonad, sharedMonad],
      ['crystalMorphology', workerMorphology, clientMorphology, sharedMorphology],
      ['crystalCore', workerCore, clientCore, sharedCore],
    ];

    let checkedBindings = 0;
    for (const [name, wMod, cMod, sMod] of pairs) {
      const sKeys = Object.keys(sMod).sort();
      const wKeys = Object.keys(wMod).sort();
      const cKeys = Object.keys(cMod).sort();
      expect(wKeys, `${name}: worker export keys match shared`).toEqual(sKeys);
      expect(cKeys, `${name}: client export keys match shared`).toEqual(sKeys);
      expect(sKeys.length).toBeGreaterThan(10);
      for (const key of sKeys) {
        expect(wMod[key], `${name}.${key} worker === shared`).toBe(sMod[key]);
        expect(cMod[key], `${name}.${key} client === shared`).toBe(sMod[key]);
        expect(wMod[key], `${name}.${key} worker === client`).toBe(cMod[key]);
        checkedBindings++;
      }
    }
    expect(checkedBindings).toBeGreaterThan(120);
  });

  it('verifies zero-BigInt split-u32 math & substrate self-audit bit-exact parity', () => {
    // 1. splitmix64Pair exact parity vs reference BigInt SplitMix64 across 256 vectors
    const MASK64 = 0xffffffffffffffffn;
    const refSplitmix64 = (x: bigint): bigint => {
      let z = (x + 0x9e3779b97f4a7c15n) & MASK64;
      z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK64;
      z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & MASK64;
      return (z ^ (z >> 31n)) & MASK64;
    };
    const out = new Uint32Array(2);
    let seed = 0x123456789abcdef0n;
    for (let i = 0; i < 256; i++) {
      const ref = refSplitmix64(seed);
      sharedSubstrate.splitmix64Pair(Number(seed & 0xffffffffn), Number((seed >> 32n) & 0xffffffffn), out, 0);
      const got = (BigInt(out[1]) << 32n) | BigInt(out[0]);
      expect(got).toBe(ref);
      expect(sharedSubstrate.splitmix64(seed)).toBe(ref);
      seed = (seed + 0x9e3779b97f4a7c15n) & MASK64;
    }

    // 2. Bijective crystalline phase arithmetic parity vs BigInt modular multiply
    const M = BigInt(sharedMorphology.CRYSTAL_MODULUS);
    const STEP = BigInt(sharedMorphology.CRYSTAL_GOLDEN_STEP);
    for (let i = 0; i < 256; i++) {
      const p0 = (i * 5760013) % sharedMorphology.CRYSTAL_MODULUS;
      const d = (i * 9876543 + 17) % sharedMorphology.CRYSTAL_MODULUS;
      const refPhase = Number((BigInt(p0) + ((BigInt(d) * STEP) % M)) % M);
      const gotPhase = sharedMorphology.crystalPhaseJump(p0, d);
      expect(gotPhase).toBe(refPhase);
      expect(sharedMorphology.crystalMonolayerIndex(p0, gotPhase)).toBe(d);
    }

    // 3. Full universal substrate self-audit passes with 0 defects
    const audit = sharedSubstrate.runUniversalSubstrateSelfAudit();
    expect(audit.ok).toBe(true);
    expect(audit.passHVault.toggledFwd && audit.passHVault.toggledBack && audit.passHVault.spliceRejected).toBe(true);
    expect(audit.nestedN5.ok).toBe(true);
    expect(audit.quadrillionLattice.rewindBitMismatches).toBe(0);
    expect(audit.iprScoutSearch.ok).toBe(true);
    expect(audit.lorenzoAdaptiveCodec.lorenzoOk && audit.lorenzoAdaptiveCodec.sparseOk && audit.lorenzoAdaptiveCodec.failClosedNcOk).toBe(true);
    expect(audit.hilbert48Cloud.goldenVectors7Ok && audit.hilbert48Cloud.cloud64Ok).toBe(true);
  });

  it('verifies differential parity: live WASM CrystalSlab & SSMV binary envelopes vs legacy JS reference (0 mismatches)', () => {
    expect(wasmCore.backend).toBe('wasm');
    expect(wasmCore.importCount).toBe(0);

    const identity = buildRichBenchmarkIdentity(96);
    const index = sharedCore.buildCrystalGraphIndex(identity);
    expect(index.slab).toBeDefined();
    const slab = index.slab!;
    expect(slab.eligibleCount).toBe(96);

    // Verify wire slab both in pure JS (before attaching WASM) and via live WASM
    sharedSubstrate.configurePlatoCoreWasm(null);
    expect(sharedCore.verifyCrystalSlabWire(slab.wireBytes)).toBe(true);

    // Fallback parity when WASM is detached
    const detachedHits = sharedCore.rankCrystalOperators(index, 'blake3 hash merkle digest', 'c11', 8);
    const legacyHits0 = sharedCore.rankCrystalOperatorsLegacy(index, 'blake3 hash merkle digest', 'c11', 8);
    expect(detachedHits.map((h) => h.node.op.id)).toEqual(legacyHits0.map((h) => h.node.op.id));

    // Attach live freestanding softspace_core.wasm
    sharedSubstrate.configurePlatoCoreWasm(wasmCore);
    expect(sharedCore.getCrystalSlabCore()).toBe(wasmCore);
    expect(sharedCore.verifyCrystalSlabWire(slab.wireBytes)).toBe(true);

    const queries: Array<{ q: string; lang: sharedCore.ProgramTargetLang | null }> = [
      { q: 'blake3 hash digest merkle', lang: 'c11' },
      { q: 'lz77 huffman entropy compression', lang: 'typescript' },
      { q: 'hilbert morton voxel mesh sdf', lang: 'python' },
      { q: 'caustic fresnel spectral refraction', lang: null },
      { q: 'matrix quaternion fft eigen solver', lang: 'c11' },
      { q: 'wavelet filter convolve spectrum', lang: 'typescript' },
      { q: 'lexer parser bytecode grammar', lang: 'python' },
      { q: 'packet frame checksum crc32 routing', lang: null },
      { q: 'shader bezier spline raster bvh', lang: 'c11' },
      { q: 'lattice fluid verlet orbital symplectic', lang: 'typescript' },
      { q: 'blake3 compression', lang: null },
      { q: 'raymarch caustic fresnel', lang: 'c11' },
      { q: 'hash', lang: null },
      { q: 'compress decompress', lang: 'python' },
      { q: 'fft spectrum phase', lang: 'typescript' },
      { q: 'symplectic nbody orbital', lang: 'c11' },
    ];

    let rankMismatches = 0;
    let viaTwinMismatches = 0;
    let maxScoreDiff = 0;

    for (const { q, lang } of queries) {
      const wasmHits = sharedCore.rankCrystalOperators(index, q, lang, 8);
      const refHits = sharedCore.rankCrystalOperatorsLegacy(index, q, lang, 8);
      expect(refHits.length).toBe(8);
      expect(wasmHits.length).toBe(refHits.length);
      for (let k = 0; k < refHits.length; k++) {
        if (wasmHits[k].node.op.id !== refHits[k].node.op.id) rankMismatches++;
        if (wasmHits[k].viaTwin !== refHits[k].viaTwin) viaTwinMismatches++;
        const diff = Math.abs(wasmHits[k].score - refHits[k].score);
        if (diff > maxScoreDiff) maxScoreDiff = diff;
      }
    }
    expect(rankMismatches).toBe(0);
    expect(viaTwinMismatches).toBe(0);
    expect(maxScoreDiff).toBeLessThan(1e-11);

    // Batch retrieval N2 zero-copy shared-slab parity + N6 exact symmetry_l1 == 0
    const batchRes = sharedCore.rankCrystalOperatorsBatch(
      index,
      queries.map(({ q, lang }) => ({ query: q, preferredLang: lang, verifyN6: true })),
      8,
    );
    expect(batchRes.backend).toBe('wasm');
    expect(batchRes.slabCopies).toBe(0);
    expect(batchRes.hypotheses.length).toBe(queries.length);
    for (let i = 0; i < queries.length; i++) {
      const refHits = sharedCore.rankCrystalOperatorsLegacy(index, queries[i].q, queries[i].lang, 8);
      expect(batchRes.hypotheses[i].header.symmetryL1).toBe(0);
      expect(batchRes.hypotheses[i].hits.map((h) => h.node.op.id)).toEqual(refHits.map((h) => h.node.op.id));
    }

    // SSMV binary vs JSON envelope differential parity (MonadIdentity + ScreenCoordinate + SovereignOverlay + N2 Delta)
    const mcryBin = sharedMonad.packIdentityCrystal(identity);
    const mcryJson = sharedMonad.packIdentityCrystal(identity, { format: 'json' });
    expect(mcryBin.length).toBeLessThan(mcryJson.length);
    const unpackedBin = sharedMonad.unpackIdentityCrystal(mcryBin);
    const unpackedJson = sharedMonad.unpackIdentityCrystal(mcryJson);
    expect(unpackedBin).not.toBeNull();
    expect(unpackedJson).not.toBeNull();
    expect(unpackedBin).toEqual(unpackedJson);
    expect(unpackedBin).toEqual(identity);

    const world: sharedMorphology.ScreenWorldSnapshot = {
      fieldKind: 'manifold',
      law: 'orbital',
      shell: 'sphere',
      shellVisible: true,
      renderTopology: 'orbit',
      opticalQuality: '4k',
      yaw: 0.42,
      pitch: -0.18,
      zoom: 1.35,
      angle: 1.05,
      liftY: 0.12,
      simTime: 12.75,
      latEpoch: 4,
      symmetry: 6,
      curl: 0.38,
      palette: [[0.2, 0.6, 0.95], [0.95, 0.85, 0.45]],
    };
    const scooBin = sharedMorphology.packScreenCoordinate(identity, world);
    const scooJson = sharedMorphology.packScreenCoordinate(identity, world, undefined, { format: 'json' });
    expect(scooBin.bytes.length).toBeLessThan(scooJson.bytes.length);
    const decScooBin = sharedMorphology.unpackScreenCoordinate(scooBin.bytes);
    const decScooJson = sharedMorphology.unpackScreenCoordinate(scooJson.bytes);
    expect(decScooBin).not.toBeNull();
    expect(decScooJson).not.toBeNull();
    expect(decScooBin!.identity).toEqual(identity);
    expect(decScooJson!.identity).toEqual(identity);
    expect(decScooBin!.envelope.coordId).toBe(decScooJson!.envelope.coordId);
    expect(decScooBin!.envelope.world).toEqual(world);

    // SovereignOverlay binary codec + N2 sparse XOR delta round-trip
    const baseEmpty = sharedMorphology.ensurePersonalCrystalState(
      sharedMonad.createFoundingMonadIdentity('base-release'),
      '1122334455667788',
    );
    const overlay = sharedMorphology.extractSovereignOverlay(identity, baseEmpty);
    const ovBin = sharedMorphology.encodeSovereignOverlayBinary(overlay);
    const ovDec = sharedMorphology.decodeSovereignOverlayEnvelope(ovBin);
    expect(ovDec).toEqual(overlay);

    const envA = sharedMonad.encodeMonadIdentityBinary(identity, { padParticle16: true });
    const identityB: sharedMonad.MonadIdentity = {
      ...identity,
      epoch: identity.epoch + 1,
      totalImprints: identity.totalImprints + 1,
    };
    const envB = sharedMonad.encodeMonadIdentityBinary(identityB, { padParticle16: true });
    const n2Delta = sharedMonad.encodeSsmvN2Delta(envA, envB, identityB.epoch);
    expect(n2Delta.length).toBeLessThan(envB.length / 4);
    const reconstructedB = sharedMonad.applySsmvN2Delta(envA, n2Delta);
    expect(reconstructedB).not.toBeNull();
    expect(sharedMonad.decodeMonadIdentityBinary(reconstructedB!)).toEqual(identityB);
  });

  it('negative_control: enforces 100% single-bit altered refusal on SSMV envelopes and slab wire headers', () => {
    const identity = buildRichBenchmarkIdentity(24);
    const index = sharedCore.buildCrystalGraphIndex(identity);
    const slabWire = index.slab!.wireBytes;

    // 1. SSMV MonadIdentity envelope: flip bits across header (all 16 B = 128 bits), payload, and padding
    const idEnv = sharedMonad.encodeMonadIdentityBinary(identity, { padParticle16: true });
    let ssmvTested = 0;
    let ssmvRefused = 0;
    for (let byteIdx = 0; byteIdx < 16; byteIdx++) {
      for (let bit = 0; bit < 8; bit++) {
        const altered = idEnv.slice();
        altered[byteIdx] ^= 1 << bit;
        ssmvTested++;
        if (sharedMonad.decodeMonadIdentityBinary(altered) === null && sharedMonad.verifySsmvFrame(altered) === null) {
          ssmvRefused++;
        }
      }
    }
    const stride = Math.max(1, Math.floor((idEnv.length - 16) / 128));
    for (let byteIdx = 16; byteIdx < idEnv.length; byteIdx += stride) {
      const altered = idEnv.slice();
      altered[byteIdx] ^= 1 << (byteIdx & 7);
      ssmvTested++;
      if (sharedMonad.decodeMonadIdentityBinary(altered) === null) ssmvRefused++;
    }
    expect(ssmvTested).toBeGreaterThan(200);
    expect(ssmvRefused).toBe(ssmvTested);

    // 2. SSMV ScreenCoordinate, SovereignOverlay, and N2 Delta single-bit refusal
    const world: sharedMorphology.ScreenWorldSnapshot = {
      fieldKind: 'stillness',
      law: 'fluid',
      shell: 'tumbler',
      shellVisible: true,
      renderTopology: 'vessel',
      opticalQuality: 'hd',
      yaw: 0.1,
      pitch: 0.2,
      zoom: 1.0,
      angle: 0.3,
      liftY: 0.0,
      simTime: 1.5,
      latEpoch: 1,
      symmetry: 4,
      curl: 0.2,
      palette: [[0.1, 0.5, 0.9]],
    };
    const scooRaw = sharedMorphology.encodeScreenCoordinateBinary(
      {
        schema: 'plato.crystal.coordinate.v1',
        coordId: 'abcdef012345',
        createdAt: '2026-12-14T12:00:00.000Z',
        habit: sharedMorphology.projectCrystalHabit(identity),
        world,
        textStyle: sharedMorphology.projectCrystalHabit(identity).typography,
      },
      sharedMonad.packIdentityCrystal(identity),
    );
    for (let i = 0; i < 64; i++) {
      const pos = (i * 131) % scooRaw.length;
      const altered = scooRaw.slice();
      altered[pos] ^= 1 << (i & 7);
      expect(sharedMorphology.decodeScreenCoordinateBinary(altered)).toBeNull();
    }

    const envNext = sharedMonad.encodeMonadIdentityBinary({ ...identity, epoch: identity.epoch + 1 }, { padParticle16: true });
    const n2Delta = sharedMonad.encodeSsmvN2Delta(idEnv, envNext, identity.epoch + 1);
    for (let i = 0; i < n2Delta.length; i += Math.max(1, Math.floor(n2Delta.length / 48))) {
      const altered = n2Delta.slice();
      altered[i] ^= 1 << (i & 7);
      expect(sharedMonad.applySsmvN2Delta(idEnv, altered)).toBeNull();
    }

    // 2b. BLOCKER regression: crafted 16 B SSMV header with wrapping payloadLen (0xfffffff1..0xffffffff) must fail immediately
    for (const badPayloadLen of [0xfffffff1, 0xffffffff, 0x80000000, sharedSubstrate.PASS_H_MAX_PAYLOAD_BYTES + 1]) {
      const crafted = new Uint8Array(16);
      const cdv = new DataView(crafted.buffer);
      cdv.setUint32(0, sharedMonad.SSMV_MAGIC, true);
      crafted[4] = sharedMonad.SSMV_VERSION;
      crafted[5] = 1;
      cdv.setUint16(6, 1, true); // SSMV_FLAG_PADDED16
      cdv.setUint32(8, badPayloadLen >>> 0, true);
      cdv.setUint32(12, 0, true);
      const t0 = performance.now();
      expect(sharedMonad.verifySsmvFrame(crafted, 1)).toBeNull();
      expect(performance.now() - t0).toBeLessThan(25);
    }

    // 2c. MAJOR regression: crafted 32 B N2 delta with out-of-bounds/wrapping nextParticles must return null fail-closed (zero throw/OOM)
    const baseHdr = sharedMonad.verifySsmvFrame(idEnv);
    expect(baseHdr).not.toBeNull();
    const maxAllowedParticles = sharedSubstrate.PASS_H_MAX_PAYLOAD_BYTES >>> 4;
    for (const badNextParticles of [0, 0x07ffffff, 0x08000000, 0x10000000, maxAllowedParticles + 1]) {
      const craftedDelta = new Uint8Array(32);
      const ddv = new DataView(craftedDelta.buffer);
      ddv.setUint32(0, sharedMonad.SSMV_MAGIC, true);
      craftedDelta[4] = sharedMonad.SSMV_VERSION;
      craftedDelta[5] = 5; // SSMV_KIND_N2_DELTA
      ddv.setUint16(6, 1, true);
      ddv.setUint32(8, idEnv.length >>> 4, true);
      ddv.setUint32(12, badNextParticles >>> 0, true);
      ddv.setUint32(16, 0, true); // deltaCount = 0
      ddv.setUint32(20, 1, true);
      ddv.setUint32(24, baseHdr!.tag32, true);
      ddv.setUint32(28, 0, true);
      expect(sharedMonad.applySsmvN2Delta(idEnv, craftedDelta)).toBeNull();
    }

    // 3. CrystalSlab wire header (ALL 64 header bytes = 512 single-bit flips) + body samples:
    //    100% refusal in BOTH pure JS verifier AND live WASM verifier + crystalSlabInit
    let slabTested = 0;
    let slabWasmRefused = 0;
    let slabJsRefused = 0;
    for (let byteIdx = 0; byteIdx < 64; byteIdx++) {
      for (let bit = 0; bit < 8; bit++) {
        const altered = slabWire.slice();
        altered[byteIdx] ^= 1 << bit;
        slabTested++;
        sharedSubstrate.configurePlatoCoreWasm(wasmCore);
        const wOk = wasmCore.crystalSlabVerifyWire(altered) || wasmCore.crystalSlabInit(altered, 0);
        if (!wOk) slabWasmRefused++;
        sharedSubstrate.configurePlatoCoreWasm(null);
        if (!sharedCore.verifyCrystalSlabWire(altered)) slabJsRefused++;
      }
    }
    const bodyStep = Math.max(1, Math.floor((slabWire.length - 64) / 64));
    for (let byteIdx = 64; byteIdx < slabWire.length; byteIdx += bodyStep) {
      const altered = slabWire.slice();
      altered[byteIdx] ^= 1 << (byteIdx & 7);
      slabTested++;
      sharedSubstrate.configurePlatoCoreWasm(wasmCore);
      if (!wasmCore.crystalSlabVerifyWire(altered)) slabWasmRefused++;
      sharedSubstrate.configurePlatoCoreWasm(null);
      if (!sharedCore.verifyCrystalSlabWire(altered)) slabJsRefused++;
    }
    expect(slabTested).toBeGreaterThan(550);
    expect(slabWasmRefused).toBe(slabTested);
    expect(slabJsRefused).toBe(slabTested);
  });

  it('paired interleaved FWER benchmark (N = 24, Wilcoxon + Holm-Bonferroni p_holm < 0.01): CrystalSlab WASM & SSMV speedup', () => {
    const N = 24;
    sharedSubstrate.configurePlatoCoreWasm(wasmCore);

    // Corpus for H1: 256 operators, 16-query batch per sample
    const benchIdentity = buildRichBenchmarkIdentity(256);
    const benchIndex = sharedCore.buildCrystalGraphIndex(benchIdentity);
    expect(benchIndex.slab?.eligibleCount).toBe(256);
    const benchQueries: sharedCore.CrystalBatchHypothesis[] = [
      { query: 'blake3 hash digest merkle', preferredLang: 'c11' },
      { query: 'lz77 huffman entropy compression', preferredLang: 'typescript' },
      { query: 'hilbert morton voxel mesh sdf', preferredLang: 'python' },
      { query: 'caustic fresnel spectral refraction', preferredLang: null },
      { query: 'matrix quaternion fft eigen solver', preferredLang: 'c11' },
      { query: 'wavelet filter convolve spectrum', preferredLang: 'typescript' },
      { query: 'lexer parser bytecode grammar', preferredLang: 'python' },
      { query: 'packet frame checksum crc32 routing', preferredLang: null },
      { query: 'shader bezier spline raster bvh', preferredLang: 'c11' },
      { query: 'lattice fluid verlet orbital symplectic', preferredLang: 'typescript' },
      { query: 'blake3 compression merkle', preferredLang: 'c11' },
      { query: 'raymarch caustic dispersion', preferredLang: 'typescript' },
      { query: 'huffman rle decompress', preferredLang: 'python' },
      { query: 'eigen simplex solver matrix', preferredLang: null },
      { query: 'socket crc32 routing frame', preferredLang: 'c11' },
      { query: 'orbital nbody fluid lattice', preferredLang: 'python' },
    ];

    const runSlabBatch = (): number => {
      let sum = 0;
      for (let r = 0; r < 4; r++) {
        const res = sharedCore.rankCrystalOperatorsBatch(benchIndex, benchQueries, 5);
        sum += res.hypotheses[0]?.hits[0]?.score ?? 0;
      }
      return sum;
    };
    const runLegacyBatch = (): number => {
      let sum = 0;
      for (let r = 0; r < 4; r++) {
        for (let q = 0; q < benchQueries.length; q++) {
          const h = benchQueries[q];
          const hits = sharedCore.rankCrystalOperatorsLegacy(benchIndex, h.query, h.preferredLang, 5);
          sum += hits[0]?.score ?? 0;
        }
      }
      return sum;
    };

    // Warmup H1
    for (let w = 0; w < 4; w++) {
      runSlabBatch();
      runLegacyBatch();
    }

    const h1LegacyMs: number[] = [];
    const h1WasmMs: number[] = [];
    const h1Diffs: number[] = [];
    let sink = 0;
    for (let i = 0; i < N; i++) {
      let tLegacy: number;
      let tWasm: number;
      if ((i & 1) === 0) {
        const s0 = performance.now();
        sink += runLegacyBatch();
        tLegacy = performance.now() - s0;
        const s1 = performance.now();
        sink += runSlabBatch();
        tWasm = performance.now() - s1;
      } else {
        const s1 = performance.now();
        sink += runSlabBatch();
        tWasm = performance.now() - s1;
        const s0 = performance.now();
        sink += runLegacyBatch();
        tLegacy = performance.now() - s0;
      }
      h1LegacyMs.push(tLegacy);
      h1WasmMs.push(tWasm);
      h1Diffs.push(tLegacy - tWasm);
    }

    // Corpus for H2: SSMV binary envelope round-trip vs legacy JSON envelope round-trip
    const encoder = new TextEncoder();
    const decoder = new TextDecoder('utf-8', { fatal: true });
    const envIdentity = buildRichBenchmarkIdentity(64);
    const runSsmvRoundTrip = (): number => {
      let total = 0;
      for (let r = 0; r < 24; r++) {
        const bin = sharedMonad.encodeMonadIdentityBinary(envIdentity, { padParticle16: true });
        const dec = sharedMonad.decodeMonadIdentityBinary(bin);
        total += (dec?.crystal?.operators.length ?? 0) + bin.length;
      }
      return total;
    };
    const runJsonRoundTrip = (): number => {
      let total = 0;
      for (let r = 0; r < 24; r++) {
        const bin = encoder.encode(JSON.stringify(envIdentity));
        const dec = JSON.parse(decoder.decode(bin)) as sharedMonad.MonadIdentity;
        total += (dec.crystal?.operators.length ?? 0) + bin.length;
      }
      return total;
    };

    // Warmup H2
    for (let w = 0; w < 4; w++) {
      runSsmvRoundTrip();
      runJsonRoundTrip();
    }

    const h2JsonMs: number[] = [];
    const h2SsmvMs: number[] = [];
    const h2Diffs: number[] = [];
    for (let i = 0; i < N; i++) {
      let tJson: number;
      let tSsmv: number;
      if ((i & 1) === 0) {
        const s0 = performance.now();
        sink += runJsonRoundTrip();
        tJson = performance.now() - s0;
        const s1 = performance.now();
        sink += runSsmvRoundTrip();
        tSsmv = performance.now() - s1;
      } else {
        const s1 = performance.now();
        sink += runSsmvRoundTrip();
        tSsmv = performance.now() - s1;
        const s0 = performance.now();
        sink += runJsonRoundTrip();
        tJson = performance.now() - s0;
      }
      h2JsonMs.push(tJson);
      h2SsmvMs.push(tSsmv);
      h2Diffs.push(tJson - tSsmv);
    }

    const w1 = wilcoxonSignedRankTwoSidedP(h1Diffs);
    const w2 = wilcoxonSignedRankTwoSidedP(h2Diffs);
    const [pHolm1, pHolm2] = holmBonferroniAdjust([w1.pValue, w2.pValue]);

    const medLegacy1 = median(h1LegacyMs);
    const medWasm1 = median(h1WasmMs);
    const speedup1 = medLegacy1 / medWasm1;

    const medJson2 = median(h2JsonMs);
    const medSsmv2 = median(h2SsmvMs);
    const speedup2 = medJson2 / medSsmv2;

    const ssmvSize = sharedMonad.encodeMonadIdentityBinary(envIdentity, { padParticle16: true }).length;
    const jsonSize = encoder.encode(JSON.stringify(envIdentity)).length;
    const byteSavingsPct = ((1 - ssmvSize / jsonSize) * 100);

    console.info(
      JSON.stringify({
        benchmark: 'w5-dedup-substrate-accel',
        nPairs: N,
        sinkGuard: Math.round(sink),
        crystalSlabWasm: {
          medianLegacyMs: Number(medLegacy1.toFixed(3)),
          medianWasmMs: Number(medWasm1.toFixed(3)),
          speedupX: Number(speedup1.toFixed(2)),
          pRaw: Number(w1.pValue.toExponential(3)),
          pHolm: Number(pHolm1.toExponential(3)),
        },
        ssmvEnvelope: {
          medianJsonMs: Number(medJson2.toFixed(3)),
          medianSsmvMs: Number(medSsmv2.toFixed(3)),
          speedupX: Number(speedup2.toFixed(2)),
          ssmvBytes: ssmvSize,
          jsonBytes: jsonSize,
          byteSavingsPct: Number(byteSavingsPct.toFixed(2)),
          pRaw: Number(w2.pValue.toExponential(3)),
          pHolm: Number(pHolm2.toExponential(3)),
        },
      }),
    );

    expect(sink).toBeGreaterThan(0);
    expect(speedup1).toBeGreaterThan(1.5);
    expect(speedup2).toBeGreaterThan(1.1);
    expect(ssmvSize).toBeLessThan(jsonSize);
    expect(pHolm1).toBeLessThan(0.01);
    expect(pHolm2).toBeLessThan(0.01);
  });
});
