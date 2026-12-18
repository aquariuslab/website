import privacyMd from '../../copy/privacy.md';
import termsMd from '../../copy/terms.md';
import { escapeHtml, renderPlainMarkdownHtml } from '../shared/copyParser';
import {
  AQUARIUS_ADAPTIVE_META_HTML,
  AQUARIUS_ICON_LINKS_HTML,
  AQUARIUS_SHARED_DESIGN_CSS,
  CANONICAL_SITE_NAME,
  renderBrandMarkHtml,
  renderTitleAndSocialMetaHtml,
  renderTopBarHtml,
  type AquariusSiteKey,
} from '../shared/topbar';

const DOC_CSS = `
${AQUARIUS_SHARED_DESIGN_CSS}

.aq-doc h1 {
  margin: 0 0 20px;
  color: var(--aq-ink-strong);
  font-size: clamp(22px, 3.4vw, 30px);
  font-weight: 500;
  line-height: 1.22;
  letter-spacing: -0.025em;
}

.aq-doc h2 {
  margin: 32px 0 12px;
  color: var(--aq-ink-strong);
  font: 500 13.5px/1.4 var(--aq-font-mono);
  letter-spacing: 0.02em;
}

.aq-doc p,
.aq-doc li {
  font-size: 15px;
  line-height: 1.7;
  color: var(--aq-ink);
}

.aq-doc ul {
  padding-left: 20px;
  margin: 12px 0 18px;
}

.aq-doc li {
  margin: 6px 0;
}

.aq-doc code {
  font-family: var(--aq-font-mono);
  font-size: 13px;
  color: var(--aq-ink-strong);
}
`;

function renderDocument(
  title: string,
  bodyHtml: string,
  currentSite: AquariusSiteKey = 'account'
): Response {
  const origin =
    currentSite === 'computer'
      ? 'https://computer.aquariuslab.org'
      : 'https://account.aquariuslab.org';
  const slug = title.toLowerCase();
  const pageKey = slug === 'privacy' ? 'privacy' : slug === 'terms' ? 'terms' : 'account';
  const html = `<!doctype html>
<html lang="en" class="aq-adaptive aq-doc-transitions">
<head>
  <meta charset="utf-8" />
  ${AQUARIUS_ADAPTIVE_META_HTML}
  ${AQUARIUS_ICON_LINKS_HTML}
  ${renderTitleAndSocialMetaHtml(slug, {
    pageKey,
    canonicalUrl: `${origin}/${slug}`,
  })}
  <style>${DOC_CSS}</style>
</head>
<body class="aq-flex-shell">
  <a class="aq-skip" href="#main">skip to content</a>
  ${renderTopBarHtml(currentSite)}
  <main id="main" class="aq-sheet aq-sheet--narrow aq-doc" tabindex="-1">
    <p class="aq-kicker">${renderBrandMarkHtml()}</p>
    ${bodyHtml}
    <footer class="aq-footer">
      <span>${renderBrandMarkHtml()}</span>
      <span class="aq-footer-links">
        <a href="https://donate.aquariuslab.org/">donate</a>
        <a href="https://terms.aquariuslab.org/">terms</a>
        <a href="https://privacy.aquariuslab.org/">privacy</a>
      </span>
    </footer>
  </main>
</body>
</html>`;
  return new Response(html, {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=300',
    },
  });
}

export function renderPrivacyPage(currentSite: AquariusSiteKey = 'account'): Response {
  const { title, html } = renderPlainMarkdownHtml(privacyMd);
  return renderDocument(title || 'Privacy', html, currentSite);
}

export function renderTermsPage(currentSite: AquariusSiteKey = 'account'): Response {
  const { title, html } = renderPlainMarkdownHtml(termsMd);
  return renderDocument(title || 'Terms', html, currentSite);
}

export interface ErrorPageOptions {
  sectionTitle: string;
  heading: string;
  message: string;
  status: number;
  currentSite?: AquariusSiteKey;
  actionHref?: string;
  actionLabel?: string;
}

export function renderErrorPage(opts: ErrorPageOptions): Response {
  const currentSite = opts.currentSite ?? 'account';
  const actionHref = opts.actionHref ?? '/';
  const actionLabel = opts.actionLabel ?? 'return';
  const html = `<!doctype html>
<html lang="en" class="aq-adaptive aq-doc-transitions">
<head>
  <meta charset="utf-8" />
  ${AQUARIUS_ADAPTIVE_META_HTML}
  ${AQUARIUS_ICON_LINKS_HTML}
  ${renderTitleAndSocialMetaHtml(opts.sectionTitle, {
    pageKey: 'notFound',
    title: `${opts.sectionTitle} / ${CANONICAL_SITE_NAME}`,
    canonicalUrl: '',
    robots: 'noindex',
  })}
  <style>${AQUARIUS_SHARED_DESIGN_CSS}</style>
</head>
<body class="aq-flex-shell">
  <a class="aq-skip" href="#main">skip to content</a>
  ${renderTopBarHtml(currentSite)}
  <main id="main" class="aq-sheet aq-sheet--narrow" tabindex="-1">
    <p class="aq-kicker">${escapeHtml(String(opts.status))}</p>
    <h1 class="aq-title">${escapeHtml(opts.heading)}</h1>
    <p class="aq-lede">${escapeHtml(opts.message)}</p>
    <div class="aq-not-found-actions">
      <a class="aq-btn aq-btn--primary" href="${escapeHtml(actionHref)}">${escapeHtml(actionLabel)}</a>
      <a class="aq-btn" href="https://aquariuslab.org/">${renderBrandMarkHtml()} home</a>
    </div>
    <footer class="aq-footer">
      <span>${renderBrandMarkHtml()}</span>
      <span class="aq-footer-links">
        <a href="https://donate.aquariuslab.org/">donate</a>
        <a href="https://terms.aquariuslab.org/">terms</a>
        <a href="https://privacy.aquariuslab.org/">privacy</a>
      </span>
    </footer>
  </main>
</body>
</html>`;
  return new Response(html, {
    status: opts.status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

export function renderAuthErrorPage(message: string, status = 400, retryHref = '/signin'): Response {
  return renderErrorPage({
    sectionTitle: 'sign-in error',
    heading: 'sign-in link rejected',
    message,
    status,
    currentSite: 'account',
    actionHref: retryHref,
    actionLabel: 'return to sign in',
  });
}

export function renderNotFoundPage(currentSite: AquariusSiteKey = 'account'): Response {
  return renderErrorPage({
    sectionTitle: 'not found',
    heading: 'not found',
    message: 'that page does not exist.',
    status: 404,
    currentSite,
    actionHref: '/',
    actionLabel: currentSite === 'account' ? 'account' : 'computer',
  });
}
