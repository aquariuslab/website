import signinMd from '../../copy/signin.md';
import accountMd from '../../copy/account.md';
import { escapeHtml, parseStructuredCopy } from '../shared/copyParser';
import {
  AQUARIUS_ADAPTIVE_META_HTML,
  AQUARIUS_GLYPH_PATH,
  AQUARIUS_ICON_LINKS_HTML,
  AQUARIUS_NAV_ITEMS,
  AQUARIUS_SHARED_DESIGN_CSS,
  CANONICAL_SITE_NAME,
  renderBrandMarkHtml,
  renderTitleAndSocialMetaHtml,
} from '../shared/topbar';
import type { SessionInfo } from './auth';

function renderCleanAccountTopBarHtml(): string {
  const home = `<a class="home" href="https://aquariuslab.org/" aria-label="${CANONICAL_SITE_NAME}"><svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><path d="${AQUARIUS_GLYPH_PATH}" fill="none" stroke="currentColor" stroke-width="2.6"/></svg></a>`;
  const links = AQUARIUS_NAV_ITEMS.filter((item) => item.key !== 'api' && item.key !== 'mcp')
    .map((item) =>
      item.key === 'account'
        ? `<a href="${item.href}" aria-current="page">${item.label}</a>`
        : `<a href="${item.href}">${item.label}</a>`
    )
    .join('');
  return `<nav class="bar" aria-label="Primary">${home}${links}</nav>`;
}

const SIGNIN_COPY = parseStructuredCopy(signinMd);
const ACCOUNT_COPY = parseStructuredCopy(accountMd);

