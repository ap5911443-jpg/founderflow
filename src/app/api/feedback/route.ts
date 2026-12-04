import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { captureServerEvent } from '@/lib/analytics/posthog-server';
import { getLocalDb } from '@/lib/db/local-sqlite';
import { sendFeedbackNotification } from '@/lib/email/mailer';
import { logStructured } from '@/lib/logging/logger';
import { enforceRateLimit } from '@/lib/security/rate-limit';

const feedbackSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(120),
  email: z.string().trim().email('Please enter a valid email address.'),
  message: z.string().trim().min(5, 'Please enter at least 5 characters.').max(3000),
});

export async function POST(req: Request) {
  const limited = enforceRateLimit(req, 'feedback:submit', { limit: 6, windowMs: 60_000 });
  if (limited) return limited;

  try {
    const body = await req.json();
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid message.' },
        { status: 400 }
      );
    }

    const { name, email, message } = parsed.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      const db = getLocalDb();
      db.prepare(
        `INSERT INTO feedback_messages (id, name, email, message, created_at)
         VALUES (?, ?, ?, ?, ?)`
      ).run(id, name, email.toLowerCase(), message, now);
    } catch {
      // Non-fatal in read-only serverless filesystems; logged & forwarded below
    }

    logStructured('info', 'feedback.submitted', { id, emailDomain: email.split('@')[1] || '' });

    await Promise.allSettled([
      sendFeedbackNotification({ name, email, message }),
      captureServerEvent({
        distinctId: email.toLowerCase(),
        event: 'feedback_submitted',
        properties: { length: message.length },
      }),
    ]);

    return NextResponse.json({ received: true, id });
  } catch {
    return NextResponse.json({ error: 'Failed to submit message.' }, { status: 500 });
  }
}
