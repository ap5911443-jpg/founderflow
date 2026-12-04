import crypto from 'node:crypto';
import { getAppUrl, getSessionSecret } from '@/lib/config';
import { logStructured } from '@/lib/logging/logger';

export function isEmailProviderConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function getSupportEmail(): string {
  return (process.env.SUPPORT_EMAIL || 'support@founderflow.app').trim();
}

export function getFromEmail(): string {
  return (process.env.EMAIL_FROM || 'FounderFlow <noreply@founderflow.app>').trim();
}

export function signUnsubscribeToken(userId: string): string {
  const payload = Buffer.from(JSON.stringify({ uid: userId }), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`unsub:${payload}`)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyUnsubscribeToken(token: string): string | null {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;

  const expected = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`unsub:${payload}`)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid?: string;
    };
    return parsed.uid || null;
  } catch {
    return null;
  }
}

export function buildUnsubscribeUrl(userId: string): string {
  return `${getAppUrl().replace(/\/$/, '')}/unsubscribe?token=${encodeURIComponent(
    signUnsubscribeToken(userId)
  )}`;
}

async function sendResendEmail({
  to,
  subject,
  html,
  text,
  headers,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
}): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, reason: 'RESEND_API_KEY not configured' };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: getFromEmail(),
        to: [to],
        subject,
        html,
        text,
        reply_to: getSupportEmail(),
        ...(headers ? { headers } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      logStructured('warn', 'email.send_failed', { status: res.status });
      return { sent: false, reason: `HTTP ${res.status}` };
    }

    logStructured('info', 'email.sent', { subject });
    return { sent: true };
  } catch (err) {
    logStructured('warn', 'email.send_error', {
      message: err instanceof Error ? err.message : 'unknown',
    });
    return { sent: false, reason: 'network_error' };
  }
}

export async function sendWelcomeEmail({
  userId,
  to,
  fullName,
}: {
  userId: string;
  to: string;
  fullName?: string | null;
}): Promise<{ sent: boolean; reason?: string }> {
  const firstName = (fullName || 'Founder').trim().split(/\s+/)[0] || 'Founder';
  const appUrl = getAppUrl().replace(/\/$/, '');
  const unsubscribeUrl = buildUnsubscribeUrl(userId);

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; color: #18181b; line-height: 1.6;">
      <h2 style="font-size: 20px; margin-bottom: 12px;">Welcome to FounderFlow, ${firstName}.</h2>
      <p style="font-size: 14px; color: #52525b;">Your SaaS post-build growth workspace is ready. Here is the fastest way to get traction this week:</p>
      <ol style="font-size: 14px; color: #27272a; padding-left: 18px;">
        <li>Open your <strong>14-Phase Roadmap</strong> and clear Phase 1 tasks.</li>
        <li>Run the <strong>Pre-Ship Launch Checklist</strong> before submitting to directories.</li>
        <li>Track your first <strong>Launch Directories</strong> and marketing experiments.</li>
      </ol>
      <p style="margin: 24px 0;">
        <a href="${appUrl}/dashboard" style="background: #09090b; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-size: 14px; font-weight: 600;">Open FounderFlow Dashboard</a>
      </p>
      <hr style="border: none; border-top: 1px solid #e4e4e7; margin: 24px 0;" />
      <p style="font-size: 12px; color: #71717a;">
        Questions? Reply to ${getSupportEmail()} or <a href="${unsubscribeUrl}" style="color: #52525b;">unsubscribe from product emails</a>.
      </p>
    </div>
  `;

  const text = `Welcome to FounderFlow, ${firstName}.\n\nOpen your dashboard: ${appUrl}/dashboard\n\nSupport: ${getSupportEmail()}\nUnsubscribe: ${unsubscribeUrl}`;

  return sendResendEmail({
    to,
    subject: 'Welcome to FounderFlow — your SaaS growth roadmap is ready',
    html,
    text,
    headers: {
      'List-Unsubscribe': `<${unsubscribeUrl}>`,
    },
  });
}

export async function sendFeedbackNotification({
  name,
  email,
  message,
}: {
  name: string;
  email: string;
  message: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const safeMessage = message.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return sendResendEmail({
    to: getSupportEmail(),
    subject: `[FounderFlow Inquiry] From ${name}`,
    html: `<p><strong>From:</strong> ${name} (${email})</p><p>${safeMessage}</p>`,
    text: `From: ${name} (${email})\n\n${message}`,
  });
}
