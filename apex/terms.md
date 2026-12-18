# terms

these terms cover the aquarius♒︎lab local browser tools, email accounts, `httpc`-airgapped shell internet access, and HVCP site pledges.

aquarius♒︎lab operates these services at [aquariuslab.org](https://aquariuslab.org). contact: [info@aquariuslab.org](mailto:info@aquariuslab.org).

```text
surface              access               enforced limits
──────────────────────────────────────────────────────────────────────────────────────────
public tools         anonymous            runs locally in browser tab (offline shell airgap)
email sign-in        single-use link      15 min TTL · 10/IP · 5/email per 15 min · 95/day global
sessions             aq_session cookie    30 days across .aquariuslab.org
httpc shell egress   signed-in session    allowlisted HTTP/HTTPS · SSRF IP block · per-account quota
HVCP pledge          embedded site        Origin + embed check up to 512 KiB
```

## public tools

`aquariuslab.org`, `visualizer.aquariuslab.org`, `computer.aquariuslab.org`, `bench.aquariuslab.org`, and `boot.aquariuslab.org` need no account for local compute, Linux 6.5.12 boot, or BIOS OS sideloading. browser runtime and terminal state live only in tab memory with no server backup.

## email accounts

an email account at `account.aquariuslab.org` unlocks `httpc`-airgapped internet access from the browser Linux shell. bypassing sign-in rate limits or using automated account creation is prohibited.

## httpc-airgapped shell internet

authenticated outbound requests from the Linux shell pass through the `httpc` airgap gateway with single-use credentials and content-hash verification. raw TCP and UDP sockets are never exposed to the guest OS. we block private, loopback, link-local, multicast, CGNAT, reserved, documentation, local/internal hostnames, Cloudflare IPv4/IPv6 ranges, and mixed public/private DNS responses.

attempts to reach blocked address ranges or evade per-account quotas are prohibited. we log egress connection metadata in D1 `relay_connections` (never payload contents) and may revoke accounts or sessions for bypassing these blocks or quotas.

## HVCP pledges

embedding `https://hvcp.aquariuslab.org/embed.js` requires control of the host. verified hostnames are published at `GET /api/pledges`.

## privacy

what we store is documented at [privacy](https://privacy.aquariuslab.org/).
