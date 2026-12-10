import { describe, expect, it } from 'vitest';
import { handleComputerRequest } from '../src/worker/index';
import { compilePlatoPrompt } from '../src/client/plato/compiler';
import type { Env } from '../src/worker/env';
import spaceSrc from '../src/client/IndefiniteSpace.tsx?raw';
import indexHtmlSrc from '../src/client/index.html?raw';
import mainSrc from '../src/client/main.tsx?raw';

const ORIGIN = 'https://' + 'computer.aquariuslab.org';

function makeTestEnv(): Env {
  return {
    APP_ORIGIN: ORIGIN,
    ACCOUNT_ORIGIN: 'https://' + 'account.aquariuslab.org',
    COOKIE_DOMAIN: '.aquariuslab.org',
    COOKIE_SECURE: 'true',
  };
}

describe('Plato innerface purity, Sophia HWM1-ORACLE spine, and dwelling commutation bus', () => {
  it('mounts pure negative space at root with zero buttons, zero labels, zero headings, and zero DOM text overlays', () => {
    expect(mainSrc).toContain('IndefiniteSpace');
    expect(mainSrc).not.toContain('import { App }');
    for (const tag of ['<button', '<label', '<nav', '<header', '<footer', '<aside', '<select', '<menu', '<h1', '<h2', '<p>']) {
      expect(spaceSrc.toLowerCase()).not.toContain(tag);
      expect(indexHtmlSrc.toLowerCase()).not.toContain(tag);
    }
    expect(spaceSrc).toContain('<canvas');
    expect(spaceSrc).toContain('<textarea');
    expect(indexHtmlSrc).toContain('<div id="root"></div>');
  });

  it('compiles natural prompts into full-contact vessels, boundless 3D arrays, live controls, or geometric correspondence', () => {
    const water = compilePlatoPrompt('a glass of water', 'harmonic');
    expect(water.kind).toBe('vessel');
    expect(water.material?.id).toBe('water');
    expect(water.vessel?.visible).toBe(true);

    const spill = compilePlatoPrompt('spill it', 'vessel');
    expect(spill.kind).toBe('vessel');
    expect(spill.action).toBe('spill');
    expect(spill.tiltTargetRad).toBeGreaterThan(1.0);

    const rev = compilePlatoPrompt('reverse', 'vessel');
    expect(rev.kind).toBe('vessel');
    expect(rev.timeDirection).toBe(-1);

    const honey = compilePlatoPrompt('fill with golden honey', 'vessel');
    expect(honey.kind).toBe('vessel');
    expect(honey.material?.id).toBe('honey');

    const bh = compilePlatoPrompt('a spinning black hole', 'vessel');
    expect(bh.kind).toBe('universe');
    expect(bh.archetype).toBe('black_hole');

    const arbitrary = compilePlatoPrompt('cathedral of light suspended in mist', 'harmonic');
    expect(arbitrary.kind).toBe('universe');
    expect(arbitrary.isQuestion).toBe(false);

    const question = compilePlatoPrompt('who are you?', 'vessel');
    expect(question.isQuestion).toBe(true);
    expect(question.kind).toBe('vessel');

    const dissolve = compilePlatoPrompt('dissolve', 'vessel');
    expect(dissolve.kind).toBe('harmonic');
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

    // Exact 160-byte raw binary HWM1-ORACLE pulse
    const rawPulseRes = await handleComputerRequest(
      new Request(new URL('/api/dwelling/pulse?raw=1', ORIGIN)),
      env
    );
    expect(rawPulseRes.status).toBe(200);
    expect(rawPulseRes.headers.get('content-type')).toBe('application/octet-stream');
    const pulseBuf = new Uint8Array(await rawPulseRes.arrayBuffer());
    expect(pulseBuf.byteLength).toBe(160);
    expect(String.fromCharCode(pulseBuf[0], pulseBuf[1], pulseBuf[2], pulseBuf[3])).toBe('HWM1');

    // Pulse history chain & TESLA delayed disclosure proof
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

    // Sophia saturation telemetry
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

    // Plato correspondence endpoint
    const corrRes = await handleComputerRequest(
      new Request(new URL('/api/dwelling/correspond', ORIGIN), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ utterance: 'who are you?', activeKind: 'vessel' }),
      }),
      env
    );
    expect(corrRes.status).toBe(200);
    const corr = (await corrRes.json()) as { ok: boolean; reply: string };
    expect(corr.ok).toBe(true);
    expect(corr.reply).toContain('Plato');

    // Abelian commutation + N5 speculative unwind
    const commRes = await handleComputerRequest(
      new Request(new URL('/api/dwelling/commute', ORIGIN), { method: 'POST' }),
      env
    );
    expect(commRes.status).toBe(200);
    const comm = (await commRes.json()) as {
      ok: boolean;
      orderInvariant: boolean;
      maxCommutatorErr: number;
    };
    expect(comm.ok).toBe(true);
    expect(comm.orderInvariant).toBe(true);
    expect(comm.maxCommutatorErr).toBeLessThan(1e-12);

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
      entry: { wheel256B64: string; daat: { bytes: number }; hwm1: { bytes: number } };
    };
    expect(n5.persisted).toBe(false);
    expect(n5.n5RestoreAbsErr).toBeLessThan(1e-12);
    expect(n5.commutation.ok).toBe(true);
    expect(n5.entry.daat.bytes).toBe(20);
    expect(n5.entry.hwm1.bytes).toBe(160);
  });
});
