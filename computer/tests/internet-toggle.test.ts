import { describe, expect, it } from 'vitest';
import {
  HTTPC_INTERNET_OFF,
  HTTPC_INTERNET_OFF_MESSAGE,
  HttpcAirgapError,
  createHttpcShellTransport,
} from '../src/client/runtime/httpcShellTransport';

function countingFetch() {
  const calls: string[] = [];
  const fn = (async (input: RequestInfo | URL) => {
    calls.push(new URL(String(input)).pathname);
    return new Response(JSON.stringify({ authenticated: false }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }) as typeof fetch;
  return { calls, fn };
}

describe('internet on / off gate on the httpc shell transport', () => {
  it('defaults to internet on', () => {
    const transport = createHttpcShellTransport({ gatewayOrigin: 'https://computer.aquariuslab.org' });
    expect(transport.isInternetEnabled()).toBe(true);
  });

  it('answers egress locally and immediately with zero network calls when off', async () => {
    const { calls, fn } = countingFetch();
    const transport = createHttpcShellTransport({
      gatewayOrigin: 'https://computer.aquariuslab.org',
      fetchFn: fn,
      internetEnabled: false,
    });

    const t0 = Date.now();
    const outcome = await transport.tryHandleShellCommand('curl https://example.org/');
    expect(Date.now() - t0).toBeLessThan(200);
    expect(outcome.handled).toBe(true);
    expect(outcome.exitCode).toBe(7);
    expect(outcome.stderr).toContain(HTTPC_INTERNET_OFF_MESSAGE);

    await expect(transport.exec({ url: 'https://example.org/' })).rejects.toMatchObject({
      code: HTTPC_INTERNET_OFF,
    });
    await expect(transport.exec({ url: 'https://example.org/' })).rejects.toBeInstanceOf(HttpcAirgapError);

    const status = await transport.tryHandleShellCommand('httpc status');
    expect(status.exitCode).toBe(0);
    expect(status.stdout).toContain(HTTPC_INTERNET_OFF_MESSAGE);

    await transport.refreshSession();
    expect(calls).toEqual([]);
  });

  it('re-opens egress when switched back on and notifies subscribers', async () => {
    const { calls, fn } = countingFetch();
    const transport = createHttpcShellTransport({
      gatewayOrigin: 'https://computer.aquariuslab.org',
      fetchFn: fn,
      internetEnabled: false,
    });
    let notified = 0;
    transport.subscribe(() => {
      notified += 1;
    });

    transport.setInternetEnabled(true);
    expect(transport.isInternetEnabled()).toBe(true);
    expect(notified).toBe(1);

    await transport.refreshSession();
    expect(calls.length).toBeGreaterThan(0);
  });
});
