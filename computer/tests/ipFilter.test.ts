import { describe, expect, it } from 'vitest';
import {
  checkIpAddress,
  isAllowedPort,
  validateAndResolveTarget,
  type FetchLike,
} from '../src/worker/ipFilter';

function mockDoh(records: Record<string, { A?: string[]; AAAA?: string[] }>): FetchLike {
  return (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input.toString());
    const name = url.searchParams.get('name') || '';
    const type = url.searchParams.get('type') as 'A' | 'AAAA';
    const entry = records[name];
    const ips = entry?.[type] ?? [];
    const rrtype = type === 'A' ? 1 : 28;
    return new Response(
      JSON.stringify({
        Status: 0,
        Answer: ips.map((ip) => ({ type: rrtype, data: ip })),
      }),
      { status: 200, headers: { 'content-type': 'application/dns-json' } }
    );
  }) as FetchLike;
}

describe('Relay port and address rules', () => {
  it('allows only ports 80 and 443', () => {
    expect(isAllowedPort(80)).toBe(true);
    expect(isAllowedPort(443)).toBe(true);
    for (const port of [0, 21, 22, 25, 53, 81, 444, 8080, 8443, 65535, -1, 80.5]) {
      expect(isAllowedPort(port)).toBe(false);
    }
  });

  it('refuses private, loopback, link-local, CGNAT, multicast, and Cloudflare IPv4 addresses', () => {
    const blocked = [
      '0.0.0.0',
      '10.0.0.1',
      '10.255.255.255',
      '100.64.0.1',
      '127.0.0.1',
      '127.255.255.254',
      '169.254.169.254',
      '172.16.0.1',
      '172.31.255.254',
      '192.168.0.1',
      '224.0.0.1',
      '255.255.255.255',
      // Cloudflare IPv4 ranges
      '1.1.1.1',
      '1.0.0.1',
      '104.16.0.1',
      '104.20.23.154',
      '104.24.0.1',
      '172.64.0.1',
      '172.66.147.243',
      '162.158.1.1',
      '173.245.48.1',
      '141.101.64.1',
    ];
    for (const ip of blocked) {
      expect(checkIpAddress(ip).allowed, `expected ${ip} to be blocked`).toBe(false);
    }
  });

  it('refuses loopback, ULA, link-local, NAT64, IPv4-mapped blocked, and Cloudflare IPv6 addresses', () => {
    const blocked = [
      '::',
      '::1',
      'fc00::1',
      'fd12:3456:789a::1',
      'fe80::1',
      'ff02::1',
      '64:ff9b::192.0.43.8',
      '::ffff:127.0.0.1',
      '::ffff:10.0.0.1',
      '::ffff:169.254.169.254',
      '::ffff:104.20.23.154',
      '2606:4700:10::6814:179a',
      '2400:cb00::1',
      '2a06:98c0::1',
    ];
    for (const ip of blocked) {
      expect(checkIpAddress(ip).allowed, `expected ${ip} to be blocked`).toBe(false);
    }
  });

  it('allows public non-Cloudflare IPv4 and IPv6 addresses', () => {
    for (const ip of ['192.0.43.8', '198.35.26.224', '188.184.67.127', '2620:0:2d0:200::8']) {
      expect(checkIpAddress(ip).allowed, `expected ${ip} to be allowed`).toBe(true);
    }
  });

  it('validates ports, blocks non-canonical IP tricks, and enforces DoH resolution checks', async () => {
    const doh = mockDoh({
      'www.iana.org': { A: ['192.0.43.8'], AAAA: ['2620:0:2d0:200::8'] },
      'example.com': { A: ['104.20.23.154', '172.66.147.243'] },
      'rebind.evil.test': { A: ['192.0.43.8', '127.0.0.1'] },
      'meta.evil.test': { A: ['169.254.169.254'] },
    });

    // Allowed public site on 443 and 80
    const ok443 = await validateAndResolveTarget('www.iana.org', 443, doh);
    expect(ok443).toMatchObject({ ok: true, resolvedIp: '192.0.43.8', port: 443 });

    const ok80 = await validateAndResolveTarget('www.iana.org', 80, doh);
    expect(ok80).toMatchObject({ ok: true, resolvedIp: '192.0.43.8', port: 80 });

    // Blocked port even for public host
    const badPort = await validateAndResolveTarget('www.iana.org', 22, doh);
    expect(badPort.ok).toBe(false);

    // Host resolving to Cloudflare IP range is refused
    const cfHost = await validateAndResolveTarget('example.com', 443, doh);
    expect(cfHost.ok).toBe(false);

    // Mixed public + loopback DNS response is refused
    const mixed = await validateAndResolveTarget('rebind.evil.test', 443, doh);
    expect(mixed.ok).toBe(false);

    // Metadata IP via DNS is refused
    const meta = await validateAndResolveTarget('meta.evil.test', 80, doh);
    expect(meta.ok).toBe(false);

    // Localhost and non-canonical IP literals refused
    for (const badHost of ['localhost', 'foo.local', '0x7f000001', '2130706433', '0177.0.0.1', '127.1']) {
      const r = await validateAndResolveTarget(badHost, 80, doh);
      expect(r.ok, `expected ${badHost} to be refused`).toBe(false);
    }
  });
});
