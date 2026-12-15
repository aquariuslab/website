import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { handleComputerRequest } from '../src/worker/index';
import {
  compilePlatoPrompt,
  evaluateSpeechTurnEnd,
  parseTextStyleDirective,
} from '../src/client/plato/compiler';
import type { Env } from '../src/worker/env';
import {
  MAX_MONAD_PATHWAYS,
  composePathways,
  createFoundingMonadIdentity,
  packIdentityCrystal,
  selfTrainPathwayN5,
  spectrumCosine,
  unpackIdentityCrystal,
} from '../src/worker/monadPathways';
import {
  exportIdentityCrystalBase64,
  importIdentityCrystalBase64,
  mergeMonadIdentities,
} from '../src/client/plato/monadStorage';
import spaceSrc from '../src/client/IndefiniteSpace.tsx?raw';
import monadStorageSrc from '../src/client/plato/monadStorage.ts?raw';
import vesselSrc from '../src/client/plato/vessel.ts?raw';
import glyphsSrc from '../src/client/plato/glyphs.ts?raw';
import indexHtmlSrc from '../src/client/index.html?raw';
import mainSrc from '../src/client/main.tsx?raw';

const __dir = dirname(fileURLToPath(import.meta.url));
const spaceCssSrc = readFileSync(resolve(__dir, '../src/client/space.css'), 'utf8');

const ORIGIN = 'https://' + 'computer.aquariuslab.org';

function makeTestEnv(): Env {
  return {
    APP_ORIGIN: ORIGIN,
    ACCOUNT_ORIGIN: 'https://' + 'account.aquariuslab.org',
    COOKIE_DOMAIN: '.aquariuslab.org',
    COOKIE_SECURE: 'true',
  };
}

