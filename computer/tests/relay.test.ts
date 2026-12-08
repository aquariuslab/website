import { describe, expect, it } from 'vitest';
import {
  WISP_CLOSE,
  WISP_CONNECT,
  WISP_CONTINUE,
  WISP_DATA,
  WISP_STREAM_TCP,
  encodeWispClose,
  encodeWispContinue,
  encodeWispData,
  handleWispUpgrade,
  parseWispFrame,
} from '../src/worker/wisp';
import { RelayAccountLimiter } from '../src/worker/relayLimiter';
import { sha256Hex } from '../src/worker/crypto';
import type { Env } from '../src/worker/env';
import { createTestD1 } from './helpers/sqliteD1';

function createMockDurableObjectState(): DurableObjectState {
  const store = new Map<string, unknown>();
  return {
    storage: {
      async get(key: string) {
        return store.get(key);
      },
      async put(key: string, val: unknown) {
        store.set(key, val);
      },
    },
  } as unknown as DurableObjectState;
}

describe('Wisp relay framing, airgap retirement, and per-account limits', () => {
  it('encodes and decodes Wisp v1 CONNECT, DATA, CONTINUE, and CLOSE frames', () => {
    const hostBytes = new TextEncoder().encode('www.iana.org');
    const connectBuf = new Uint8Array(8 + hostBytes.length);
    const dv = new DataView(connectBuf.buffer);
    dv.setUint8(0, WISP_CONNECT);
    dv.setUint32(1, 7, true);
    dv.setUint8(5, WISP_STREAM_TCP);
    dv.setUint16(6, 443, true);
    connectBuf.set(hostBytes, 8);

    const parsedConnect = parseWispFrame(connectBuf);
    expect(parsedConnect).toEqual({
      type: WISP_CONNECT,
      streamId: 7,
      streamType: WISP_STREAM_TCP,
      port: 443,
      hostname: 'www.iana.org',
    });

    const dataFrame = encodeWispData(7, new Uint8Array([1, 2, 3, 4]));
    const parsedData = parseWispFrame(dataFrame);
    expect(parsedData?.type).toBe(WISP_DATA);
    if (parsedData?.type === WISP_DATA) {
      expect(parsedData.streamId).toBe(7);
      expect(Array.from(parsedData.payload)).toEqual([1, 2, 3, 4]);
    }

    const contFrame = encodeWispContinue(0, 128);
    expect(contFrame[0]).toBe(WISP_CONTINUE);
    expect(new DataView(contFrame.buffer).getUint32(5, true)).toBe(128);

    const closeFrame = encodeWispClose(7, 0x42);
    const parsedClose = parseWispFrame(closeFrame);
    expect(parsedClose).toEqual({ type: WISP_CLOSE, streamId: 7, reason: 0x42 });
  });

  it('refuses unsigned WebSocket sessions on /wisp with 401 HTTPC_AIRGAP_AUTH_REQUIRED and retires raw Wisp passthrough to 410 Gone for signed-in sessions', async () => {
    const { db } = createTestD1();
    const env = {
      DB: db,
      RELAY_LIMITER: {} as DurableObjectNamespace,
      ASSETS: {} as Fetcher,
    } as Env;

    const noCookieReq = new Request('https://computer.aquariuslab.org/wisp/', {
      headers: { upgrade: 'websocket' },
    });
    const r1 = await handleWispUpgrade(noCookieReq, env);
    expect(r1.status).toBe(401);
    expect(await r1.json()).toMatchObject({ code: 'HTTPC_AIRGAP_AUTH_REQUIRED' });

    const badCookieReq = new Request('https://computer.aquariuslab.org/wisp/', {
      headers: {
        upgrade: 'websocket',
        cookie: 'aq_session=' + 'a'.repeat(64),
      },
    });
    const r2 = await handleWispUpgrade(badCookieReq, env);
    expect(r2.status).toBe(401);
    expect(await r2.json()).toMatchObject({ code: 'HTTPC_AIRGAP_AUTH_REQUIRED' });

    const nonWsReq = new Request('https://computer.aquariuslab.org/wisp/');
    const r3 = await handleWispUpgrade(nonWsReq, env);
    expect(r3.status).toBe(426);

    const crossOriginReq = new Request('https://computer.aquariuslab.org/wisp/', {
      headers: {
        upgrade: 'websocket',
        origin: 'https://evil.example',
      },
    });
    const r4 = await handleWispUpgrade(crossOriginReq, env);
    expect(r4.status).toBe(403);

    // Authenticated session receives 410 Gone (raw Wisp TCP passthrough retired in favor of httpc)
    const rawToken = 'b'.repeat(64);
    const hash = await sha256Hex(rawToken);
    const now = Date.now();
    await db
      .prepare('INSERT INTO accounts (id, email, created_at, last_signin_at) VALUES (?, ?, ?, ?)')
      .bind('acct-wisp-1', 'user@aquariuslab.org', now, now)
      .run();
    await db
      .prepare(
        'INSERT INTO sessions (session_hash, account_id, email, created_at, expires_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .bind(hash, 'acct-wisp-1', 'user@aquariuslab.org', now, now + 60_000, now)
      .run();

    const authWsReq = new Request('https://computer.aquariuslab.org/wisp/', {
      headers: {
        upgrade: 'websocket',
        cookie: `aq_session=${rawToken}`,
      },
    });
    const r5 = await handleWispUpgrade(authWsReq, env);
    expect(r5.status).toBe(410);
    expect(await r5.json()).toMatchObject({ code: 'HTTPC_WISP_RETIRED' });
  });

  it('enforces per-account concurrent connection, hourly connection, and daily byte quotas in RelayAccountLimiter', async () => {
    const state = createMockDurableObjectState();
    const limiter = new RelayAccountLimiter(state, {
      RELAY_MAX_CONCURRENT_CONNS: '2',
      RELAY_MAX_CONNS_PER_HOUR: '3',
      RELAY_MAX_BYTES_PER_DAY: '1000',
    } as Env);

    // Acquire 2 concurrent connections -> allowed
    expect((await limiter.fetch(new Request('https://limiter/acquire', { method: 'POST' }))).status).toBe(200);
    expect((await limiter.fetch(new Request('https://limiter/acquire', { method: 'POST' }))).status).toBe(200);

    // 3rd concurrent connection -> refused (429)
    const overConc = await limiter.fetch(new Request('https://limiter/acquire', { method: 'POST' }));
    expect(overConc.status).toBe(429);
    expect(await overConc.json()).toMatchObject({ allowed: false, reason: 'max_concurrent_connections' });

    // Release 1 -> can acquire 3rd hourly connection
    await limiter.fetch(
      new Request('https://limiter/release', {
        method: 'POST',
        body: JSON.stringify({ bytes: 400 }),
      })
    );
    expect((await limiter.fetch(new Request('https://limiter/acquire', { method: 'POST' }))).status).toBe(200);

    // Release 1 -> 4th connection in the same hour is refused (hourly cap = 3)
    await limiter.fetch(
      new Request('https://limiter/release', {
        method: 'POST',
        body: JSON.stringify({ bytes: 100 }),
      })
    );
    const overHour = await limiter.fetch(new Request('https://limiter/acquire', { method: 'POST' }));
    expect(overHour.status).toBe(429);
    expect(await overHour.json()).toMatchObject({ allowed: false, reason: 'max_hourly_connections' });

    // Byte quota exceeded (>1000 bytes)
    const overBytes = await limiter.fetch(
      new Request('https://limiter/usage', {
        method: 'POST',
        body: JSON.stringify({ bytes: 600 }),
      })
    );
    expect(overBytes.status).toBe(429);
    expect(await overBytes.json()).toMatchObject({ allowed: false, reason: 'max_daily_bytes' });
  });
});
