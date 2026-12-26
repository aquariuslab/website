# terms

these terms cover the aquarius lab local browser tools, email accounts, `httpc`-airgapped shell internet access, and hvcp site pledges.

aquarius lab operates these services at [aquariuslab.org](https://aquariuslab.org). contact: [info@aquariuslab.org](mailto:info@aquariuslab.org).

```text
surface              access               enforced limits
──────────────────────────────────────────────────────────────────────────────────────────
public tools         anonymous            runs locally in browser tab (offline shell airgap)
email sign-in        single-use link      15 min ttl · 10/ip · 5/email per 15 min · 95/day global
sessions             aq_session cookie    30 days across .aquariuslab.org
httpc shell egress   signed-in session    allowlisted http/https · ssrf ip block · per-account quota
hvcp pledge          embedded site        origin + embed check up to 512 kib
```

## public tools

`aquariuslab.org`, `visualizer.aquariuslab.org`, `computer.aquariuslab.org`, `bench.aquariuslab.org`, and `boot.aquariuslab.org` need no account for local compute, linux 6.5.12 boot, or bios os sideloading. browser runtime and terminal state live only in tab memory with no server backup.

## email accounts

an email account at `account.aquariuslab.org` unlocks `httpc`-airgapped internet access from the browser linux shell. bypassing sign-in rate limits or using automated account creation is prohibited.

## httpc-airgapped shell internet

authenticated outbound requests from the linux shell pass through the `httpc` airgap gateway with single-use credentials and content-hash verification. raw tcp and udp sockets are never exposed to the guest os. the gateway blocks private, loopback, link-local, multicast, cgnat, reserved, documentation, local/internal hostnames, cloudflare ipv4/ipv6 ranges, and mixed public/private dns responses.

attempts to reach blocked address ranges or evade per-account quotas are prohibited. the gateway logs egress connection metadata in d1 `relay_connections` (never payload contents) and accounts or sessions may be revoked for bypassing these blocks or quotas.

## hvcp pledges

embedding `https://hvcp.aquariuslab.org/embed.js` requires control of the host. verified hostnames are published at `get /api/pledges`.

## privacy

stored operational data is documented at [privacy](https://privacy.aquariuslab.org/).
