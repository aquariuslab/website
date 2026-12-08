# privacy

our public tools run locally in your browser tab. this page lists what each aquarius♒︎lab service stores and what the code keeps.

aquarius♒︎lab operates these services at [aquariuslab.org](https://aquariuslab.org). contact: [info@aquariuslab.org](mailto:info@aquariuslab.org).

```text
surface              stored fields                     store          retention / notes
──────────────────────────────────────────────────────────────────────────────────────────
public tools         none                              none           tab memory only
boot stream          one public boot log               BootStreamDO   no per-visitor data
email sign-in        email, token hash, ip, events     D1             no automated purge
sessions             session hash, account id, expiry  D1             30 days; deleted on sign-out
httpc shell egress   host, ip, port, bytes, times      D1             no automated purge
HVCP pledge          host, since, ts                   HVC_PLEDGES    public KV
```

## anonymous use

`aquariuslab.org`, `visualizer.aquariuslab.org`, `computer.aquariuslab.org`, `bench.aquariuslab.org`, and `boot.aquariuslab.org` need no account for local execution, set no login cookie, and store no per-visitor records.

WebGPU particle-engine execution, Prototype 1.5.0 rendering, BIOS OS sideloading, AQ-8R monitor runs, and RV32IMA Linux 6.5.12 execution stay inside your browser tab with no server backup. without sign-in, the guest shell stays strictly airgapped offline with zero outbound network access.

`boot.aquariuslab.org` streams one public boot log from a Cloudflare Durable Object (`BootStreamDO`) and stores no visitor data.

## email sign-in

`account.aquariuslab.org` writes to the Cloudflare D1 database `aquariuslab-accounts`.

- `accounts`: generated `id`, lowercase `email`, `created_at`, `last_signin_at`.
- `signin_tokens`: SHA-256 `token_hash` of a 32-byte single-use token, `email`, optional `next_url` (restricted to `aquariuslab.org` hosts), `created_at`, `expires_at` (15 minutes), `used_at`, `request_ip`.
- `signin_events`: `account_id`, `email`, `signed_in_at`, `client_ip`.
- `rate_limits`: `bucket_key`, `count`, `window_start` for per-IP (10 per 15 minutes), per-email (5 per 15 minutes), and daily mail (95 per 24 hours) caps.
- `sessions`: SHA-256 `session_hash` of the 32-byte `aq_session` cookie (`HttpOnly`, `Secure`, `SameSite=Lax`, `Domain=.aquariuslab.org`, `Max-Age` 30 days), `account_id`, `email`, `created_at`, `expires_at`, `last_seen_at`. signing out deletes the row; expired sessions are rejected after 30 days.

### email delivery and abuse checks

we send your email address to Resend (`api.resend.com`, from `signin@aquariuslab.org`) only to deliver sign-in links.

the sign-in form runs Cloudflare Turnstile (`challenges.cloudflare.com/turnstile/v0/siteverify`), sending the widget token and client IP to block automated sign-in abuse.

### retention

expired sign-in links are rejected on use. our code does not currently run an automated purge job to delete old rows from `signin_tokens`, `signin_events`, `rate_limits`, or `relay_connections`.

## httpc-airgapped shell internet

signed-in `.aquariuslab.org` sessions unlock `httpc`-airgapped outbound requests from the Linux shell on `computer.aquariuslab.org` and `visualizer.aquariuslab.org`. the guest OS never receives raw socket authority: each request runs through a single-use conjugate quotient authority credential, blocks private and reserved IP ranges after DNS-over-HTTPS resolution (`cloudflare-dns.com/dns-query`), enforces per-account quotas in `RelayAccountLimiter`, and returns a commitment-checked content hash to the guest shell.

for abuse handling, D1 `relay_connections` logs `account_id`, `session_hash`, `target_host`, `resolved_ip`, `target_port`, `allowed`, `deny_reason`, `bytes_in`, `bytes_out`, `opened_at`, and `closed_at`. we do not log response body contents.

## HVCP pledges and badge

sites embedding `https://hvcp.aquariuslab.org/embed.js` send `POST /api/pledge` (`credentials: "omit"`) with `{host, page}`. we check that `Origin` matches `host`, fetch up to 512 KiB of the page to verify the embed tag, and store `{host, since, ts}` publicly in Cloudflare KV (`HVC_PLEDGES`) under `host:<hostname>`. we store no visitor IPs, cookies, or personal identifiers in `HVC_PLEDGES`. `GET /api/pledges` lists pledged hosts and their count; `GET /badge.svg` renders that count as SVG.

## Cloudflare and analytics

all sections run on Cloudflare Workers and Cloudflare edge routing. Cloudflare Web Analytics is off on `aquariuslab.org`; we load no client-side analytics script and set no tracking cookie.
