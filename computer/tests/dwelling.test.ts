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
import spaceSrc from '../src/client/IndefiniteSpace.tsx?raw';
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
  it('mounts pure native softspace at root with zero buttons, zero legacy WebGL offload, edge-to-edge iOS glass, zero cursor, and selectable text only', () => {
    expect(mainSrc).toContain('IndefiniteSpace');
    expect(mainSrc).not.toContain('import { App }');
    for (const tag of ['<button', '<label', '<nav', '<header', '<footer', '<aside', '<select', '<menu', '<h1', '<h2', '<p>']) {
      expect(spaceSrc.toLowerCase()).not.toContain(tag);
      expect(indexHtmlSrc.toLowerCase()).not.toContain(tag);
    }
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

    // Mic requested on landing & Shift+Enter newline
    expect(spaceSrc).toContain('requestMicAndStartVoice()');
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
  });
});
