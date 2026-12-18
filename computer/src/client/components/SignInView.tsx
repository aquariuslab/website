import { useEffect, useRef, useState } from 'react';
import signinMd from '../../../copy/signin.md';
import { parseStructuredCopy } from '../../shared/copyParser';
import { AQUARIUS_GLYPH_PATH, CANONICAL_SITE_NAME } from '../../shared/topbar';

const SIGNIN_COPY = parseStructuredCopy(signinMd);

interface SignInViewProps {
  turnstileSiteKey: string;
  nextUrl?: string;
}

type TurnstileWidgetId = string | number;

function hasWidgetId(id: TurnstileWidgetId | null | undefined): id is TurnstileWidgetId {
  return id !== null && id !== undefined && id !== '';
}

declare global {
  interface Window {
    onAquariusReactTurnstileLoad?: () => void;
    turnstile?: {
      ready?: (cb: () => void) => void;
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          theme?: 'dark' | 'light' | 'auto';
          size?: 'normal' | 'compact' | 'flexible';
          callback?: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => TurnstileWidgetId;
      getResponse?: (widgetId?: TurnstileWidgetId) => string | undefined;
      isExpired?: (widgetId?: TurnstileWidgetId) => boolean;
      reset: (widgetId?: TurnstileWidgetId) => void;
      remove: (widgetId?: TurnstileWidgetId) => void;
    };
  }
}

