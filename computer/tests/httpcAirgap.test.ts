import { beforeEach, describe, expect, it } from 'vitest';
import {
  HTTPC_AIRGAP_AUTH_REQUIRED,
  HTTPC_AUTHENTICATED_STATUS_LABEL,
  HTTPC_GUEST_STATUS_LABEL,
  HTTPC_SHELL_SCHEMA,
  HTTPC_TICKET_DOMAIN,
  HttpcAirgapError,
  blindRsaPrepare,
  bytesToBase64Url,
  canonicalJson,
  computeMirrorCommitmentSha256,
  createHttpcShellTransport,
  encodeShellOperation,
  parseHttpcShellCommand,
  randomHex,
  sha256HexBytes,
  sha256HexString,
  verifyMerkleProof,
  verifyShellContentProof,
  type HttpcAuthorityConfig,
  type HttpcIssueResponse,
  type HttpcShellIntent,
  type HttpcTicketPayload,
} from '../src/client/runtime/httpcShellTransport';
import {
  HTTPC_QUOTIENT_CLASSES,
  HTTPC_QUOTIENT_STATES,
  buildQuotientMerkleProof,
  getQuotientMerkleTree,
  initialActiveHolderQuotientClass,
  resetIsolateHttpcStateForTests,
  verifyQuotientEquivariance,
  type HttpcAirgapDeps,
} from '../src/worker/httpcAirgap';
import { handleComputerRequest } from '../src/worker/index';
import { RelayAccountLimiter } from '../src/worker/relayLimiter';
import { sha256Hex } from '../src/worker/crypto';
import type { Env } from '../src/worker/env';
import { createTestD1 } from './helpers/sqliteD1';

function createMemoryLimiterNamespace(envOverrides: Partial<Env> = {}): DurableObjectNamespace {
  const instances = new Map<string, RelayAccountLimiter>();
  return {
    idFromName(name: string) {
      return name as unknown as DurableObjectId;
    },
    get(id: DurableObjectId) {
      const key = String(id);
      let inst = instances.get(key);
      if (!inst) {
        const store = new Map<string, unknown>();
        const state = {
          storage: {
            async get(k: string) {
              return store.get(k);
            },
            async put(k: string, v: unknown) {
              store.set(k, v);
            },
          },
        } as unknown as DurableObjectState;
        inst = new RelayAccountLimiter(state, envOverrides as Env);
        instances.set(key, inst);
      }
      return {
        fetch(input: RequestInfo | URL, init?: RequestInit) {
          const req = input instanceof Request ? input : new Request(String(input), init);
          return inst!.fetch(req);
        },
      } as unknown as DurableObjectStub;
    },
  } as unknown as DurableObjectNamespace;
}

