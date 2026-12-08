export interface TargetValidationOk {
  ok: true;
  hostname: string;
  resolvedIp: string;
  port: number;
  family: 4 | 6;
}

export interface TargetValidationErr {
  ok: false;
  reason: string;
}

export type TargetValidationResult = TargetValidationOk | TargetValidationErr;

export const ALLOWED_PORTS = new Set([80, 443]);

export function isAllowedPort(port: number): boolean {
  return Number.isInteger(port) && ALLOWED_PORTS.has(port);
}

// Parse strict dotted-quad IPv4 (no leading zeros/octal/hex/short forms)
export function parseIpv4(input: string): number | null {
  const parts = input.split('.');
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^(0|[1-9]\d{0,2})$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    value = ((value << 8) | n) >>> 0;
  }
  return value;
}

function cidrV4(cidr: string): { net: number; mask: number; label: string } {
  const [ipStr, prefixStr] = cidr.split('/');
  const ip = parseIpv4(ipStr);
  const prefix = Number(prefixStr);
  if (ip === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    throw new Error(`Invalid IPv4 CIDR: ${cidr}`);
  }
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  return { net: (ip & mask) >>> 0, mask, label: cidr };
}

const BLOCKED_V4_RANGES: Array<{ net: number; mask: number; label: string; category: string }> = [
  // Private, loopback, link-local, special-use (RFC 6890 / RFC 1918 / RFC 6598)
  { ...cidrV4('0.0.0.0/8'), category: 'unspecified' },
  { ...cidrV4('10.0.0.0/8'), category: 'private' },
  { ...cidrV4('100.64.0.0/10'), category: 'cgnat' },
  { ...cidrV4('127.0.0.0/8'), category: 'loopback' },
  { ...cidrV4('169.254.0.0/16'), category: 'link-local' },
  { ...cidrV4('172.16.0.0/12'), category: 'private' },
  { ...cidrV4('192.0.0.0/24'), category: 'reserved' },
  { ...cidrV4('192.0.2.0/24'), category: 'documentation' },
  { ...cidrV4('192.168.0.0/16'), category: 'private' },
  { ...cidrV4('198.18.0.0/15'), category: 'benchmark' },
  { ...cidrV4('198.51.100.0/24'), category: 'documentation' },
  { ...cidrV4('203.0.113.0/24'), category: 'documentation' },
  { ...cidrV4('224.0.0.0/4'), category: 'multicast' },
  { ...cidrV4('240.0.0.0/4'), category: 'reserved' },
  // Cloudflare published IPv4 ranges (https://www.cloudflare.com/ips-v4) + 1.1.1.0/24 & 1.0.0.0/24
  { ...cidrV4('1.1.1.0/24'), category: 'cloudflare' },
  { ...cidrV4('1.0.0.0/24'), category: 'cloudflare' },
  { ...cidrV4('173.245.48.0/20'), category: 'cloudflare' },
  { ...cidrV4('103.21.244.0/22'), category: 'cloudflare' },
  { ...cidrV4('103.22.200.0/22'), category: 'cloudflare' },
  { ...cidrV4('103.31.4.0/22'), category: 'cloudflare' },
  { ...cidrV4('141.101.64.0/18'), category: 'cloudflare' },
  { ...cidrV4('108.162.192.0/18'), category: 'cloudflare' },
  { ...cidrV4('190.93.240.0/20'), category: 'cloudflare' },
  { ...cidrV4('188.114.96.0/20'), category: 'cloudflare' },
  { ...cidrV4('197.234.240.0/22'), category: 'cloudflare' },
  { ...cidrV4('198.41.128.0/17'), category: 'cloudflare' },
  { ...cidrV4('162.158.0.0/15'), category: 'cloudflare' },
  { ...cidrV4('104.16.0.0/13'), category: 'cloudflare' },
  { ...cidrV4('104.24.0.0/14'), category: 'cloudflare' },
  { ...cidrV4('172.64.0.0/13'), category: 'cloudflare' },
  { ...cidrV4('131.0.72.0/22'), category: 'cloudflare' },
];

