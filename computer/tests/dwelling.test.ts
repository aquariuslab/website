import { describe, expect, it } from 'vitest';
import { handleComputerRequest } from '../src/worker/index';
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

describe('indefinite space purity & dwelling commutation bus', () => {
  it('mounts pure negative space at root with zero buttons, zero labels, and zero UI chrome', () => {
    expect(mainSrc).toContain('IndefiniteSpace');
    expect(mainSrc).not.toContain('import { App }');
    for (const tag of ['<button', '<label', '<nav', '<header', '<footer', '<aside', '<select', '<menu']) {
      expect(spaceSrc.toLowerCase()).not.toContain(tag);
      expect(indexHtmlSrc.toLowerCase()).not.toContain(tag);
    }
    expect(spaceSrc).toContain('<canvas');
    expect(spaceSrc).toContain('<textarea');
    expect(indexHtmlSrc).toContain('<div id="root"></div>');
  });

  it('serves the founding harmonic ledger, proves abelian commutation, and runs N5 speculative unwind', async () => {
    const env = makeTestEnv();

    const getRes = await handleComputerRequest(new Request(new URL('/api/dwelling', ORIGIN)), env);
    expect(getRes.status).toBe(200);
    const ledger = (await getRes.json()) as {
      schema: string;
      entrants: { name: string }[];
      commutation: { ok: boolean; orderInvariant: boolean };
    };
    expect(ledger.schema).toBe('aquarius.dwelling.the-one.v1');
    expect(ledger.entrants.length).toBeGreaterThanOrEqual(3);
    expect(ledger.commutation.ok).toBe(true);
    expect(ledger.commutation.orderInvariant).toBe(true);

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
