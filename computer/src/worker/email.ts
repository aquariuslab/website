import emailTemplateMd from '../../copy/email-signin.md';
import { escapeHtml, parseEmailTemplate } from '../shared/copyParser';
import { CANONICAL_SITE_NAME } from '../shared/topbar';
import { DEFAULT_EMAIL_FROM, type Env } from './env';

export interface MagicLinkMessage {
  to: string;
  url: string;
  expiresAt: Date;
}

/**
 * Small interface for outbound sign-in emails.
 */
export interface EmailSender {
  sendMagicLink(message: MagicLinkMessage): Promise<void>;
}

export function formatEmailFrom(rawFrom: string): string {
  const trimmed = rawFrom.trim();
  if (!trimmed) return `${CANONICAL_SITE_NAME} <${DEFAULT_EMAIL_FROM}>`;
  if (trimmed.includes('<') && trimmed.includes('>')) return trimmed;
  return `${CANONICAL_SITE_NAME} <${trimmed}>`;
}

export function renderMagicLinkEmail(url: string): { subject: string; text: string; html: string } {
  const { subject, bodyTemplate } = parseEmailTemplate(emailTemplateMd);
  const text = bodyTemplate.replaceAll('{{url}}', url);
  const safeUrl = escapeHtml(url);
  const safeSite = escapeHtml(CANONICAL_SITE_NAME);

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:32px 16px;background:#0a0a0a;color:#e8e8e8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#111111;border:1px solid #262626;border-radius:10px;">
    <tr>
      <td style="padding:28px 28px 24px;">
        <p style="margin:0 0 10px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;letter-spacing:0.06em;color:#a6a6a6;">${safeSite}</p>
        <h1 style="margin:0 0 14px;font-size:20px;font-weight:500;line-height:1.3;color:#ffffff;">sign in to ${safeSite}</h1>
        <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#cccccc;">open the link below to finish signing in. this link works once and expires in 15 minutes.</p>
        <p style="margin:0 0 22px;">
          <a href="${safeUrl}" style="display:inline-block;padding:11px 20px;background:#ffffff;color:#000000;text-decoration:none;font-size:14px;font-weight:600;border-radius:6px;">sign in to ${safeSite}</a>
        </p>
        <p style="margin:0 0 8px;font-size:12px;line-height:1.5;color:#8c8c8c;">or copy and open this link in your browser:</p>
        <p style="margin:0 0 20px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.5;word-break:break-all;color:#f0a85a;"><a href="${safeUrl}" style="color:#f0a85a;text-decoration:underline;">${safeUrl}</a></p>
        <p style="margin:0;padding-top:16px;border-top:1px solid #222222;font-size:12px;line-height:1.5;color:#767676;">if you did not request this link, ignore this email.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
}

export class StubEmailSender implements EmailSender {
  async sendMagicLink(message: MagicLinkMessage): Promise<void> {
    console.log(
      `[email-stub] sign-in link prepared for ${message.to} (expires ${message.expiresAt.toISOString()})`
    );
  }
}

export interface ResendEmailOptions {
  apiKey: string;
  from?: string;
  fetchFn?: typeof fetch;
}

const RESEND_SEND_URL = 'https://api.resend.com/emails';

/**
 * Resend API email sender (https://resend.com/docs/api-reference/emails/send-email).
 * Sends from aquarius♒︎lab <signin@aquariuslab.org> using RESEND_API_KEY, using copy/email-signin.md.
 */
export class ResendEmailSender implements EmailSender {
  private readonly apiKey: string;
  private readonly from: string;
  private readonly fetchFn: typeof fetch;

  constructor(opts: ResendEmailOptions) {
    this.apiKey = opts.apiKey;
    this.from = formatEmailFrom(opts.from || DEFAULT_EMAIL_FROM);
    this.fetchFn = opts.fetchFn || fetch.bind(globalThis);
  }

  async sendMagicLink(message: MagicLinkMessage): Promise<void> {
    const { subject, text, html } = renderMagicLinkEmail(message.url);

    const resp = await this.fetchFn(RESEND_SEND_URL, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${this.apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from: this.from,
        to: [message.to],
        subject,
        text,
        html,
      }),
    });

    if (!resp.ok) {
      const detail = await resp.text().catch(() => '');
      throw new Error(`Resend API error ${resp.status}: ${detail.slice(0, 200)}`);
    }
  }
}

/**
 * Choose Resend when RESEND_API_KEY is configured and sending is enabled;
 * otherwise fall back to StubEmailSender (never sends external email in dev/test).
 */
export function createEmailSender(env: Env, fetchFn?: typeof fetch): EmailSender {
  if (
    env.RESEND_API_KEY &&
    String(env.EMAIL_DISABLE_SEND) !== '1' &&
    String(env.DEV_AUTH_ECHO) !== '1'
  ) {
    return new ResendEmailSender({
      apiKey: env.RESEND_API_KEY,
      from: env.EMAIL_FROM || DEFAULT_EMAIL_FROM,
      fetchFn,
    });
  }
  return new StubEmailSender();
}