// Parse IPv6 (supporting :: compression and trailing IPv4 dotted quad) into 128-bit BigInt
export function parseIpv6(raw: string): bigint | null {
  let input = raw.trim();
  if (input.startsWith('[') && input.endsWith(']')) {
    input = input.slice(1, -1);
  }
  // Reject zone IDs like fe80::1%eth0
  if (input.includes('%')) return null;
  if (!input.includes(':')) return null;

  const doubleColonParts = input.split('::');
  if (doubleColonParts.length > 2) return null;

  const parseGroups = (part: string): number[] | null => {
    if (part === '') return [];
    const tokens = part.split(':');
    const groups: number[] = [];
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.includes('.')) {
        // Embedded IPv4 only valid at the very end
        if (i !== tokens.length - 1) return null;
        const v4 = parseIpv4(tok);
        if (v4 === null) return null;
        groups.push((v4 >>> 16) & 0xffff, v4 & 0xffff);
      } else {
        if (!/^[0-9a-fA-F]{1,4}$/.test(tok)) return null;
        groups.push(parseInt(tok, 16));
      }
    }
    return groups;
  };

  let groups: number[];
  if (doubleColonParts.length === 2) {
    const left = parseGroups(doubleColonParts[0]);
    const right = parseGroups(doubleColonParts[1]);
    if (!left || !right) return null;
    const missing = 8 - (left.length + right.length);
    if (missing < 1) return null;
    groups = [...left, ...new Array(missing).fill(0), ...right];
  } else {
    const parsed = parseGroups(input);
    if (!parsed || parsed.length !== 8) return null;
    groups = parsed;
  }

  let out = 0n;
  for (const g of groups) {
    out = (out << 16n) | BigInt(g);
  }
  return out;
}

function cidrV6(cidr: string): { net: bigint; mask: bigint; label: string } {
  const [ipStr, prefixStr] = cidr.split('/');
  const ip = parseIpv6(ipStr);
  const prefix = Number(prefixStr);
  if (ip === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 128) {
    throw new Error(`Invalid IPv6 CIDR: ${cidr}`);
  }
  const mask = prefix === 0 ? 0n : ((1n << BigInt(prefix)) - 1n) << BigInt(128 - prefix);
  return { net: ip & mask, mask, label: cidr };
}

const BLOCKED_V6_RANGES: Array<{ net: bigint; mask: bigint; label: string; category: string }> = [
  { ...cidrV6('::/128'), category: 'unspecified' },
  { ...cidrV6('::1/128'), category: 'loopback' },
  { ...cidrV6('64:ff9b::/96'), category: 'nat64' },
  { ...cidrV6('64:ff9b:1::/48'), category: 'nat64' },
  { ...cidrV6('100::/64'), category: 'discard' },
  { ...cidrV6('2001:db8::/32'), category: 'documentation' },
  { ...cidrV6('fc00::/7'), category: 'private' },
  { ...cidrV6('fe80::/10'), category: 'link-local' },
  { ...cidrV6('fec0::/10'), category: 'site-local' },
  { ...cidrV6('ff00::/8'), category: 'multicast' },
  // Cloudflare published IPv6 ranges (https://www.cloudflare.com/ips-v6)
  { ...cidrV6('2400:cb00::/32'), category: 'cloudflare' },
  { ...cidrV6('2606:4700::/32'), category: 'cloudflare' },
  { ...cidrV6('2803:f800::/32'), category: 'cloudflare' },
  { ...cidrV6('2405:b500::/32'), category: 'cloudflare' },
  { ...cidrV6('2405:8100::/32'), category: 'cloudflare' },
  { ...cidrV6('2a06:98c0::/29'), category: 'cloudflare' },
  { ...cidrV6('2c0f:f248::/32'), category: 'cloudflare' },
];

const V4_MAPPED_PREFIX = cidrV6('::ffff:0:0/96');

export function checkIpv4(ip: string): { allowed: true } | { allowed: false; reason: string } {
  const num = parseIpv4(ip);
  if (num === null) {
    return { allowed: false, reason: 'invalid_ipv4' };
  }
  for (const r of BLOCKED_V4_RANGES) {
    if (((num & r.mask) >>> 0) === r.net) {
      return { allowed: false, reason: `blocked_${r.category}:${r.label}` };
    }
  }
  return { allowed: true };
}

export function checkIpv6(ip: string): { allowed: true } | { allowed: false; reason: string } {
  const num = parseIpv6(ip);
  if (num === null) {
    return { allowed: false, reason: 'invalid_ipv6' };
  }
  // Check IPv4-mapped IPv6 (::ffff:a.b.c.d) against IPv4 blocklist
  if ((num & V4_MAPPED_PREFIX.mask) === V4_MAPPED_PREFIX.net) {
    const v4 = Number(num & 0xffffffffn);
    const v4Str = `${(v4 >>> 24) & 255}.${(v4 >>> 16) & 255}.${(v4 >>> 8) & 255}.${v4 & 255}`;
    return checkIpv4(v4Str);
  }
  for (const r of BLOCKED_V6_RANGES) {
    if ((num & r.mask) === r.net) {
      return { allowed: false, reason: `blocked_${r.category}:${r.label}` };
    }
  }
  return { allowed: true };
}

export function checkIpAddress(
  ip: string
): { allowed: true; family: 4 | 6 } | { allowed: false; reason: string } {
  if (parseIpv4(ip) !== null) {
    const r = checkIpv4(ip);
    return r.allowed ? { allowed: true, family: 4 } : r;
  }
  if (parseIpv6(ip) !== null) {
    const r = checkIpv6(ip);
    return r.allowed ? { allowed: true, family: 6 } : r;
  }
  return { allowed: false, reason: 'invalid_ip' };
}