const ACCOUNT_CSS = `
${AQUARIUS_SHARED_DESIGN_CSS}

.aq-signin-card {
  width: 100%;
  max-width: 440px;
}

.aq-signin-page-footer {
  width: 100%;
  max-width: 440px;
  margin-top: 28px;
}

.aq-signin-title {
  margin: 0 0 8px;
  color: var(--aq-ink-strong);
  font-size: 20px;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.aq-signin-desc {
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--aq-ink-secondary);
}

.aq-signin-purpose {
  margin: 0 0 22px;
  padding: 12px 14px;
  border-radius: var(--aq-radius);
  background: var(--aq-surface-inset);
  border: 1px solid var(--aq-rule-subtle);
  font-size: 13px;
  line-height: 1.6;
  color: var(--aq-ink-secondary);
}

.aq-signin-submit {
  width: 100%;
  margin-top: 4px;
}

.aq-oauth-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  min-height: 42px;
  padding: 10px 16px;
  border-radius: var(--aq-radius);
  border: 1px solid var(--aq-rule-strong);
  background: var(--aq-surface-inset);
  color: var(--aq-ink-strong);
  font: 500 14px/1.2 var(--aq-font-sans);
  text-decoration: none;
  cursor: pointer;
  transition: background 140ms var(--aq-ease), border-color 140ms var(--aq-ease);
}

.aq-oauth-btn:hover {
  background: var(--aq-surface-hover);
  border-color: var(--aq-ink-strong);
}

.aq-oauth-btn:focus-visible {
  outline: 2px solid var(--aq-focus);
  outline-offset: 2px;
}

.aq-oauth-icon {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}

.aq-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 18px 0;
  color: var(--aq-ink-muted);
  font: 11px/1.2 var(--aq-font-mono);
  letter-spacing: 0.08em;
}

.aq-divider::before,
.aq-divider::after {
  content: "";
  flex: 1 1 0;
  height: 1px;
  background: var(--aq-rule);
}

.aq-status-banner {
  margin: 14px 0 0;
  padding: 12px 14px;
  border-radius: var(--aq-radius);
  font-size: 13px;
  line-height: 1.55;
  display: none;
}

.aq-status-banner.is-visible {
  display: block;
}

.aq-status-banner.is-info {
  background: var(--aq-surface-inset);
  border: 1px solid var(--aq-rule-strong);
  color: var(--aq-ink);
}

.aq-status-banner.is-error {
  background: var(--aq-danger-bg);
  border: 1px solid var(--aq-danger-border);
  color: var(--aq-danger);
}

.aq-status-banner.is-success {
  background: var(--aq-accent-bg);
  border: 1px solid var(--aq-accent-border);
  color: var(--aq-ink-strong);
}

.aq-sent-box {
  display: none;
  margin-top: 16px;
  padding: 18px;
  border-radius: var(--aq-radius);
  background: var(--aq-accent-bg);
  border: 1px solid var(--aq-accent-border);
}

.aq-sent-box.is-visible {
  display: block;
}

.aq-sent-kicker {
  margin: 0 0 6px;
  font: 11px/1.4 var(--aq-font-mono);
  letter-spacing: 0.08em;
  color: var(--aq-accent);
}

.aq-sent-title {
  margin: 0 0 8px;
  font-size: 17px;
  font-weight: 500;
  color: var(--aq-ink-strong);
}

.aq-sent-body {
  margin: 0 0 10px;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--aq-ink);
}

.aq-sent-meta {
  margin: 0 0 14px;
  font: 12px/1.55 var(--aq-font-mono);
  color: var(--aq-ink-secondary);
}

.aq-sent-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.aq-sent-waiting {
  margin: 12px 0 0;
  font: 12px/1.5 var(--aq-font-mono);
  color: var(--aq-ink-secondary);
}

.aq-hidden {
  display: none !important;
}

.aq-card-foot {
  margin-top: 22px;
  padding-top: 16px;
  border-top: 1px solid var(--aq-rule-subtle);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px 16px;
  font: 12px/1.5 var(--aq-font-mono);
  color: var(--aq-ink-muted);
}

.aq-session-bar {
  width: min(820px, 100%);
  margin: 0 auto;
  padding:
    10px
    max(20px, env(safe-area-inset-right))
    0
    max(20px, env(safe-area-inset-left));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font: 12px/1.4 var(--aq-font-mono);
  color: var(--aq-ink-secondary);
}

.aq-session-email {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--aq-ink-secondary);
}

.aq-section-block {
  margin-top: 36px;
}

.aq-airgap-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: var(--aq-radius);
  background: var(--aq-accent-bg);
  border: 1px solid var(--aq-accent-border);
  font: 12px/1.4 var(--aq-font-mono);
  color: var(--aq-ink-strong);
  margin-bottom: 14px;
}

.aq-airgap-meta {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--aq-rule-subtle);
  font: 12px/1.55 var(--aq-font-mono);
  color: var(--aq-ink-secondary);
}

.aq-airgap-meta strong {
  display: block;
  color: var(--aq-ink-strong);
  font-weight: 500;
}

.aq-airgap-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
}
`;

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  x_denied: 'X sign-in was canceled. try again or use an email sign-in link below.',
  x_state: 'X sign-in could not verify the browser session. start sign-in again.',
  x_expired: 'X sign-in request expired. start sign-in again.',
  x_token: 'X did not accept the sign-in code. try again.',
  x_profile: 'could not read your X profile after sign-in. try again.',
  x_failed: 'X sign-in did not finish. try again or use an email sign-in link.',
};

const X_LOGO_SVG =
  '<svg class="aq-oauth-icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';