async function seedAuthenticatedSession(
  db: D1Database,
  accountId = 'acct-httpc-1',
  email = 'alice@aquariuslab.org'
): Promise<string> {
  const rawToken = randomHex(32);
  const hash = await sha256Hex(rawToken);
  const now = Date.now();
  await db
    .prepare('INSERT INTO accounts (id, email, created_at, last_signin_at) VALUES (?, ?, ?, ?)')
    .bind(accountId, email, now, now)
    .run();
  await db
    .prepare(
      'INSERT INTO sessions (session_hash, account_id, email, created_at, expires_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .bind(hash, accountId, email, now, now + 3_600_000, now)
    .run();
  return `aq_session=${rawToken}`;
}

function makeEnv(db: D1Database, overrides: Partial<Env> = {}): Env {
  return {
    DB: db,
    RELAY_LIMITER: createMemoryLimiterNamespace(),
    ACCOUNT_ORIGIN: 'https://account.aquariuslab.org',
    APP_ORIGIN: 'https://computer.aquariuslab.org',
    COOKIE_DOMAIN: '.aquariuslab.org',
    COOKIE_SECURE: 'true',
    HTTPC_EPOCH: '2026-12-test',
    ...overrides,
  };
}

function createMockUpstreamDeps(routes: {
  dns?: Record<string, { A?: string[]; AAAA?: string[] }>;
  http?: Record<string, () => Response>;
}): HttpcAirgapDeps {
  const dohFetchFn = (async (input: RequestInfo | URL) => {
    const u = new URL(String(input));
    const name = (u.searchParams.get('name') || '').toLowerCase();
    const rrtype = u.searchParams.get('type') || 'A';
    const rec = routes.dns?.[name];
    if (!rec) {
      return Response.json({ Status: 3, Answer: [] });
    }
    const ips = rrtype === 'A' ? rec.A || [] : rec.AAAA || [];
    const typeCode = rrtype === 'A' ? 1 : 28;
    return Response.json({
      Status: 0,
      Answer: ips.map((ip) => ({ type: typeCode, data: ip })),
    });
  }) as typeof fetch;

  const fetchFn = (async (input: RequestInfo | URL) => {
    const urlStr = String(input);
    const handler = routes.http?.[urlStr];
    if (!handler) {
      return new Response('not mocked: ' + urlStr, { status: 404 });
    }
    return handler();
  }) as typeof fetch;

  return { fetchFn, dohFetchFn };
}

describe('Mathematical httpc Shell Airgap (conjugate quotient + blind credentials + SSRF + content proofs)', () => {
  beforeEach(() => {
    resetIsolateHttpcStateForTests();
  });

  it('exhaustively verifies conjugate quotient equivariance G(pi(s), a) = (o, pi(t)) across all 33,280 edges and Merkle proofs', async () => {
    const ev = verifyQuotientEquivariance();
    expect(ev.states).toBe(HTTPC_QUOTIENT_STATES);
    expect(ev.states).toBe(4160);
    expect(ev.classes).toBe(HTTPC_QUOTIENT_CLASSES);
    expect(ev.classes).toBe(2884);
    expect(ev.edges).toBe(33280);

    const merkle = await getQuotientMerkleTree();
    const initial = initialActiveHolderQuotientClass();
    const proof = buildQuotientMerkleProof(merkle, initial);
    expect(await verifyMerkleProof(merkle.root, merkle.count, proof)).toBe(true);

    // Tampered leaf value MUST fail Merkle proof verification
    const tampered = { ...proof, value: [[0, 0]] };
    expect(await verifyMerkleProof(merkle.root, merkle.count, tampered)).toBe(false);
  });

  it('enforces strict fail-closed guest isolation (401 HTTPC_AIRGAP_AUTH_REQUIRED) on every shell internet endpoint', async () => {
    const { db } = createTestD1();
    const env = makeEnv(db);

    const guestRequests = [
      new Request('https://computer.aquariuslab.org/api/httpc/config'),
      new Request('https://computer.aquariuslab.org/api/httpc/issue', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ epoch: '2026-12-test', scope: 'shell:egress:get-head', blinded: 'x' }),
      }),
      new Request('https://computer.aquariuslab.org/api/httpc/exec', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{}',
      }),
      new Request('https://computer.aquariuslab.org/httpc-shell/status'),
      new Request('https://computer.aquariuslab.org/httpc-shell/exec', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{}',
      }),
      new Request('https://computer.aquariuslab.org/wisp/', {
        headers: { upgrade: 'websocket' },
      }),
    ];

    for (const req of guestRequests) {
      const resp = await handleComputerRequest(req, env);
      expect(resp.status, `expected 401 for ${req.url}`).toBe(401);
      const body = (await resp.json()) as { code?: string; signInUrl?: string };
      expect(body.code).toBe(HTTPC_AIRGAP_AUTH_REQUIRED);
      expect(body.signInUrl).toContain('https://account.aquariuslab.org/signin');
    }

    // Client transport guest command shim fails closed cleanly with 401 HTTPC_AIRGAP_AUTH_REQUIRED
    const transport = createHttpcShellTransport({
      gatewayOrigin: 'https://computer.aquariuslab.org',
      fetchFn: (input, init) => handleComputerRequest(new Request(String(input), init), env),
    });
    const sess = await transport.refreshSession();
    expect(sess.authenticated).toBe(false);
    expect(sess.statusLabel).toBe(HTTPC_GUEST_STATUS_LABEL);

    const outcome = await transport.tryHandleShellCommand('netget https://example.org/hello.txt');
    expect(outcome.handled).toBe(true);
    expect(outcome.exitCode).toBe(7);
    expect(outcome.authRequired).toBe(true);
    expect(outcome.stderr).toContain(HTTPC_AIRGAP_AUTH_REQUIRED);
  });

  it('fails closed deterministically with 401 HTTPC_AIRGAP_AUTH_REQUIRED for guests on static preview hosts (404 / unreachable Worker) without calling /api/httpc/config', async () => {
    const fetchedPaths: string[] = [];
    const staticPreviewFetch = (async (input: RequestInfo | URL) => {
      const path = new URL(String(input)).pathname;
      fetchedPaths.push(path);
      return new Response('Not Found', { status: 404 });
    }) as typeof fetch;

    const transport = createHttpcShellTransport({
      gatewayOrigin: 'http://127.0.0.1:18795',
      fetchFn: staticPreviewFetch,
    });

    await expect(transport.exec({ url: 'https://example.com/' })).rejects.toMatchObject({
      name: 'HttpcAirgapError',
      code: HTTPC_AIRGAP_AUTH_REQUIRED,
      status: 401,
    } satisfies Partial<HttpcAirgapError>);

    // Must probe /api/me once and NEVER touch /api/httpc/config for an unauthenticated guest
    expect(fetchedPaths).toEqual(['/api/me']);

    // Subsequent guest netget command fails closed immediately with zero additional network calls
    const outcome = await transport.tryHandleShellCommand('netget https://example.com/');
    expect(outcome.handled).toBe(true);
    expect(outcome.exitCode).toBe(7);
    expect(outcome.authRequired).toBe(true);
    expect(outcome.stderr).toContain(`401 ${HTTPC_AIRGAP_AUTH_REQUIRED}`);
    expect(fetchedPaths).toEqual(['/api/me']);
  });

  it('completes full authenticated blind-credential + quotient-proof + mirror-commitment + content-proof roundtrip across computer and visualizer CORS origins', async () => {
    const { db } = createTestD1();
    const env = makeEnv(db);
    const cookie = await seedAuthenticatedSession(db);
    const deps = createMockUpstreamDeps({
      dns: {
        'example.org': { A: ['93.184.216.34'] },
      },
      http: {
        'https://example.org/hello.txt': () =>
          new Response('hello from verified httpc airgap\n', {
            status: 200,
            statusText: 'OK',
            headers: { 'content-type': 'text/plain; charset=utf-8' },
          }),
      },
    });

    // Simulate cross-origin visualizer.aquariuslab.org calling computer.aquariuslab.org with credentials
    const issuedBodies: string[] = [];
    const transport = createHttpcShellTransport({
      gatewayOrigin: 'https://computer.aquariuslab.org',
      fetchFn: async (input, init) => {
        const headers = new Headers(init?.headers);
        headers.set('cookie', cookie);
        headers.set('origin', 'https://visualizer.aquariuslab.org');
        const urlStr = String(input);
        if (urlStr.endsWith('/api/httpc/issue') && typeof init?.body === 'string') {
          issuedBodies.push(init.body);
        }
        const resp = await handleComputerRequest(
          new Request(urlStr, { ...init, headers }),
          env,
          deps
        );
        expect(resp.headers.get('access-control-allow-origin')).toBe(
          'https://visualizer.aquariuslab.org'
        );
        expect(resp.headers.get('access-control-allow-credentials')).toBe('true');
        return resp;
      },
    });

    const session = await transport.refreshSession();
    expect(session.authenticated).toBe(true);
    expect(session.email).toBe('alice@aquariuslab.org');
    expect(session.statusLabel).toBe(HTTPC_AUTHENTICATED_STATUS_LABEL);

    const outcome = await transport.tryHandleShellCommand(
      'netget --proof https://example.org/hello.txt'
    );
    expect(outcome.handled).toBe(true);
    expect(outcome.exitCode).toBe(0);
    expect(outcome.stdout).toContain('hello from verified httpc airgap');
    expect(outcome.stdout).toContain('[httpc proof verified]');
    expect(outcome.result?.verified).toBe(true);
    expect(outcome.result?.proof.body.resolved_ip).toBe('93.184.216.34');
    expect(outcome.result?.quotientTransition.from).not.toBe(outcome.result?.quotientTransition.to);

    // Blindness invariant: issuer request NEVER saw the destination URL or host
    expect(issuedBodies).toHaveLength(1);
    expect(issuedBodies[0]).not.toContain('example.org');
    expect(issuedBodies[0]).not.toContain('hello.txt');

    // Untrusted cross-origin preflight/requests are rejected with 403
    const evilResp = await handleComputerRequest(
      new Request('https://computer.aquariuslab.org/api/httpc/config', {
        headers: { cookie, origin: 'https://evil.example' },
      }),
      env,
      deps
    );
    expect(evilResp.status).toBe(403);
  });

  it('blocks single-use ticket replay (409), intent/mirror seam tampering (400), and hostile content substitution', async () => {
    const { db } = createTestD1();
    const env = makeEnv(db);
    const cookie = await seedAuthenticatedSession(db);
    const deps = createMockUpstreamDeps({
      dns: { 'example.org': { A: ['93.184.216.34'] } },
      http: {
        'https://example.org/a': () =>
          new Response('authentic payload', {
            status: 200,
            headers: { 'content-type': 'text/plain' },
          }),
      },
    });

    const cfgResp = await handleComputerRequest(
      new Request('https://computer.aquariuslab.org/api/httpc/config', {
        headers: { cookie },
      }),
      env,
      deps
    );
    const config = (await cfgResp.json()) as HttpcAuthorityConfig;

    const opBytes = encodeShellOperation('GET', 'https://example.org/a');
    const opSha = await sha256HexBytes(opBytes);
    const mirrorSha = await computeMirrorCommitmentSha256(opBytes);
    const intent: HttpcShellIntent = {
      schema: HTTPC_SHELL_SCHEMA,
      audience: config.audience,
      epoch: config.epoch,
      scope: config.scope,
      method: 'GET',
      url: 'https://example.org/a',
      operation_sha256: opSha,
      mirror_sha256: mirrorSha,
    };
    const intentSha = await sha256HexString(canonicalJson(intent));
    const ticketPayload: HttpcTicketPayload = {
      domain: HTTPC_TICKET_DOMAIN,
      audience: config.audience,
      epoch: config.epoch,
      scope: config.scope,
      expires: Math.floor(Date.now() / 1000) + 120,
      nonce: randomHex(32),
      intent_sha256: intentSha,
    };

    const blind = await blindRsaPrepare(config.blindPublicKey, ticketPayload);
    const issueResp = await handleComputerRequest(
      new Request('https://computer.aquariuslab.org/api/httpc/issue', {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ epoch: config.epoch, scope: config.scope, blinded: blind.blinded }),
      }),
      env,
      deps
    );
    expect(issueResp.status).toBe(200);
    const issued = (await issueResp.json()) as HttpcIssueResponse;

    // Replaying the same blinded issuance message is rejected with 409 HTTPC_TICKET_REPLAY
    const replayIssue = await handleComputerRequest(
      new Request('https://computer.aquariuslab.org/api/httpc/issue', {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ epoch: config.epoch, scope: config.scope, blinded: blind.blinded }),
      }),
      env,
      deps
    );
    expect(replayIssue.status).toBe(409);
    expect(await replayIssue.json()).toMatchObject({ code: 'HTTPC_TICKET_REPLAY' });

    const ticket = await blind.finalize(issued.blindSignature);

    // Tampering with mirror_sha256 or intent URL is rejected at the seam (400 HTTPC_SEAM_REJECTED)
    const tamperedSeam = await handleComputerRequest(
      new Request('https://computer.aquariuslab.org/api/httpc/exec', {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({
          intent: { ...intent, mirror_sha256: '0'.repeat(64) },
          operation: bytesToBase64Url(opBytes),
          ticket,
        }),
      }),
      env,
      deps
    );
    expect(tamperedSeam.status).toBe(400);
    expect(await tamperedSeam.json()).toMatchObject({ code: 'HTTPC_SEAM_REJECTED' });

    // Valid first execution succeeds and returns verifiable proof
    const firstExec = await handleComputerRequest(
      new Request('https://computer.aquariuslab.org/api/httpc/exec', {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({
          intent,
          operation: bytesToBase64Url(opBytes),
          ticket,
        }),
      }),
      env,
      deps
    );
    expect(firstExec.status).toBe(200);
    const execJson = (await firstExec.json()) as {
      bodyBase64Url: string;
      proof: Parameters<typeof verifyShellContentProof>[0]['proof'];
    };

    // Hostile content substitution fails independent client content-hash verification
    const substitutedOk = await verifyShellContentProof({
      config,
      expectedIntentSha256: intentSha,
      expectedOperationSha256: opSha,
      expectedMirrorSha256: mirrorSha,
      expectedTicketNonce: ticket.payload.nonce,
      bodyBytes: new TextEncoder().encode('tampered payload!'),
      proof: execJson.proof,
    });
    expect(substitutedOk).toBe(false);

    // Replaying the exact same single-use ticket fails closed with 409 HTTPC_TICKET_REPLAY
    const secondExec = await handleComputerRequest(
      new Request('https://computer.aquariuslab.org/api/httpc/exec', {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({
          intent,
          operation: bytesToBase64Url(opBytes),
          ticket,
        }),
      }),
      env,
      deps
    );
    expect(secondExec.status).toBe(409);
    expect(await secondExec.json()).toMatchObject({ code: 'HTTPC_TICKET_REPLAY' });
  });

  it('blocks SSRF targets (RFC1918, loopback, link-local metadata 169.254.169.254, private DNS, and redirect-to-metadata) with 403 HTTPC_SSRF_BLOCKED', async () => {
    const { db } = createTestD1();
    const env = makeEnv(db);
    const cookie = await seedAuthenticatedSession(db);
    const deps = createMockUpstreamDeps({
      dns: {
        'private-dns.example': { A: ['10.20.30.40'] },
        'redirect-trap.example': { A: ['93.184.216.34'] },
      },
      http: {
        'https://redirect-trap.example/go': () =>
          new Response(null, {
            status: 302,
            headers: { location: 'http://169.254.169.254/latest/meta-data/' },
          }),
      },
    });

    const transport = createHttpcShellTransport({
      gatewayOrigin: 'https://computer.aquariuslab.org',
      fetchFn: (input, init) => {
        const headers = new Headers(init?.headers);
        headers.set('cookie', cookie);
        return handleComputerRequest(new Request(String(input), { ...init, headers }), env, deps);
      },
    });

    const blockedUrls = [
      'http://169.254.169.254/latest/meta-data/',
      'http://127.0.0.1/',
      'http://10.0.0.1/',
      'http://192.168.1.1/',
      'http://localhost/',
      'http://[::1]/',
      'https://private-dns.example/secret',
      'https://redirect-trap.example/go',
    ];

    for (const url of blockedUrls) {
      await expect(transport.exec({ url })).rejects.toMatchObject({
        name: 'HttpcAirgapError',
        code: 'HTTPC_SSRF_BLOCKED',
        status: 403,
      } satisfies Partial<HttpcAirgapError>);
    }
  });

  it('parses netget, httpc, and curl shell commands cleanly', () => {
    expect(parseHttpcShellCommand('ls -la')).toBeNull();
    expect(parseHttpcShellCommand('netget https://example.org')).toMatchObject({
      tool: 'netget',
      action: 'exec',
      method: 'GET',
      url: 'https://example.org',
    });
    expect(parseHttpcShellCommand('curl -I example.org/status')).toMatchObject({
      tool: 'curl',
      action: 'exec',
      method: 'HEAD',
      includeHeaders: true,
      url: 'https://example.org/status',
    });
    expect(parseHttpcShellCommand('httpc status')).toMatchObject({
      tool: 'httpc',
      action: 'status',
    });
  });
});
