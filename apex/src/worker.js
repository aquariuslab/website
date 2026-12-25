import {pageRoute} from './pages.mjs';
import researchImages from './research-images.json' with { type: 'json' };

const BLOG_CARD = '/og/blog-0d9f8bbea040.png';
const PULSAR_CARD = '/og/pulsar-eb62bbf4d558.png';
const PREVIOUS_OG_CARDS = new Map([
  ['/og/bench-51d1653d08d9.png', '/og/bench-8c0c2fb09f63.png'],
  ['/og/blog-fb7fd6b123fc.png', '/og/blog-0d9f8bbea040.png'],
  ['/og/donate-7b339cde271e.png', '/og/donate-272ce01a8d98.png'],
  ['/og/hvcp-495cd36739c1.png', '/og/hvcp-bd26e9664d69.png'],
  ['/og/privacy-d397fb169c97.png', '/og/privacy-36e0dbc189b8.png'],
  ['/og/pulsar-55ba1408332b.png', '/og/pulsar-eb62bbf4d558.png'],
  ['/og/research-affine-cycles-18bd1bc191e5.png', '/og/research-affine-cycles-e363bbb386b3.png'],
  ['/og/research-amplitude-elimination-d1b621143ead.png', '/og/research-amplitude-elimination-f1c641bc0f1f.png'],
  ['/og/research-ars-hermetica-computandi-9be54bb0748f.png', '/og/research-ars-hermetica-computandi-1ba34e46fc9f.png'],
  ['/og/research-bip-shared-state-mining-6034676fdee0.png', '/og/research-bip-shared-state-mining-9db605f50b1e.png'],
  ['/og/research-cascaded-addition-bc91269061bd.png', '/og/research-cascaded-addition-1cec5a0e464e.png'],
  ['/og/research-computational-closure-recursion-328af83e0491.png', '/og/research-computational-closure-recursion-f4de82c77f4b.png'],
  ['/og/research-cyclic-shift-energies-375f09d0c5bf.png', '/og/research-cyclic-shift-energies-eb17aac08255.png'],
  ['/og/research-damped-recurrences-74d8557cd621.png', '/og/research-damped-recurrences-a7bfe490910f.png'],
  ['/og/research-draft-lmtlssss-exact-state-contraction-2d327bc9ccdc.png', '/og/research-draft-lmtlssss-exact-state-contraction-55ec2d9ae6f0.png'],
  ['/og/research-draft-lmtlssss-glean-b6abeadb47db.png', '/og/research-draft-lmtlssss-glean-41c4e281b13e.png'],
  ['/og/research-draft-lmtlssss-softspace-a79990328de5.png', '/og/research-draft-lmtlssss-softspace-18dde178b7fd.png'],
  ['/og/research-exact-nonnegative-rank-4d6d41cb838b.png', '/og/research-exact-nonnegative-rank-e948609f595e.png'],
  ['/og/research-generating-functions-softspace-fd36df33c09e.png', '/og/research-generating-functions-softspace-161ce2189340.png'],
  ['/og/research-ordered-carry-frontiers-472a4bd1d069.png', '/og/research-ordered-carry-frontiers-f619682b2b80.png'],
  ['/og/research-principia-computandi-monadica-dc6076aa9d01.png', '/og/research-principia-computandi-monadica-99a57b8ff21d.png'],
  ['/og/research-twenty-signed-products-dbdedee39043.png', '/og/research-twenty-signed-products-b86b103b039f.png'],
  ['/og/research-two-sparse-binary-operators-741ba0921615.png', '/og/research-two-sparse-binary-operators-dd2deec59abf.png'],
  ['/og/research-two-stage-addition-2a14d7bcbbdb.png', '/og/research-two-stage-addition-df8d8a7afcfa.png'],
  ['/og/signin-48f715c998fd.png', '/og/signin-f505005a8aee.png'],
  ['/og/terms-d47e749f8146.png', '/og/terms-89cdb4e1f192.png'],
  ['/og/terms-fef491e67274.png', '/og/terms-89cdb4e1f192.png'],
  ['/og/signin-936a3a64c133.png', '/og/signin-f505005a8aee.png'],
  ['/og/research-973db4f8b460.png', '/og/research-3a69c9db61c6.png'],
  ['/og/privacy-89fcd42427fb.png', '/og/privacy-36e0dbc189b8.png'],
  ['/og/hvcp-b01ca94375f6.png', '/og/hvcp-bd26e9664d69.png'],
  ['/og/donate-55f6978b87e5.png', '/og/donate-272ce01a8d98.png'],
  ['/og/boot-4858565fb540.png', '/og/boot-1bded738c67f.png'],
  ['/og/bench-89bb763ef1f5.png', '/og/bench-8c0c2fb09f63.png'],
  ['/og/hvcp-20261217.png', '/og/hvcp-bd26e9664d69.png'],
  ['/og/blog-198b1478580b.png', BLOG_CARD],
  ['/og/pulsar-2f205dbe6c6f.png', PULSAR_CARD],
  ['/og/jolt-ecb85f3cb369.png', PULSAR_CARD],
  ['/og/plato-1dc3b0bac74d.png', PULSAR_CARD],
]);
const ACTIVE_OG_CARDS = new Set([
  ...Object.values(researchImages),
  BLOG_CARD,
  PULSAR_CARD,
  '/og/account-f5ed45d44865.png',
  '/og/apex-95a7c5e2dcd9.png',
  '/og/bench-8c0c2fb09f63.png',
  '/og/boot-1bded738c67f.png',
  '/og/computer-328d5d4a78f6.png',
  '/og/donate-272ce01a8d98.png',
  '/og/hvcp-bd26e9664d69.png',
  '/og/notfound-7edde7b4c87e.png',
  '/og/privacy-36e0dbc189b8.png',
  '/og/research-3a69c9db61c6.png',
  '/og/signin-f505005a8aee.png',
  '/og/terms-89cdb4e1f192.png',
]);