export function renderAccountSignInPage(opts: {
  turnstileSiteKey: string;
  nextUrl: string | null;
  xOAuthEnabled?: boolean;
  oauthError?: string | null;
  emailFrom?: string;
}): Response {
  const safeNextAttr = opts.nextUrl ? escapeHtml(opts.nextUrl) : '';
  const safeSiteKey = escapeHtml(opts.turnstileSiteKey);
  const emailFrom = (opts.emailFrom || 'signin@aquariuslab.org').trim();
  const xAuthHref = opts.nextUrl
    ? `/auth/x?next=${encodeURIComponent(opts.nextUrl)}`
    : '/auth/x';
  const initialOAuthError =
    opts.oauthError && OAUTH_ERROR_MESSAGES[opts.oauthError]
      ? OAUTH_ERROR_MESSAGES[opts.oauthError]
      : '';
  const isForComputer = (() => {
    if (!opts.nextUrl) return false;
    try {
      return new URL(opts.nextUrl).hostname.toLowerCase() === 'computer.aquariuslab.org';
    } catch {
      return false;
    }
  })();

  const unlockNote =
    SIGNIN_COPY.sections['what sign-in opens'] ||
    'outbound shell requests pass through httpc with blind single-use credentials, mirror commitments, private-network IP blocking, and verified content hashes. no passwords.';

  const metaDescription = isForComputer
    ? 'Substrate-first WebGPU particle computer booting RV32IMA Linux 6.5.12 and BIOS OS sideloading locally. Sign in with email for httpc-airgapped shell internet.'
    : 'Sign in with email to open httpc-airgapped shell internet on computer.aquariuslab.org and visualizer.aquariuslab.org. Local execution requires no account.';

  const html = `<!doctype html>
<html lang="en" class="aq-adaptive aq-doc-transitions">
<head>
  <meta charset="utf-8" />
  ${AQUARIUS_ADAPTIVE_META_HTML}
  ${AQUARIUS_ICON_LINKS_HTML}
  ${renderTitleAndSocialMetaHtml(isForComputer ? 'computer' : 'sign in', {
    pageKey: isForComputer ? 'computer' : 'signin',
    description: metaDescription,
    ogImageAlt: isForComputer
      ? 'aquariuslab.org substrate-first WebGPU particle computer'
      : 'aquariuslab.org email sign-in for httpc-airgapped shell internet',
    canonicalUrl: isForComputer
      ? 'https://computer.aquariuslab.org/'
      : 'https://account.aquariuslab.org/signin',
  })}
  <style>${ACCOUNT_CSS}</style>
  ${
    safeSiteKey
      ? `<script>
    window.__aqTurnstileLoaded = false;
    window.__aqMountTurnstile = null;
    window.onAquariusTurnstileLoad = function() {
      window.__aqTurnstileLoaded = true;
      if (typeof window.__aqMountTurnstile === 'function') {
        window.__aqMountTurnstile();
      }
    };
  </script>
  <script id="turnstile-api-script" src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onAquariusTurnstileLoad" async defer></script>`
      : ''
  }
