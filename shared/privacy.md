# privacy

aquarius lab runs its tools in your browser and keeps as little as each service needs. this page lists what is kept. contact: [info@aquariuslab.org](mailto:info@aquariuslab.org).

## without an account

`aquariuslab.org`, `computer.aquariuslab.org`, `visualizer.aquariuslab.org`, `bench.aquariuslab.org`, and `boot.aquariuslab.org` need no account and set no login cookie. the optical engine, the linux shell, and every benchmark run inside your browser tab. a guest shell has no outbound network access.

`computer.aquariuslab.org` adds anonymous counts to its shared crystal. each record holds a category, a key, a weight, and the day; it carries no account, address, or cookie.

an earlier version of `computer.aquariuslab.org` also kept the words typed to plato and the pathways learned from them. that collection has stopped; the records it made remain stored, and the learned pathways still shape plato's replies.

`boot.aquariuslab.org` streams one public boot log and keeps no visitor data.

## with an account

an optional email sign-in at `account.aquariuslab.org` keeps:

- your email address, account id, and sign-in times;
- a hash of each single-use sign-in link (valid for 15 minutes) with the requesting ip address;
- a hash of your session cookie, which expires after 30 days and is deleted when you sign out;
- rate-limit counters per ip address and per email address.

sign-in links are delivered by resend. the sign-in form uses cloudflare turnstile, which receives the widget token and your ip address to stop automated abuse.

## shell internet

a signed-in session can open `httpc`-airgapped outbound requests from the linux shell. for abuse handling, the gateway logs the account, the target host and port, the resolved address, bytes in and out, and open and close times. response contents are never logged.

## hvcp pledges

sites that embed the hvcp badge publish their host name and pledge date in a public list. no visitor data is kept.

## retention

sign-in records, rate-limit counters, and shell connection logs are retained for operational security and abuse auditing; email [info@aquariuslab.org](mailto:info@aquariuslab.org) to request removal.

## cloudflare

every section is served by cloudflare. cloudflare's edge adds its web analytics beacon to served pages; it reports page loads and timing to cloudflare and sets no cookie. no other analytics script is loaded and no tracking cookie is set.