const SOCIAL_PREVIEW_BOT_RE =
  /(Twitterbot|X-Bot|TelegramBot|facebookexternalhit|Facebot|meta-externalagent|Discordbot|Slackbot|Slack-ImgProxy|WhatsApp|LinkedInBot|Pinterestbot|Bluesky|Cardyb|Mastodon|Misskey|Pleroma|Akkoma|Applebot|iMessage|LinkPresentation|Embedly|Iframely|vkShare|SkypeUriPreview|Redditbot|Substack|Signal|Line\/|KakaoTalk)/i;

// The head is cut before the deferred KaTeX stylesheet (matched by prefix, since the shell loads it
// with media/onload attributes) or, failing that, at </head>.
const HEAD_CUT_MARKERS = ['<link rel="stylesheet" href="/apex-shell-', '<link rel="stylesheet" href="/katex/katex.min.css"', '<style>', '</head>'];

function headCutIndex(text) {
  let best = -1;
  for (const marker of HEAD_CUT_MARKERS) {
    const i = text.indexOf(marker);
    if (i > 0 && (best < 0 || i < best)) best = i;
  }
  return best;
}

async function readCompactHead(res) {
  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let acc = "";
  try {
    while (acc.length < 32768) {
      const { value, done } = await reader.read();
      if (value) {
        acc += decoder.decode(value, { stream: !done });
      }
      const cutIdx = headCutIndex(acc);
      if (cutIdx > 0) {
        await reader.cancel();
        let head = acc.slice(0, cutIdx);
        if (!head.includes('property="og:image:secure_url"')) {
          const m = head.match(/<meta property="og:image" content="([^"]+)">/i);
          if (m) {
            head += `<meta property="og:image:secure_url" content="${m[1]}">\n`;
          }
        }
        if (!head.includes('name="twitter:url"')) {
          head += '<meta name="twitter:url" content="https://aquariuslab.org/">\n';
          head += '<meta name="twitter:domain" content="aquariuslab.org">\n';
        }
        return head + "</head><body><h1>aquarius lab</h1></body></html>\n";
      }
      if (done) break;
    }
  } finally {
    try {
      await reader.cancel();
    } catch (_) {}
  }
  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const successor = PREVIOUS_OG_CARDS.get(url.pathname);
    if ((request.method === "GET" || request.method === "HEAD") && successor) {
      const target = new URL(url.toString());
      target.pathname = successor;
      return env.ASSETS.fetch(new Request(target, request));
    }
    if (
      (request.method === "GET" || request.method === "HEAD") &&
      (url.pathname === "/og.jpg" || (url.pathname.startsWith("/og/") && !ACTIVE_OG_CARDS.has(url.pathname)))
    ) {
      return new Response(request.method === "HEAD" ? null : "Gone", {
        status: 410,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
      });
    }
    const route = pageRoute(url);
    if (route.status) return new Response(null, {status:route.status});
    if (route.temporary) return new Response(null, {status:302, headers:{location:route.location,'cache-control':'no-store'}});
    if (route.location) return Response.redirect(route.location, route.redirectStatus || 308);
    if (route.asset) {
      url.pathname = route.asset;
      return env.ASSETS.fetch(new Request(url, request));
    }
    if (
      url.pathname === "/.well-known/lnurlp/donate" ||
      url.pathname === "/api/lnurlp/callback"
    ) {
      if (url.hostname !== "aquariuslab.org") return new Response(null, {status:404});
      const originHost = "lnurl-origin.aquariuslab.org";
      const upstream = new URL(url.pathname + url.search, "https://" + originHost);
      const res = await fetch(upstream.toString(), {
        method: request.method,
        headers: {
          "X-LNURL-Origin-Secret": env.LNURL_ORIGIN_SECRET || "",
          "Accept": "application/json",
        },
      });
      const headers = new Headers(res.headers);
      headers.set("Access-Control-Allow-Origin", "*");
      headers.set("Cache-Control", "no-store");
      return new Response(res.body, { status: res.status, headers });
    }

    // Serve a ~3.2 KB <head>-only Open Graph / Twitter Card document strictly to social
    // preview unfurlers so X (Twitterbot), iMessage (1 MB cap), Telegram, Discord, Slack,
    // WhatsApp, LinkedIn, Bluesky, and Mastodon never time out or truncate the 4.5 MB
    // inlined paper HTML, while browsers and AI agents receive the full manuscript unchanged.
    const ua = request.headers.get("user-agent") || "";
    if (
      (request.method === "GET" || request.method === "HEAD") &&
      (url.pathname === "/" || url.pathname === "/index.html") &&
      SOCIAL_PREVIEW_BOT_RE.test(ua)
    ) {
      const assetReq = new Request(url.toString(), { method: "GET" });
      const res = await env.ASSETS.fetch(assetReq);
      if (res.ok && res.body) {
        const compact = await readCompactHead(res);
        if (compact) {
          const bytes = new TextEncoder().encode(compact);
          const headers = new Headers();
          headers.set("Content-Type", "text/html; charset=utf-8");
          headers.set("Content-Length", String(bytes.byteLength));
          headers.set("Cache-Control", "private, no-store, max-age=0");
          headers.set("Vary", "User-Agent");
          headers.set("X-Preview-Fastpath", "1");
          return new Response(request.method === "HEAD" ? null : bytes, {
            status: 200,
            headers,
          });
        }
        // The body was read while looking for the head: serve a fresh copy, never the consumed one.
        return env.ASSETS.fetch(new Request(url.toString(), { method: request.method }));
      }
      return res;
    }

    return env.ASSETS.fetch(request);
  },
};