</head>
<body class="aq-flex-shell">
  <a class="aq-skip" href="#main">skip to sign in</a>
  ${renderCleanAccountTopBarHtml()}
  <main id="main" class="aq-sheet--center" tabindex="-1">
    <section class="aq-card aq-signin-card" aria-labelledby="signin-heading">
      <p class="aq-kicker">${renderBrandMarkHtml()}</p>
      <h1 id="signin-heading" class="aq-signin-title">${escapeHtml(SIGNIN_COPY.title || `sign in to ${CANONICAL_SITE_NAME}`)}</h1>
      <p class="aq-signin-desc">${escapeHtml(SIGNIN_COPY.intro)}</p>
      <p class="aq-signin-purpose">${escapeHtml(unlockNote)}</p>
      ${
        opts.xOAuthEnabled
          ? `<div id="x-oauth-wrap">
        <a id="x-signin-btn" class="aq-oauth-btn" href="${escapeHtml(xAuthHref)}">${X_LOGO_SVG}<span>continue with X</span></a>
        <div class="aq-divider" role="separator">or use email</div>
      </div>`
          : ''
      }
      <form id="signin-form">
        <label class="aq-label" for="signin-email">${escapeHtml(SIGNIN_COPY.fields['Email label'] || 'email address')}</label>
        <input id="signin-email" class="aq-input" name="email" type="email" required autocomplete="email" placeholder="${escapeHtml(SIGNIN_COPY.fields['Email placeholder'] || 'you@example.com')}" />
        <input id="signin-next" type="hidden" value="${safeNextAttr}" />
        ${safeSiteKey ? '<div id="turnstile-box" class="aq-turnstile-box"></div>' : ''}
        <button id="signin-submit" class="aq-btn aq-btn--primary aq-signin-submit" type="submit">${escapeHtml(SIGNIN_COPY.fields['Submit button'] || 'send sign-in link')}</button>
      </form>
      <div id="signin-sent-box" class="aq-sent-box" role="status" aria-live="assertive" tabindex="-1">
        <p class="aq-sent-kicker">link sent</p>
        <h2 class="aq-sent-title">check your email</h2>
        <p id="signin-sent-body" class="aq-sent-body"></p>
        <p id="signin-sent-meta" class="aq-sent-meta"></p>
        <div class="aq-sent-actions">
          <button id="signin-resend-btn" class="aq-btn" type="button">send another link</button>
          <button id="signin-change-btn" class="aq-btn" type="button">use a different email</button>
        </div>
        <p id="signin-waiting" class="aq-sent-waiting">waiting for you to open the link...</p>
      </div>
      <p id="signin-status" class="aq-status aq-status-banner${initialOAuthError ? ' is-visible is-error' : ''}" role="status" aria-live="polite">${escapeHtml(initialOAuthError)}</p>
      <div class="aq-card-foot">
        <span>${escapeHtml(SIGNIN_COPY.fields['Footer note'] || 'sessions last 30 days across aquariuslab.org.')}</span>
      </div>
    </section>
    <footer class="aq-footer aq-signin-page-footer">
      <span>${renderBrandMarkHtml()}</span>
      <span class="aq-footer-links">
        <a href="https://aquariuslab.org/donate">donate</a>
        <a href="https://aquariuslab.org/terms">terms</a>
        <a href="https://aquariuslab.org/privacy">privacy</a>
      </span>
    </footer>
  </main>
  <script>
    (function() {
      const siteKey = ${JSON.stringify(opts.turnstileSiteKey)};
      const defaultFrom = ${JSON.stringify(emailFrom)};
      let tsToken = '';
      let widgetId = null;
      let mounted = false;
      let lastSentEmail = '';
      let pollTimer = null;
      let cooldownTimer = null;
      const statusEl = document.getElementById('signin-status');
      const form = document.getElementById('signin-form');
      const emailEl = document.getElementById('signin-email');
      const nextEl = document.getElementById('signin-next');
      const submitEl = document.getElementById('signin-submit');
      const sentBox = document.getElementById('signin-sent-box');
      const sentBody = document.getElementById('signin-sent-body');
      const sentMeta = document.getElementById('signin-sent-meta');
      const resendBtn = document.getElementById('signin-resend-btn');
      const changeBtn = document.getElementById('signin-change-btn');
      const waitingEl = document.getElementById('signin-waiting');
      const xWrap = document.getElementById('x-oauth-wrap');
      const labelSubmit = ${JSON.stringify(SIGNIN_COPY.fields['Submit button'] || 'send sign-in link')};
      const labelSending = ${JSON.stringify(SIGNIN_COPY.fields['Sending label'] || 'sending link...')};
      const msgSent = ${JSON.stringify(SIGNIN_COPY.fields['Sent'] || 'sign-in link sent. it expires in 15 minutes.')};

      function showStatus(kind, text) {
        if (!statusEl) return;
        statusEl.textContent = text || '';
        statusEl.className = 'aq-status aq-status-banner' + (text ? ' is-visible is-' + kind : '');
      }

      function stopPolling() {
        if (pollTimer) {
          clearInterval(pollTimer);
          pollTimer = null;
        }
      }

      function stopCooldown() {
        if (cooldownTimer) {
          clearInterval(cooldownTimer);
          cooldownTimer = null;
        }
      }

      async function checkSignedIn() {
        try {
          const resp = await fetch('/api/me', { credentials: 'same-origin', cache: 'no-store' });
          if (!resp.ok) return;
          const data = await resp.json().catch(function() { return {}; });
          if (data && data.authenticated) {
            stopPolling();
            if (waitingEl) waitingEl.textContent = 'signed in. opening your account...';
            window.location.href = (nextEl && nextEl.value) ? nextEl.value : '/account';
          }
        } catch {
          // ignore transient network check failures
        }
      }

      function startPolling() {
        stopPolling();
        pollTimer = setInterval(checkSignedIn, 5000);
      }

      function startResendCooldown(seconds) {
        stopCooldown();
        if (!resendBtn) return;
        let left = seconds;
        resendBtn.disabled = true;
        resendBtn.textContent = 'send another link (' + left + 's)';
        cooldownTimer = setInterval(function() {
          left -= 1;
          if (left <= 0) {
            stopCooldown();
            resendBtn.disabled = false;
            resendBtn.textContent = 'send another link';
          } else {
            resendBtn.textContent = 'send another link (' + left + 's)';
          }
        }, 1000);
      }

      function showSentConfirmation(sentEmail, fromAddr, expiresMin, rawMsg) {
        lastSentEmail = sentEmail;
        if (form) form.classList.add('aq-hidden');
        if (xWrap) xWrap.classList.add('aq-hidden');
        if (sentBody) {
          sentBody.textContent = 'we sent a one-time sign-in link to ' + sentEmail + '. open it within ' + (expiresMin || 15) + ' minutes.';
        }
        if (sentMeta) {
          sentMeta.textContent = 'from ' + (fromAddr || defaultFrom) + ' · check spam or junk if it does not arrive within a minute.';
        }
        if (waitingEl) {
          waitingEl.textContent = 'waiting for you to open the link...';
        }
        if (sentBox) {
          sentBox.classList.add('is-visible');
          try { sentBox.focus(); } catch {}
        }
        showStatus('success', rawMsg || msgSent);
        startResendCooldown(30);
        startPolling();
      }

      function returnToForm(keepEmail) {
        stopPolling();
        stopCooldown();
        if (sentBox) sentBox.classList.remove('is-visible');
        if (form) form.classList.remove('aq-hidden');
        if (xWrap) xWrap.classList.remove('aq-hidden');
        showStatus('info', '');
        if (!keepEmail && emailEl) {
          emailEl.value = '';
        }
        resetTurnstile();
        if (emailEl) {
          emailEl.focus();
        }
      }

      document.addEventListener('visibilitychange', function() {
        if (!document.hidden && sentBox && sentBox.classList.contains('is-visible')) {
          checkSignedIn();
        }
      });

      window.addEventListener('focus', function() {
        if (sentBox && sentBox.classList.contains('is-visible')) {
          checkSignedIn();
        }
      });

      if (resendBtn) {
        resendBtn.addEventListener('click', function() {
          returnToForm(true);
          if (lastSentEmail && emailEl) {
            emailEl.value = lastSentEmail;
          }
          showStatus('info', 'complete the check and press "' + labelSubmit + '" to send a fresh link.');
        });
      }

      if (changeBtn) {
        changeBtn.addEventListener('click', function() {
          returnToForm(false);
        });
      }

      function hasWidgetId(id) {
        return id !== null && id !== undefined && id !== '';
      }

      function resetTurnstile() {
        tsToken = '';
        if (hasWidgetId(widgetId) && window.turnstile && typeof window.turnstile.reset === 'function') {
          try {
            window.turnstile.reset(widgetId);
          } catch {
            // ignore reset errors
          }
        }
      }

      function readTurnstileToken() {
        if (hasWidgetId(widgetId) && window.turnstile) {
          if (typeof window.turnstile.isExpired === 'function') {
            try {
              if (window.turnstile.isExpired(widgetId) === true) {
                resetTurnstile();
                return '';
              }
            } catch {
              // ignore isExpired errors
            }
          }
          if (typeof window.turnstile.getResponse === 'function') {
            try {
              const live = window.turnstile.getResponse(widgetId);
              if (typeof live === 'string' && live.trim()) {
                return live.trim();
              }
            } catch {
              // fall back to callback token
            }
          }
        }
        if (typeof tsToken === 'string' && tsToken.trim()) {
          return tsToken.trim();
        }
        if (form) {
          const hidden = form.querySelector('input[name="cf-turnstile-response"]');
          if (hidden && typeof hidden.value === 'string' && hidden.value.trim()) {
            return hidden.value.trim();
          }
        }
        return '';
      }

      function mountTurnstile() {
        if (!siteKey || mounted || hasWidgetId(widgetId)) return;
        if (!window.turnstile || typeof window.turnstile.render !== 'function') return;
        const el = document.getElementById('turnstile-box');
        if (!el) return;
        mounted = true;
        el.textContent = '';
        try {
          widgetId = window.turnstile.render(el, {
            sitekey: siteKey,
            theme: 'auto',
            size: 'flexible',
            callback: function(t) {
              tsToken = typeof t === 'string' ? t : '';
              if (tsToken && statusEl && statusEl.dataset.tsHint === '1') {
                showStatus('info', '');
                delete statusEl.dataset.tsHint;
              }
            },
            'expired-callback': function() {
              tsToken = '';
              if (statusEl) {
                statusEl.dataset.tsHint = '1';
                showStatus('info', 'verification expired. complete the check again.');
              }
            },
            'error-callback': function() {
              tsToken = '';
            }
          });
        } catch {
          mounted = false;
          widgetId = null;
        }
      }

      function scheduleMount() {
        if (!siteKey || mounted || hasWidgetId(widgetId)) return;
        if (!window.turnstile) return;
        if (window.__aqTurnstileLoaded) {
          mountTurnstile();
          return;
        }
        if (typeof window.turnstile.ready === 'function') {
          try {
            window.turnstile.ready(mountTurnstile);
            return;
          } catch {
            // Turnstile forbids turnstile.ready() when onload= is set; mount directly.
          }
        }
        mountTurnstile();
      }

      if (siteKey) {
        window.__aqMountTurnstile = mountTurnstile;
        if (window.__aqTurnstileLoaded || window.turnstile) {
          scheduleMount();
        }
        const tsScript = document.getElementById('turnstile-api-script');
        if (tsScript) {
          tsScript.addEventListener('load', function() {
            if (!mounted && !hasWidgetId(widgetId) && window.turnstile) {
              scheduleMount();
            }
          });
        }
        window.addEventListener('pageshow', function(ev) {
          if (ev.persisted) {
            if (hasWidgetId(widgetId)) resetTurnstile();
            else scheduleMount();
          }
        });
      }

      form.addEventListener('submit', async function(e) {
        e.preventDefault();
        const typedEmail = (emailEl.value || '').trim();
        const token = siteKey ? readTurnstileToken() : '';
        if (siteKey && !token) {
          if (!hasWidgetId(widgetId)) scheduleMount();
          if (statusEl) statusEl.dataset.tsHint = '1';
          showStatus('error', 'complete the check first.');
          return;
        }
        submitEl.disabled = true;
        emailEl.disabled = true;
        submitEl.textContent = labelSending;
        if (statusEl) delete statusEl.dataset.tsHint;
        showStatus('info', 'sending sign-in link to ' + typedEmail + '...');
        try {
          const resp = await fetch('/signin', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              email: typedEmail,
              next: nextEl.value || undefined,
              turnstileToken: token
            })
          });
          const data = await resp.json().catch(function() { return {}; });
          if (!resp.ok) {
            showStatus('error', data.error || 'could not start sign-in. check your email and try again.');
            resetTurnstile();
          } else {
            showSentConfirmation(
              data.email || typedEmail,
              data.from || defaultFrom,
              data.expiresInMinutes || 15,
              data.message || msgSent
            );
          }
        } catch {
          showStatus('error', 'network error. check your connection and try again.');
          resetTurnstile();
        } finally {
          submitEl.disabled = false;
          emailEl.disabled = false;
          submitEl.textContent = labelSubmit;
        }
      });
    })();
  </script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