function isSuspiciousNumericIp(host: string): boolean {
  // Reject non-canonical IPv4 encodings like 0x7f000001, 2130706433, 0177.0.0.1, 127.1
  if (/^(0x[0-9a-f]+|\d+)$/i.test(host)) return true;
  if (/^[0-9a-fx.]+$/i.test(host) && host.includes('.')) {
    const parts = host.split('.');
    if (parts.length <= 4 && parts.every((p) => /^(0x[0-9a-f]+|0[0-7]*|\d+)$/i.test(p))) {
      return parseIpv4(host) === null;
    }
  }
  return false;
}

const VALID_HOSTNAME_RE = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

export interface DohAnswer {
  type: number;
  data: string;
}

export interface DohJsonResponse {
  Status: number;
  Answer?: DohAnswer[];
}

export type FetchLike = typeof fetch;

const DOH_ENDPOINT = 'https://cloudflare-dns.com/dns-query';

async function queryDoh(
  hostname: string,
  rrtype: 'A' | 'AAAA',
  fetchFn: FetchLike
): Promise<string[]> {
  const url = `${DOH_ENDPOINT}?name=${encodeURIComponent(hostname)}&type=${rrtype}`;
  const resp = await fetchFn(url, {
    method: 'GET',
    headers: { accept: 'application/dns-json' },
  });
  if (!resp.ok) {
    throw new Error(`DoH HTTP ${resp.status}`);
  }
  const data = (await resp.json()) as DohJsonResponse;
  if (data.Status !== 0 || !Array.isArray(data.Answer)) {
    return [];
  }
  const wantType = rrtype === 'A' ? 1 : 28;
  return data.Answer.filter((a) => a.type === wantType && typeof a.data === 'string').map((a) =>
    a.data.trim()
  );
}

export async function validateAndResolveTarget(
  rawHost: string,
  port: number,
  fetchFn: FetchLike = fetch
): Promise<TargetValidationResult> {
  if (!isAllowedPort(port)) {
    return { ok: false, reason: `port_not_allowed:${port}` };
  }

  const host = rawHost.trim().toLowerCase().replace(/\.$/, '');
  if (!host || host.length > 253) {
    return { ok: false, reason: 'invalid_host' };
  }

  // Bracketed IPv6 literal
  if (host.startsWith('[') && host.endsWith(']')) {
    const inner = host.slice(1, -1);
    const res = checkIpv6(inner);
    if (!res.allowed) return { ok: false, reason: res.reason };
    return { ok: true, hostname: host, resolvedIp: inner, port, family: 6 };
  }

  // Canonical IPv4 literal
  if (parseIpv4(host) !== null) {
    const res = checkIpv4(host);
    if (!res.allowed) return { ok: false, reason: res.reason };
    return { ok: true, hostname: host, resolvedIp: host, port, family: 4 };
  }

  // Raw IPv6 literal
  if (host.includes(':')) {
    const res = checkIpv6(host);
    if (!res.allowed) return { ok: false, reason: res.reason };
    return { ok: true, hostname: host, resolvedIp: host, port, family: 6 };
  }

  // Reject octal/hex/decimal IP tricks
  if (isSuspiciousNumericIp(host)) {
    return { ok: false, reason: 'non_canonical_ip_literal' };
  }

  // Reject local/internal TLDs and localhost
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.arpa')
  ) {
    return { ok: false, reason: 'blocked_local_hostname' };
  }

  if (!VALID_HOSTNAME_RE.test(host)) {
    return { ok: false, reason: 'invalid_hostname' };
  }

  // Resolve over DNS-over-HTTPS (prefer IPv4 A, fall back to AAAA)
  let aRecords: string[] = [];
  let aaaaRecords: string[] = [];
  try {
    [aRecords, aaaaRecords] = await Promise.all([
      queryDoh(host, 'A', fetchFn),
      queryDoh(host, 'AAAA', fetchFn),
    ]);
  } catch (err) {
    return {
      ok: false,
      reason: `doh_error:${err instanceof Error ? err.message : 'failed'}`,
    };
  }

  const allIps: Array<{ ip: string; family: 4 | 6 }> = [
    ...aRecords.map((ip) => ({ ip, family: 4 as const })),
    ...aaaaRecords.map((ip) => ({ ip, family: 6 as const })),
  ];

  if (allIps.length === 0) {
    return { ok: false, reason: 'dns_nxdomain' };
  }

  // Validate EVERY returned record so mixed public/private DNS responses are blocked
  for (const entry of allIps) {
    const check = entry.family === 4 ? checkIpv4(entry.ip) : checkIpv6(entry.ip);
    if (!check.allowed) {
      return { ok: false, reason: check.reason };
    }
  }

  const chosen = allIps[0];
  return {
    ok: true,
    hostname: host,
    resolvedIp: chosen.ip,
    port,
    family: chosen.family,
  };
}
