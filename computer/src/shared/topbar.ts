import { AQUARIUS_SHARED_CSS, AQUARIUS_SITE } from './aquariusCss';
import { escapeHtml } from './copyParser';

export type AquariusSiteKey =
  | 'aquarius'
  | 'research'
  | 'hvc'
  | 'visualizer'
  | 'computer'
  | 'api'
  | 'mcp'
  | 'account';

/** Canonical site name: aquarius + U+2652 + U+FE0E (text presentation) + lab */
export const CANONICAL_SITE_NAME = AQUARIUS_SITE.siteName;

export const AQUARIUS_GLYPH_PATH = AQUARIUS_SITE.glyphPath;

export const AQUARIUS_NAV_ITEMS: ReadonlyArray<{
  key: Exclude<AquariusSiteKey, 'aquarius' | 'hvc'> | 'engine';
  label: string;
  href: string;
}> = AQUARIUS_SITE.nav.map((item) => ({
  key: item.id as Exclude<AquariusSiteKey, 'aquarius' | 'hvc'> | 'engine',
  label: item.label,
  href: item.href,
}));

export const AQUARIUS_SHARED_DESIGN_CSS = AQUARIUS_SHARED_CSS;

export const AQUARIUS_DARK_META_HTML = `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#000000">
  <meta name="color-scheme" content="dark">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="${CANONICAL_SITE_NAME}">
  <meta name="application-name" content="${CANONICAL_SITE_NAME}">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`;

export const AQUARIUS_ADAPTIVE_META_HTML = `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#000000">
  <meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff">
  <meta name="color-scheme" content="dark light">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="${CANONICAL_SITE_NAME}">
  <meta name="application-name" content="${CANONICAL_SITE_NAME}">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`;

/** Backwards-compatible alias */
export const AQUARIUS_EDGE_META_HTML = AQUARIUS_ADAPTIVE_META_HTML;

const v = AQUARIUS_SITE.iconVersion;
export const AQUARIUS_ICON_LINKS_HTML = `<link rel="icon" href="/favicon.ico?v=${v}" sizes="48x48">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=${v}">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=${v}">`;

export function formatSectionTitle(section: string): string {
  return `${section} / ${CANONICAL_SITE_NAME}`;
}

export type AquariusPageKey = keyof typeof AQUARIUS_SITE.pages;

export interface SocialMetaOptions {
  pageKey?: AquariusPageKey;
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  ogImageAlt?: string;
  robots?: string;
}

export function renderTitleAndSocialMetaHtml(
  section: string,
  opts: SocialMetaOptions = {}
): string {
  const pageMeta = opts.pageKey ? AQUARIUS_SITE.pages[opts.pageKey] : undefined;
  const fullTitle = escapeHtml(opts.title || pageMeta?.title || formatSectionTitle(section));
  const desc = escapeHtml(
    opts.description ||
      pageMeta?.description ||
      AQUARIUS_SITE.pages.account.description
  );
  const ogImg = escapeHtml(opts.ogImage || pageMeta?.ogImage || AQUARIUS_SITE.ogImage);
  const ogAlt = escapeHtml(opts.ogImageAlt || pageMeta?.ogImageAlt || AQUARIUS_SITE.ogImageAlt);
  const ogMime = escapeHtml(AQUARIUS_SITE.ogImageType || 'image/jpeg');
  const canonicalUrl = opts.canonicalUrl ?? pageMeta?.url;
  const parts = [
    `<title>${fullTitle}</title>`,
    `<meta name="description" content="${desc}">`,
  ];
  if (canonicalUrl) {
    parts.push(`<link rel="canonical" href="${escapeHtml(canonicalUrl)}">`);
    parts.push(`<meta property="og:url" content="${escapeHtml(canonicalUrl)}">`);
  }
  if (opts.robots) {
    parts.push(`<meta name="robots" content="${escapeHtml(opts.robots)}">`);
  }
  parts.push(
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${CANONICAL_SITE_NAME}">`,
    `<meta property="og:title" content="${fullTitle}">`,
    `<meta property="og:description" content="${desc}">`,
    `<meta property="og:image" content="${ogImg}">`,
    `<meta property="og:image:width" content="${AQUARIUS_SITE.ogImageWidth}">`,
    `<meta property="og:image:height" content="${AQUARIUS_SITE.ogImageHeight}">`,
    `<meta property="og:image:type" content="${ogMime}">`,
    `<meta property="og:image:alt" content="${ogAlt}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${fullTitle}">`,
    `<meta name="twitter:description" content="${desc}">`,
    `<meta name="twitter:image" content="${ogImg}">`,
    `<meta name="twitter:image:alt" content="${ogAlt}">`
  );
  return parts.join('\n  ');
}

export function renderBrandMarkHtml(): string {
  return `<span class="aq-brand">aquarius<span class="aq-sr">♒︎</span><svg class="aq-brand-glyph" viewBox="${AQUARIUS_SITE.glyphViewBox}" width="16" height="16" aria-hidden="true"><path d="${AQUARIUS_GLYPH_PATH}" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>lab</span>`;
}

export function renderTopBarHtml(current: AquariusSiteKey): string {
  const homeCurrent = current === 'aquarius' ? ' aria-current="page"' : '';
  const home = `<a class="home" href="https://aquariuslab.org/" aria-label="${CANONICAL_SITE_NAME}"${homeCurrent}><svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><path d="${AQUARIUS_GLYPH_PATH}" fill="none" stroke="currentColor" stroke-width="2.6"/></svg></a>`;
  const links = AQUARIUS_NAV_ITEMS.map((item) =>
    item.key === current
      ? `<a href="${item.href}" aria-current="page">${item.label}</a>`
      : `<a href="${item.href}">${item.label}</a>`
  ).join('');
  return `<button type="button" class="aq-open" aria-label="site index" popovertarget="aq-directory"><svg viewBox="0 0 32 32" width="25" height="25" aria-hidden="true"><path d="${AQUARIUS_GLYPH_PATH}" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button>
  <div id="aq-directory" popover><button class="aq-open" type="button" aria-label="close" popovertarget="aq-directory" popovertargetaction="hide">×</button><nav aria-label="Primary">${home}${links}</nav></div>`;
}