function fmtDate(ms: number | null): string {
  if (!ms) return 'never';
  return new Date(ms).toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

export function renderAccountDashboardPage(session: SessionInfo): Response {
  const signOutLabel = ACCOUNT_COPY.fields['Sign out button'] || 'sign out';
  const computerLinkLabel = ACCOUNT_COPY.fields['Computer link'] || 'open computer.aquariuslab.org';
  const visualizerLinkLabel =
    ACCOUNT_COPY.fields['Visualizer link'] || 'open visualizer.aquariuslab.org';
  const airgapCopy =
    ACCOUNT_COPY.sections['shell airgap'] ||
    'local particle execution, Linux 6.5.12 boot, and BIOS OS sideloading run locally without an account. while signed in, outbound shell requests use blind single-use httpc credentials with private-network IP blocking and content-hash verification.';

  const html = `<!doctype html>
<html lang="en" class="aq-adaptive aq-doc-transitions">
<head>
  <meta charset="utf-8" />
  ${AQUARIUS_ADAPTIVE_META_HTML}
  ${AQUARIUS_ICON_LINKS_HTML}
  ${renderTitleAndSocialMetaHtml('account', {
    pageKey: 'account',
    description:
      'Active aquariuslab.org email session opening httpc-airgapped shell internet access.',
    ogImageAlt: 'aquariuslab.org account session for httpc-airgapped shell internet',
    canonicalUrl: 'https://account.aquariuslab.org/account',
    robots: 'noindex,nofollow',
  })}
  <style>${ACCOUNT_CSS}</style>
</head>
<body class="aq-flex-shell">
  <a class="aq-skip" href="#main">skip to account</a>
  ${renderCleanAccountTopBarHtml()}
  <div class="aq-session-bar">
    <span class="aq-session-email" data-account-email>${escapeHtml(session.email)}</span>
    <button type="button" id="signout-btn" class="aq-btn aq-btn--compact">${escapeHtml(signOutLabel)}</button>
  </div>

  <main id="main" class="aq-sheet" tabindex="-1">
    <header>
      <p class="aq-kicker">${renderBrandMarkHtml()}</p>
      <h1 class="aq-title">${escapeHtml(ACCOUNT_COPY.title || 'account')}</h1>
      <p class="aq-lede">${escapeHtml(ACCOUNT_COPY.intro.replace('{{email}}', session.email))}</p>
    </header>

    <section class="aq-section-block" aria-labelledby="airgap-heading">
      <h2 id="airgap-heading" class="aq-section-heading">shell airgap</h2>
      <div class="aq-card" data-httpc-session-card>
        <div class="aq-airgap-status" data-httpc-airgap-status>httpc airgapped internet active</div>
        <p class="aq-lede" style="margin-top:0;font-size:14px;">${escapeHtml(airgapCopy)}</p>
        <div class="aq-airgap-meta">
          <div>
            <strong>session</strong>
            <span>${escapeHtml(session.email)}</span>
          </div>
          <div>
            <strong>cookie scope</strong>
            <span>.aquariuslab.org</span>
          </div>
          <div>
            <strong>expires</strong>
            <span>${escapeHtml(fmtDate(session.expiresAt))}</span>
          </div>
          <div>
            <strong>egress policy</strong>
            <span>GET / HEAD · RFC1918 blocked · content proof</span>
          </div>
        </div>
        <div class="aq-airgap-actions">
          <a class="aq-btn aq-btn--primary" href="https://computer.aquariuslab.org/">${escapeHtml(computerLinkLabel)}</a>
          <a class="aq-btn" href="https://visualizer.aquariuslab.org/">${escapeHtml(visualizerLinkLabel)}</a>
        </div>
      </div>
    </section>

    <footer class="aq-footer">
      <span>${renderBrandMarkHtml()}</span>
      <span class="aq-footer-links">
        <a href="https://aquariuslab.org/donate">donate</a>
        <a href="https://aquariuslab.org/terms">terms</a>
        <a href="https://aquariuslab.org/privacy">privacy</a>
      </span>
    </footer>
  </main>

  <script>
    (function() {
      const signoutBtn = document.getElementById('signout-btn');
      if (signoutBtn) {
        signoutBtn.addEventListener('click', async function() {
          signoutBtn.disabled = true;
          await fetch('/signout', { method: 'POST', credentials: 'same-origin' });
          window.location.href = '/signin';
        });
      }
    })();
  </script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}