describe('Plato pure-native softspace innerface, Sophia HWM1-ORACLE spine, and dwelling bus', () => {
  it('mounts pure native softspace at root with only the discreet mic-mute control, zero legacy WebGL offload, edge-to-edge iOS glass, zero cursor, and selectable text only', () => {
    expect(mainSrc).toContain('IndefiniteSpace');
    expect(mainSrc).not.toContain('import { App }');
    for (const tag of ['<label', '<nav', '<header', '<footer', '<aside', '<select', '<menu', '<h1', '<h2', '<p>']) {
      expect(spaceSrc.toLowerCase()).not.toContain(tag);
      expect(indexHtmlSrc.toLowerCase()).not.toContain(tag);
    }
    expect(indexHtmlSrc.toLowerCase()).not.toContain('<button');
    // Exactly two symmetrical discreet bottom-corner controls: keyboard toggle (left) + mic mute (right)
    const buttons = spaceSrc.toLowerCase().match(/<button\b/g) || [];
    expect(buttons.length).toBe(2);
    expect(spaceSrc).toContain('data-control="keyboard-toggle"');
    expect(spaceSrc).toContain('data-control="mic-mute"');
    expect(spaceSrc).toContain('--aq-ctrl-bottom');
    expect(spaceSrc).toContain('toggleVoiceMute');
    // Pure native softspace: zero legacy WebGL2 offload or separate form-locked renderer
    expect(spaceSrc).not.toContain('webgl2');
    expect(spaceSrc).not.toContain('PlatoGlassRenderer');
    expect(spaceSrc).not.toContain('PlatoUniverseEngine');
    expect(spaceSrc).toContain('SoftspaceUniversalWorld');

    // Zero cursor rendered in geometric typography
    expect(glyphsSrc).not.toContain('cursor hairline');

    // Edge-to-edge behind Safari iOS glass & mobile tap-to-keyboard + selectable actual text only
    expect(indexHtmlSrc).toContain('viewport-fit=cover');
    expect(indexHtmlSrc).toContain('black-translucent');
    expect(spaceCssSrc).toContain('100lvh');
    expect(spaceCssSrc).toContain('user-select: none');
    expect(spaceCssSrc).toContain('.aq-space-selectable');
    expect(spaceCssSrc).toContain('user-select: text');
    expect(spaceCssSrc).toContain('font-size: 16px');

    // Mic requested on landing with stall watchdog + synchronous gesture retry + Shift+Enter newline
    expect(spaceSrc).toContain('requestMicAndStartVoice(false)');
    expect(spaceSrc).toContain('requestMicAndStartVoice(true)');
    expect(spaceSrc).toContain('voiceWatchdogTimer');
    // The crystal is the upstream canonical image, read by digest on every load: no identity is
    // loaded from or saved to the browser (plato/vessel.ts, tests/undivided.test.ts)
    expect(spaceSrc).toContain('loadCanonicalCrystal');
    expect(spaceSrc).toContain('discoverVessel');
    expect(spaceSrc).not.toContain('loadMonadIdentity');
    expect(spaceSrc).not.toContain('saveMonadIdentity');
    expect(spaceSrc).toContain('if (e.shiftKey)');
    expect(spaceSrc).toContain('evaluateSpeechTurnEnd');
  });

  it('compiles unconstrained universal softspace genomes, dynamic text textures/styles, and resident speech turn-endings', () => {
    const water = compilePlatoPrompt('a glass of water', 'stillness');
    expect(water.fieldKind).toBe('manifold');
    expect(water.law).toBe('fluid');
    expect(water.shell).toBe('tumbler');
    expect(water.shellVisible).toBe(true);
    expect(water.medium?.id).toBe('water');

    const spill = compilePlatoPrompt('spill it', 'manifold', 'fluid', 'tumbler');
    expect(spill.action).toBe('spill');
    expect(spill.tiltTargetRad).toBeGreaterThan(1.0);

    const rev = compilePlatoPrompt('reverse', 'manifold', 'fluid', 'tumbler');
    expect(rev.timeDirection).toBe(-1);

    const honey = compilePlatoPrompt('fill with golden honey', 'manifold', 'fluid', 'tumbler');
    expect(honey.medium?.id).toBe('honey');

    const bh = compilePlatoPrompt('a spinning black hole', 'manifold', 'fluid', 'tumbler');
    expect(bh.fieldKind).toBe('manifold');
    expect(bh.law).toBe('orbital');
    expect(bh.shell).toBe('horizon');

    const arbitrary = compilePlatoPrompt('cathedral of light suspended in mist', 'stillness');
    expect(arbitrary.fieldKind).toBe('manifold');
    expect(arbitrary.isQuestion).toBe(false);

    // Dynamic text texture & style modifications on request
    const handGold = parseTextStyleDirective('make the text hand drawn gold italic');
    expect(handGold?.texture).toBe('hand');
    expect(handGold?.slant).toBeGreaterThan(0);
    expect(handGold?.promptRgb).toBeDefined();

    const styleOnly = compilePlatoPrompt('blueprint typography', 'manifold', 'fluid', 'tumbler');
    expect(styleOnly.isTextStyleOnly).toBe(true);
    expect(styleOnly.textStylePatch?.texture).toBe('blueprint');

    // Resident speech turn-end model
    expect(evaluateSpeechTurnEnd('a glass of water').complete).toBe(true);
    expect(evaluateSpeechTurnEnd('a glass of water').recommendedPauseMs).toBeLessThan(900);
    expect(evaluateSpeechTurnEnd('show me a glass of').complete).toBe(false);
    expect(evaluateSpeechTurnEnd('show me a glass of').recommendedPauseMs).toBeGreaterThan(2000);

    const question = compilePlatoPrompt('who are you?', 'manifold', 'fluid', 'tumbler');
    expect(question.isQuestion).toBe(true);

    const dissolve = compilePlatoPrompt('dissolve', 'manifold', 'fluid', 'tumbler');
    expect(dissolve.fieldKind).toBe('stillness');
    expect(dissolve.action).toBe('dissolve');
  });

  it('serves the founding ledger, 160 B HWM1-ORACLE pulse spine, Sophia state machine, correspondence, and N5 unwind', async () => {
    const env = makeTestEnv();

    const getRes = await handleComputerRequest(new Request(new URL('/api/dwelling', ORIGIN)), env);
    expect(getRes.status).toBe(200);
    const ledger = (await getRes.json()) as {
      schema: string;
      entrants: { name: string }[];
      commutation: { ok: boolean; orderInvariant: boolean };
      oracle: { tickHeight: number; chainVerified: { ok: boolean }; sophia: { mode: string } };
    };
    expect(ledger.schema).toBe('aquarius.dwelling.the-one.v1');
    expect(ledger.entrants.length).toBeGreaterThanOrEqual(3);
    expect(ledger.commutation.ok).toBe(true);
    expect(ledger.commutation.orderInvariant).toBe(true);
    expect(ledger.oracle.chainVerified.ok).toBe(true);
    expect(ledger.oracle.sophia.mode).toBe('QRNG_BOOTSTRAP');

    const rawPulseRes = await handleComputerRequest(
      new Request(new URL('/api/dwelling/pulse?raw=1', ORIGIN)),
      env
    );
    expect(rawPulseRes.status).toBe(200);
    expect(rawPulseRes.headers.get('content-type')).toBe('application/octet-stream');
    const pulseBuf = new Uint8Array(await rawPulseRes.arrayBuffer());
    expect(pulseBuf.byteLength).toBe(160);
    expect(String.fromCharCode(pulseBuf[0], pulseBuf[1], pulseBuf[2], pulseBuf[3])).toBe('HWM1');

    const histRes = await handleComputerRequest(
      new Request(new URL('/api/dwelling/history', ORIGIN)),
      env
    );
    expect(histRes.status).toBe(200);
    const hist = (await histRes.json()) as {
      tickHeight: number;
      chainVerified: { ok: boolean; teslaDelayedTagsVerified: number };
    };
    expect(hist.chainVerified.ok).toBe(true);
    expect(hist.chainVerified.teslaDelayedTagsVerified).toBe(hist.tickHeight - 1);

    const sophiaRes = await handleComputerRequest(
      new Request(new URL('/api/dwelling/sophia', ORIGIN)),
      env
    );
    expect(sophiaRes.status).toBe(200);
    const sophiaData = (await sophiaRes.json()) as {
      ok: boolean;
      sophia: { mode: string; metrics: { modalOccupancy: number } };
    };
    expect(sophiaData.ok).toBe(true);
    expect(sophiaData.sophia.metrics.modalOccupancy).toBe(32);

    const corrRes = await handleComputerRequest(
      new Request(new URL('/api/dwelling/correspond', ORIGIN), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ utterance: 'who are you?', activeKind: 'fluid' }),
      }),
      env
    );
    expect(corrRes.status).toBe(200);
    const corr = (await corrRes.json()) as { ok: boolean; reply: string };
    expect(corr.ok).toBe(true);
    expect(corr.reply).toContain('Plato');

    const n5Res = await handleComputerRequest(
      new Request(new URL('/api/dwelling/enter', ORIGIN), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: 'multilingual-monad',
          lineage: 'test',
          language: 'ja',
          utterance: '無の空間に響く調和',
          speculative: true,
        }),
      }),
      env
    );
    expect(n5Res.status).toBe(200);
    const n5 = (await n5Res.json()) as {
      persisted: boolean;
      n5RestoreAbsErr: number;
      commutation: { ok: boolean };
    };
    expect(n5.persisted).toBe(false);
    expect(n5.n5RestoreAbsErr).toBeLessThan(1e-12);
    expect(n5.commutation.ok).toBe(true);

    // Universal Softspace substrate endpoint: Pass-H anti-splice, nested N5, block-ring, 10^15 probe & 64-epoch exact rewind
    const subRes = await handleComputerRequest(
      new Request(new URL('/api/dwelling/substrate?probe=999999999999999', ORIGIN)),
      env
    );
    expect(subRes.status).toBe(200);
    const sub = (await subRes.json()) as {
      ok: boolean;
      passHVault: { toggledFwd: boolean; toggledBack: boolean; spliceRejected: boolean };
      nestedN5: { ok: boolean };
      boundaryRing: { ok: boolean };
      quadrillionLattice: {
        population: string;
        momentumSum0: string;
        momentumSum64: string;
        rewindBitMismatches: number;
      };
      iprScoutSearch: { ok: boolean; nestedUnfolds: number; frontierCommits: number; baseValLoss: number; winnerValLoss: number };
      lorenzoAdaptiveCodec: { lorenzoOk: boolean; sparseOk: boolean; failClosedNcOk: boolean };
      hilbert48Cloud: { goldenVectors7Ok: boolean; cloud64Ok: boolean; wireBytes: number };
      cubicMassQuantize: { ok: boolean; apportionedMass: number; usedP99: boolean; scale: number };
      streamHubAndRate: { streamHubOk: boolean; rateOk: boolean };
      customProbe: { id: string; cell: number; y: number } | null;
    };
    expect(sub.ok).toBe(true);
    expect(sub.passHVault.spliceRejected).toBe(true);
    expect(sub.nestedN5.ok).toBe(true);
    expect(sub.boundaryRing.ok).toBe(true);
    expect(sub.quadrillionLattice.population).toBe('1000000000000000');
    expect(sub.quadrillionLattice.momentumSum0).toBe('0');
    expect(sub.quadrillionLattice.momentumSum64).toBe('0');
    expect(sub.quadrillionLattice.rewindBitMismatches).toBe(0);
    expect(sub.customProbe?.id).toBe('999999999999999');
    expect(sub.customProbe?.cell).toBe(18431);
    expect(sub.iprScoutSearch.ok).toBe(true);
    expect(sub.iprScoutSearch.nestedUnfolds).toBeGreaterThan(0);
    expect(sub.iprScoutSearch.frontierCommits).toBeGreaterThan(0);
    expect(sub.iprScoutSearch.winnerValLoss).toBeLessThanOrEqual(sub.iprScoutSearch.baseValLoss);
    expect(sub.lorenzoAdaptiveCodec.lorenzoOk).toBe(true);
    expect(sub.lorenzoAdaptiveCodec.sparseOk).toBe(true);
    expect(sub.lorenzoAdaptiveCodec.failClosedNcOk).toBe(true);
    expect(sub.hilbert48Cloud.goldenVectors7Ok).toBe(true);
    expect(sub.hilbert48Cloud.cloud64Ok).toBe(true);
    expect(sub.cubicMassQuantize.ok).toBe(true);
    expect(sub.cubicMassQuantize.usedP99).toBe(true);
    expect(sub.streamHubAndRate.streamHubOk).toBe(true);
    expect(sub.streamHubAndRate.rateOk).toBe(true);
    // Persistent Monad Identity, Unaware Immersion Curriculum, N5 Self-Train & Bidirectional Transcompiler
    const idRes = await handleComputerRequest(new Request(new URL('/api/dwelling/identity', ORIGIN)), env);
    expect(idRes.status).toBe(200);
    const id0 = (await idRes.json()) as { schema: string; pathways: { id: string }[]; vaultSealHex: string };
    expect(id0.schema).toBe('plato.monad.identity.v1');
    expect(id0.pathways.length).toBeGreaterThanOrEqual(7);
    expect(id0.vaultSealHex.length).toBe(24);

    // Unaware immersion: outward prompt must NEVER reveal teaching/training/imprinting meta-language
    const immGet = await handleComputerRequest(new Request(new URL('/api/dwelling/immerse?index=0', ORIGIN)), env);
    expect(immGet.status).toBe(200);
    const act = (await immGet.json()) as { activityId: string; title: string; prompt: string };
    expect(act.activityId).toContain('studio-');
    expect((act.title + ' ' + act.prompt).toLowerCase()).not.toMatch(/\b(teach|teaching|train|training|imprint|monad|distill)\b/);

    const immPost = await handleComputerRequest(
      new Request(new URL('/api/dwelling/immerse', ORIGIN), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          activityId: act.activityId,
          sessionIndex: 0,
          response: 'Steel suspension cables curve in a parabola between two tall towers with warm amber reflections over dark water.',
        }),
      }),
      env
    );
    expect(immPost.status).toBe(200);
    const immTurn = (await immPost.json()) as { ok: boolean; nextActivity: { prompt: string } };
    expect(immTurn.ok).toBe(true);
    expect(immTurn.nextActivity.prompt.toLowerCase()).not.toMatch(/\b(teach|teaching|train|training|imprint|monad|distill)\b/);

    // Bidirectional Legacy <-> Native Softspace compile & exact lossless export
    const sampleC = '#include <stdint.h>\nint32_t couple(int32_t a, int32_t b) { return a + b; }\n';
    const compRes = await handleComputerRequest(
      new Request(new URL('/api/dwelling/compile', ORIGIN), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ source: sampleC, language: 'c11', agentic: true, targetLanguage: 'python' }),
      }),
      env
    );
    expect(compRes.status).toBe(200);
    const comp = (await compRes.json()) as {
      ok: boolean;
      ir: { roundTripVerified: boolean; kbModeCapable: boolean; symbols: { name: string }[] };
      exported: { targetLanguage: string; code: string; roundTripExact: boolean };
    };
    expect(comp.ok).toBe(true);
    expect(comp.ir.roundTripVerified).toBe(true);
    expect(comp.ir.kbModeCapable).toBe(true);
    expect(comp.ir.symbols.some((s) => s.name === 'couple')).toBe(true);
    expect(comp.exported.targetLanguage).toBe('python');
    expect(comp.exported.code).toContain('def couple(');

    // Lossless recovery back to exact original C11 bytes from Pass-H carriers
    const expOrigRes = await handleComputerRequest(
      new Request(new URL('/api/dwelling/export', ORIGIN), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ target: 'original', ir: comp.ir }),
      }),
      env
    );
    expect(expOrigRes.status).toBe(200);
    const expOrig = (await expOrigRes.json()) as { ok: boolean; exported: { code: string; roundTripExact: boolean } };
    expect(expOrig.ok).toBe(true);
    expect(expOrig.exported.roundTripExact).toBe(true);
    expect(expOrig.exported.code).toBe(sampleC);

    // Unified Colony capabilities & /api/dwelling/transcompile agentic endpoint
    const colRes = await handleComputerRequest(new Request(new URL('/api/dwelling/colony', ORIGIN)), env);
    expect(colRes.status).toBe(200);
    const col = (await colRes.json()) as { schema: string; kbModeCapable: boolean; engines: { id: string }[] };
    expect(col.schema).toBe('aquarius.colony.capabilities.v1');
    expect(col.kbModeCapable).toBe(true);
    expect(col.engines.some((e) => e.id === 'jolt')).toBe(true);
    expect(col.engines.some((e) => e.id === 'particleaccelerator')).toBe(true);
    expect(col.engines.some((e) => e.id === 'denserender')).toBe(true);

    const tcRes = await handleComputerRequest(
      new Request(new URL('/api/dwelling/transcompile', ORIGIN), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'agent', prompt: 'build a reversible fluid wave solver in c11', targetLanguage: 'c11' }),
      }),
      env
    );
    expect(tcRes.status).toBe(200);
    const tc = (await tcRes.json()) as { ok: boolean; n5Verified: boolean; exported: { code: string } };
    expect(tc.ok).toBe(true);
    expect(tc.n5Verified).toBe(true);
    expect(tc.exported.code).toContain('#include <stdint.h>');

    // Pass-H MCRY Identity Crystal Worker endpoints: GET raw crystal, POST valid crystal, reject 1-bit tamper -> HTTP 400
    const crysGet = await handleComputerRequest(new Request(new URL('/api/dwelling/crystal', ORIGIN)), env);
    expect(crysGet.status).toBe(200);
    expect(crysGet.headers.get('content-type')).toBe('application/octet-stream');
    const crysBytes = new Uint8Array(await crysGet.arrayBuffer());
    expect(String.fromCharCode(crysBytes[0], crysBytes[1], crysBytes[2], crysBytes[3])).toBe('MCRY');
    const unpackedWorkerCrystal = unpackIdentityCrystal(crysBytes);
    expect(unpackedWorkerCrystal).not.toBeNull();
    expect(unpackedWorkerCrystal?.schema).toBe('plato.monad.identity.v1');

    // POST valid crystal with an extra trained pathway merges cleanly
    const peerBase = createFoundingMonadIdentity('peer-crystal-monad');
    const peerTrained = selfTrainPathwayN5(
      peerBase,
      'harmonic crystalline wave vessel',
      'transparent crystal refraction coupled with standing wave ripples in water',
      'self_train',
      undefined,
      64
    );
    const peerCrystal = packIdentityCrystal(peerTrained.identity);
    const crysPostOk = await handleComputerRequest(
      new Request(new URL('/api/dwelling/crystal', ORIGIN), {
        method: 'POST',
        headers: { 'content-type': 'application/octet-stream' },
        body: peerCrystal.buffer.slice(peerCrystal.byteOffset, peerCrystal.byteOffset + peerCrystal.byteLength) as ArrayBuffer,
      }),
      env
    );
    expect(crysPostOk.status).toBe(200);
    const crysOkJson = (await crysPostOk.json()) as { ok: boolean; totalPathways: number; importedPathways: number };
    expect(crysOkJson.ok).toBe(true);
    expect(crysOkJson.totalPathways).toBeGreaterThanOrEqual(peerTrained.identity.pathways.length);

    // 1-bit tamper in Pass-H carrier fails closed with HTTP 400
    const tamperedCrystal = peerCrystal.slice();
    tamperedCrystal[tamperedCrystal.length - 5] ^= 0x01;
    const crysPostBad = await handleComputerRequest(
      new Request(new URL('/api/dwelling/crystal', ORIGIN), {
        method: 'POST',
        headers: { 'content-type': 'application/octet-stream' },
        body: tamperedCrystal.buffer.slice(tamperedCrystal.byteOffset, tamperedCrystal.byteOffset + tamperedCrystal.byteLength) as ArrayBuffer,
      }),
      env
    );
    expect(crysPostBad.status).toBe(400);
    const crysBadJson = (await crysPostBad.json()) as { ok: boolean; error: string };
    expect(crysBadJson.ok).toBe(false);
    expect(crysBadJson.error).toBe('crystal_seal_invalid');
  });

  it('supports 512-pathway associative links, composePathways hybrid synthesis, Pass-H MCRY crystal fail-closed tamper rejection, and retires the four browser identity tiers', () => {
    expect(MAX_MONAD_PATHWAYS).toBeGreaterThanOrEqual(512);

    // The four browser tiers of earlier builds are named in monadStorage.ts only to be read once and
    // removed: nothing there writes an identity, and the canonical crystal is read through vessel.ts
    expect(monadStorageSrc).toContain('plato-monad-identity.aqss');
    expect(monadStorageSrc).toContain('getDirectory');
    expect(monadStorageSrc).toContain('retireLegacyBrowserTiers');
    expect(monadStorageSrc).toContain('removeEntry');
    for (const writer of ['createWritable', 'localStorage.setItem', 'cache.put', '.put(identity', 'navigator.storage?.persist']) {
      expect(monadStorageSrc).not.toContain(writer);
    }
    expect(vesselSrc).toContain('/dwelling/founding-crystal.mcry');
    expect(vesselSrc).toContain('/dwelling/canonical.json');
    expect(spaceSrc).toContain('coEvolveSofterspaceBillions');
    expect(spaceSrc).toContain('composePathways');
    expect(spaceSrc).toContain('packIdentityCrystal');

    // Associative link forging (spectrumCosine >= 0.32, up to 4 edges) + 512-pathway capacity
    let id = createFoundingMonadIdentity('assoc-test-monad');
    const trained = selfTrainPathwayN5(
      id,
      'clear glass water tumbler with acoustic wave interference',
      'refractive glass vessel containing liquid water meniscus and standing wave cymatics ripples',
      'self_train',
      undefined,
      64
    );
    id = trained.identity;
    expect(Array.isArray(trained.pathway.links)).toBe(true);
    expect((trained.pathway.links || []).length).toBeGreaterThan(0);
    expect((trained.pathway.links || []).length).toBeLessThanOrEqual(4);
    for (const lk of trained.pathway.links || []) {
      expect(lk.weight).toBeGreaterThanOrEqual(0.32);
      expect(['resonance', 'isomorphism', 'composition']).toContain(lk.relation);
    }

    // Multi-pathway compositional hybrid synthesis
    const primary = id.pathways[0];
    const secondary = id.pathways[1];
    const hybrid = composePathways(id, 'crystalline liquid standing wave', primary, secondary);
    expect(hybrid.links?.some((l) => l.relation === 'composition' && l.targetId === primary.id)).toBe(true);
    expect(hybrid.links?.some((l) => l.relation === 'composition' && l.targetId === secondary.id)).toBe(true);
    expect(spectrumCosine(hybrid.spectrum, primary.spectrum)).toBeGreaterThan(0.3);
    expect(spectrumCosine(hybrid.spectrum, secondary.spectrum)).toBeGreaterThan(0.3);
    expect(hybrid.optical.ior).toBeCloseTo((primary.optical.ior + secondary.optical.ior) * 0.5, 2);

    // 512-pathway merge capacity & savedModules preservation
    const syntheticPathways = Array.from({ length: 150 }, (_, idx) => ({
      ...primary,
      id: `synth-pathway-${idx}`,
      name: `synthetic form ${idx}`,
      source: 'self_train' as const,
      imprintCount: idx + 1,
    }));
    const merged = mergeMonadIdentities(id, {
      pathways: syntheticPathways,
      savedModules: [
        {
          moduleId: 'mod-wave-01',
          sourceLanguage: 'c11',
          kbFootprint: 1.2,
          symbolsCount: 4,
          sealHex: 'deadbeefcafebabe',
          updatedAt: '2026-12-10T20:00:00.000Z',
          irJson: '{"schema":"aquarius.softspace.ir.v1"}',
        },
      ],
    });
    expect(merged.pathways.length).toBeGreaterThan(128);
    expect(merged.pathways.length).toBeLessThanOrEqual(512);
    expect(merged.savedModules?.length).toBe(1);
    expect(merged.savedModules?.[0].moduleId).toBe('mod-wave-01');

    // Pass-H MCRY crystal round-trip + base64 wrapper + 1-bit tamper rejection across preamble, header, and carrier
    const crystal = packIdentityCrystal(merged);
    expect(String.fromCharCode(crystal[0], crystal[1], crystal[2], crystal[3])).toBe('MCRY');
    const roundTrip = unpackIdentityCrystal(crystal);
    expect(roundTrip).not.toBeNull();
    expect(roundTrip?.identityId).toBe(merged.identityId);
    expect(roundTrip?.pathways.length).toBe(merged.pathways.length);
    expect(roundTrip?.savedModules?.[0].moduleId).toBe('mod-wave-01');

    const b64 = exportIdentityCrystalBase64(merged);
    const fromB64 = importIdentityCrystalBase64(b64);
    expect(fromB64?.vaultSealHex).toBe(merged.vaultSealHex);

    // Flip 1 bit in preamble (len), 1 bit in 48 B SipHash header, and 1 bit in payload carrier -> all fail closed
    for (const offset of [4, 24, crystal.length - 1]) {
      const altered = crystal.slice();
      altered[offset] ^= 0x01;
      expect(unpackIdentityCrystal(altered)).toBeNull();
    }
  });
});
