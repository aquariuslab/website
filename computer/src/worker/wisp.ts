import type { Env } from './env';
import { getAuthenticatedSession } from './auth';
import {
  buildAirgapAuthRequiredResponse,
  isAllowedHttpcOrigin,
} from './httpcAirgap';

// Wisp v1 packet types (retained for binary framing test compatibility)
export const WISP_CONNECT = 0x01;
export const WISP_DATA = 0x02;
export const WISP_CONTINUE = 0x03;
export const WISP_CLOSE = 0x04;

// Wisp v1 stream types
export const WISP_STREAM_TCP = 0x01;
export const WISP_STREAM_UDP = 0x02;

// Wisp v1 close reasons
export const WISP_CLOSE_UNKNOWN = 0x01;
export const WISP_CLOSE_VOLUNTARY = 0x02;
export const WISP_CLOSE_UNEXPECTED = 0x03;
export const WISP_CLOSE_INVALID_INFO = 0x41;
export const WISP_CLOSE_UNREACHABLE = 0x42;
export const WISP_CLOSE_TIMEOUT = 0x43;
export const WISP_CLOSE_REFUSED = 0x44;
export const WISP_CLOSE_THROTTLED = 0x48;

export const INITIAL_BUFFER_SIZE = 128;

export type ParsedWispFrame =
  | { type: typeof WISP_CONNECT; streamId: number; streamType: number; port: number; hostname: string }
  | { type: typeof WISP_DATA; streamId: number; payload: Uint8Array }
  | { type: typeof WISP_CLOSE; streamId: number; reason: number };

export function parseWispFrame(raw: Uint8Array): ParsedWispFrame | null {
  if (raw.byteLength < 5) return null;
  const view = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
  const type = view.getUint8(0);
  const streamId = view.getUint32(1, true);

  if (type === WISP_CONNECT) {
    if (raw.byteLength < 8) return null;
    const streamType = view.getUint8(5);
    const port = view.getUint16(6, true);
    const hostname = new TextDecoder().decode(raw.subarray(8));
    return { type: WISP_CONNECT, streamId, streamType, port, hostname };
  }

  if (type === WISP_DATA) {
    return { type: WISP_DATA, streamId, payload: raw.subarray(5) };
  }

  if (type === WISP_CLOSE) {
    const reason = raw.byteLength >= 6 ? view.getUint8(5) : WISP_CLOSE_UNKNOWN;
    return { type: WISP_CLOSE, streamId, reason };
  }

  return null;
}

export function encodeWispContinue(streamId: number, bufferRemaining: number): Uint8Array {
  const buf = new Uint8Array(9);
  const view = new DataView(buf.buffer);
  view.setUint8(0, WISP_CONTINUE);
  view.setUint32(1, streamId, true);
  view.setUint32(5, bufferRemaining, true);
  return buf;
}

export function encodeWispData(streamId: number, payload: Uint8Array): Uint8Array {
  const buf = new Uint8Array(5 + payload.byteLength);
  const view = new DataView(buf.buffer);
  view.setUint8(0, WISP_DATA);
  view.setUint32(1, streamId, true);
  buf.set(payload, 5);
  return buf;
}

export function encodeWispClose(streamId: number, reason: number): Uint8Array {
  const buf = new Uint8Array(6);
  const view = new DataView(buf.buffer);
  view.setUint8(0, WISP_CLOSE);
  view.setUint32(1, streamId, true);
  view.setUint8(5, reason);
  return buf;
}

/**
 * Legacy `/wisp` and `/wisp/` endpoint:
 * - Unauthenticated upgrade requests ALWAYS fail closed with HTTP 401 `HTTPC_AIRGAP_AUTH_REQUIRED`.
 * - Raw unverified TCP Wisp passthrough is retired (HTTP 410 `HTTPC_WISP_RETIRED` for signed-in callers);
 *   all authenticated shell internet egress runs through the mathematical `httpc` airgap (`/api/httpc/*`).
 */
export async function handleWispUpgrade(
  request: Request,
  env: Env
): Promise<Response> {
  const upgrade = request.headers.get('upgrade');
  if (!upgrade || upgrade.toLowerCase() !== 'websocket') {
    return new Response('Expected WebSocket upgrade', {
      status: 426,
      headers: { 'cache-control': 'no-store' },
    });
  }

  const originHeader = request.headers.get('origin');
  if (originHeader && !isAllowedHttpcOrigin(originHeader, request.url, env)) {
    return new Response('Forbidden origin', {
      status: 403,
      headers: { 'cache-control': 'no-store' },
    });
  }

  // Strictly fail closed for guests with 401 HTTPC_AIRGAP_AUTH_REQUIRED
  const session = await getAuthenticatedSession(request, env);
  if (!session) {
    return buildAirgapAuthRequiredResponse(request, env);
  }

  // Raw unverified Wisp TCP passthrough has been retired in favor of httpc airgap
  return new Response(
    JSON.stringify({
      code: 'HTTPC_WISP_RETIRED',
      error:
        'Raw Wisp TCP passthrough is retired. Use /api/httpc/exec with blind single-use httpc credentials.',
      endpoints: {
        config: '/api/httpc/config',
        issue: '/api/httpc/issue',
        exec: '/api/httpc/exec',
      },
    }),
    {
      status: 410,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      },
    }
  );
}