export function SignInView({ turnstileSiteKey, nextUrl }: SignInViewProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<TurnstileWidgetId | null>(null);
  const mountedRef = useRef(false);
  const tokenRef = useRef('');

  const resetWidget = () => {
    tokenRef.current = '';
    if (hasWidgetId(widgetIdRef.current) && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        // ignore
      }
    }
  };

  const readToken = (): string => {
    if (hasWidgetId(widgetIdRef.current) && window.turnstile) {
      try {
        if (window.turnstile.isExpired?.(widgetIdRef.current) === true) {
          resetWidget();
          return '';
        }
      } catch {
        // ignore
      }
      try {
        const live = window.turnstile.getResponse?.(widgetIdRef.current);
        if (typeof live === 'string' && live.trim()) {
          return live.trim();
        }
      } catch {
        // fallback to callback value
      }
    }
    if (tokenRef.current.trim()) {
      return tokenRef.current.trim();
    }
    const hidden = widgetRef.current?.querySelector<HTMLInputElement>(
      'input[name="cf-turnstile-response"]'
    );
    return hidden?.value?.trim() || '';
  };

  useEffect(() => {
    if (!turnstileSiteKey || !widgetRef.current) return;
    let cancelled = false;
    let scheduled = false;

    const mountWidget = () => {
      if (cancelled || mountedRef.current || hasWidgetId(widgetIdRef.current)) return;
      if (!widgetRef.current || !window.turnstile) return;
      mountedRef.current = true;
      widgetRef.current.textContent = '';
      try {
        widgetIdRef.current = window.turnstile.render(widgetRef.current, {
          sitekey: turnstileSiteKey,
          theme: 'auto',
          size: 'flexible',
          callback: (token) => {
            tokenRef.current = typeof token === 'string' ? token : '';
            if (tokenRef.current) {
              setIsError(false);
              setStatusMsg((prev) => (prev === 'complete the check first.' ? null : prev));
            }
          },
          'expired-callback': () => {
            tokenRef.current = '';
          },
          'error-callback': () => {
            tokenRef.current = '';
          },
        });
      } catch {
        mountedRef.current = false;
        widgetIdRef.current = null;
      }
    };

    const scheduleMount = () => {
      if (cancelled || mountedRef.current || hasWidgetId(widgetIdRef.current)) return;
      if (!window.turnstile) return;
      if (typeof window.turnstile.ready === 'function') {
        if (scheduled) return;
        scheduled = true;
        try {
          window.turnstile.ready(() => {
            scheduled = false;
            mountWidget();
          });
          return;
        } catch {
          scheduled = false;
        }
      }
      mountWidget();
    };

    window.onAquariusReactTurnstileLoad = mountWidget;

    if (window.turnstile) {
      scheduleMount();
    } else {
      const existing = document.querySelector<HTMLScriptElement>('script[data-turnstile]');
      if (!existing) {
        const script = document.createElement('script');
        script.src =
          'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onAquariusReactTurnstileLoad';
        script.async = true;
        script.defer = true;
        script.dataset.turnstile = '1';
        document.head.appendChild(script);
      } else {
        existing.addEventListener('load', scheduleMount, { once: true });
      }
    }

    return () => {
      cancelled = true;
      mountedRef.current = false;
      tokenRef.current = '';
      if (hasWidgetId(widgetIdRef.current) && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
    };
  }, [turnstileSiteKey]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = turnstileSiteKey ? readToken() : '';
    if (turnstileSiteKey && !token) {
      setIsError(true);
      setStatusMsg('complete the check first.');
      return;
    }
    setSubmitting(true);
    setStatusMsg(null);
    setIsError(false);

    try {
      const resp = await fetch('/signin', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email,
          next: nextUrl || undefined,
          turnstileToken: token,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!resp.ok) {
        setIsError(true);
        setStatusMsg(data.error || 'could not start sign-in.');
        resetWidget();
      } else {
        setIsError(false);
        setStatusMsg(
          data.message ||
            SIGNIN_COPY.fields['Sent'] ||
            'sign-in link sent. it expires in 15 minutes.'
        );
        resetWidget();
      }
    } catch {
      setIsError(true);
      setStatusMsg('network error. try again.');
      resetWidget();
    } finally {
      setSubmitting(false);
    }
  };

  const unlockNote =
    SIGNIN_COPY.sections['what sign-in unlocks'] ||
    'outbound shell requests pass through httpc with blind single-use credentials, mirror commitments, private-network IP blocking, and verified content hashes. no passwords.';

  return (
    <main id="main" className="aq-sheet--center" tabIndex={-1}>
      <section className="aq-card aq-signin-card" aria-label="Sign in">
        <p className="aq-kicker">
          <span className="aq-brand">
            aquarius
            <span className="aq-sr">♒︎</span>
            <svg
              className="aq-brand-glyph"
              viewBox="0 0 32 32"
              width="16"
              height="16"
              aria-hidden="true"
            >
              <path
                d={AQUARIUS_GLYPH_PATH}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
              />
            </svg>
            lab
          </span>
        </p>
        <h1 className="aq-signin-title">
          {SIGNIN_COPY.title || `sign in to ${CANONICAL_SITE_NAME}`}
        </h1>
        <p className="aq-signin-desc">{SIGNIN_COPY.intro}</p>
        <p className="aq-signin-purpose">{unlockNote}</p>

        <form onSubmit={onSubmit}>
          <label className="aq-label" htmlFor="signin-email">
            {SIGNIN_COPY.fields['Email label'] || 'email address'}
          </label>
          <input
            id="signin-email"
            className="aq-input"
            type="email"
            required
            autoComplete="email"
            placeholder={SIGNIN_COPY.fields['Email placeholder'] || 'you@example.com'}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
          />

          {turnstileSiteKey && <div className="aq-turnstile-box" ref={widgetRef} />}

          <button
            className="aq-btn aq-btn--primary aq-signin-submit"
            type="submit"
            disabled={submitting || !email.trim()}
          >
            {submitting
              ? SIGNIN_COPY.fields['Sending label'] || 'sending link...'
              : SIGNIN_COPY.fields['Submit button'] || 'send sign-in link'}
          </button>
        </form>

        {statusMsg && (
          <p className={`aq-status${isError ? ' is-error' : ''}`} role="status" aria-live="polite">
            {statusMsg}
          </p>
        )}

        <div className="aq-signin-footer">
          <span>{SIGNIN_COPY.fields['Footer note'] || 'sessions last 30 days across aquariuslab.org.'}</span>
        </div>
      </section>
      <footer className="aq-footer" style={{ width: '100%', maxWidth: 440, marginTop: 28 }}>
        <span className="aq-brand">
          aquarius<span className="aq-sr">♒︎</span>
          <svg className="aq-brand-glyph" viewBox="0 0 32 32" width="16" height="16" aria-hidden="true">
            <path
              d={AQUARIUS_GLYPH_PATH}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
            />
          </svg>
          lab
        </span>
        <span className="aq-footer-links">
          <a href="https://donate.aquariuslab.org/">donate</a>
        <a href="https://terms.aquariuslab.org/">terms</a>
          <a href="https://privacy.aquariuslab.org/">privacy</a>
        </span>
      </footer>
    </main>
  );
}
