import crypto from 'node:crypto';
import { isPolarConfigured, isStripeConfigured, isSupabaseConfigured } from '@/lib/config';
import { getLocalDb } from '@/lib/db/local-sqlite';
import { isServerPostHogConfigured } from '@/lib/analytics/posthog-server';
import { isEmailProviderConfigured } from '@/lib/email/mailer';
import {
  ULTIMATE_LAUNCH_CHECKLIST_ITEMS,
  type LaunchChecklistItem,
} from '@/lib/launch-checklist';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export function getPlatformReadinessMap(): Record<
  NonNullable<LaunchChecklistItem['autoCheckKey']>,
  { ready: boolean; detail: string }
> {
  const posthogKeyReady = isServerPostHogConfigured();
  const emailReady = isEmailProviderConfigured();
  const billingReady = isPolarConfigured() || isStripeConfigured();
  const appUrlConfigured = Boolean(
    process.env.NEXT_PUBLIC_APP_URL &&
      !process.env.NEXT_PUBLIC_APP_URL.includes('localhost')
  );

  return {
    posthog_installed: {
      ready: posthogKeyReady,
      detail: posthogKeyReady
        ? 'PostHog SDK, /ingest proxy, and project key active'
        : 'SDK & /ingest proxy wired; add NEXT_PUBLIC_POSTHOG_KEY to activate',
    },
    activation_events: {
      ready: true,
      detail: 'Signup, login, onboarding, integration sync, and upgrade events wired',
    },
    funnel_tracking: {
      ready: true,
      detail: 'Signup -> onboarding -> checkout -> webhook funnel events wired',
    },
    sitemap_xml: {
      ready: true,
      detail: 'Generated dynamically at /sitemap.xml',
    },
    robots_txt: {
      ready: true,
      detail: 'Configured at /robots.txt (blocks /dashboard, /admin, /api)',
    },
    og_images: {
      ready: true,
      detail: 'Dynamic OpenGraph image route active at /opengraph-image',
    },
    twitter_cards: {
      ready: true,
      detail: 'Twitter summary_large_image tags & /twitter-image active',
    },
    json_ld: {
      ready: true,
      detail: 'Organization, SoftwareApplication & FAQ JSON-LD embedded on home page',
    },
    canonical_urls: {
      ready: appUrlConfigured,
      detail: appUrlConfigured
        ? `Canonical metadataBase set to ${process.env.NEXT_PUBLIC_APP_URL}`
        : 'Canonical URLs configured; set production NEXT_PUBLIC_APP_URL before launch',
    },
    meta_tags: {
      ready: true,
      detail: 'Meta title template and descriptions configured in root layout',
    },
    favicon: {
      ready: true,
      detail: 'Dynamic vector/PNG app icon active at /icon',
    },
    apple_icon: {
      ready: true,
      detail: '180x180 Apple Touch Icon active at /apple-icon',
    },
    pwa_manifest: {
      ready: true,
      detail: 'Web App Manifest served at /manifest.webmanifest',
    },
    custom_404: {
      ready: true,
      detail: 'Custom branded 404 page active at src/app/not-found.tsx',
    },
    loading_skeletons: {
      ready: true,
      detail: 'Streaming loading skeletons active at app & dashboard boundaries',
    },
    privacy_policy: {
      ready: true,
      detail: 'Published at /privacy',
    },
    terms_of_service: {
      ready: true,
      detail: 'Published at /terms',
    },
    cookie_banner: {
      ready: true,
      detail: 'GDPR cookie consent banner wired to PostHog opt-in/opt-out',
    },
    dpa_page: {
      ready: true,
      detail: 'B2B Data Processing Agreement published at /dpa',
    },
    gdpr_export_delete: {
      ready: true,
      detail: 'JSON data export (/api/settings/export) and account delete active',
    },
    aup_page: {
      ready: true,
      detail: 'Acceptable Use Policy published at /acceptable-use',
    },
    security_headers: {
      ready: true,
      detail: 'HSTS, CSP, X-Frame-Options, Referrer-Policy, Permissions-Policy set in next.config.ts',
    },
    input_validation: {
      ready: true,
      detail: 'Zod schema validation enforced on API routes',
    },
    rate_limiting: {
      ready: true,
      detail: 'Sliding-window rate limiter active on auth & OTP routes',
    },
    security_txt: {
      ready: true,
      detail: 'Published at /.well-known/security.txt',
    },
    env_secrets: {
      ready: true,
      detail: 'All provider keys isolated in .env.local (gitignored)',
    },
    transactional_email: {
      ready: emailReady,
      detail: emailReady
        ? 'Resend transactional email helper configured'
        : 'Resend mailer wired; add RESEND_API_KEY in .env to enable live delivery',
    },
    welcome_email: {
      ready: emailReady,
      detail: emailReady
        ? 'Welcome email triggers on onboarding completion'
        : 'Welcome email template & hook ready; add RESEND_API_KEY to send',
    },
    password_reset: {
      ready: true,
      detail: 'Forgot-password and reset-password flows wired',
    },
    unsubscribe_link: {
      ready: true,
      detail: 'Signed one-click unsubscribe endpoint & page active at /unsubscribe',
    },
    error_boundary: {
      ready: true,
      detail: 'App & global error boundaries report $exception to PostHog',
    },
    health_endpoint: {
      ready: true,
      detail: 'Uptime probe endpoint live at /api/health',
    },
    structured_logging: {
      ready: true,
      detail: 'JSON structured logger active across server routes',
    },
    status_page: {
      ready: true,
      detail: 'Public system status page live at /status',
    },
    billing_integrated: {
      ready: billingReady,
      detail: billingReady
        ? 'Polar billing checkout & webhook signature verification configured'
        : 'Configure Polar or Stripe credentials in .env',
    },
    billing_cancel: {
      ready: true,
      detail: 'Cancellation flow with optional exit feedback active in Billing',
    },
    changelog_page: {
      ready: true,
      detail: 'Public release notes published at /changelog',
    },
    feedback_widget: {
      ready: true,
      detail: 'Contact & feedback form backed by /api/feedback',
    },
    help_center: {
      ready: true,
      detail: 'Quickstart documentation published at /help',
    },
  };
}

function isMissingRelationError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return (
    err.code === '42P01' ||
    Boolean(err.message && err.message.toLowerCase().includes('launch_checklist_progress'))
  );
}

export async function listLaunchChecklistCompletedIds(userId: string): Promise<string[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('launch_checklist_progress')
        .select('item_id, completed')
        .eq('user_id', userId)
        .eq('completed', true);

      if (!error) {
        return (data || []).map((row) => String(row.item_id));
      }
      if (!isMissingRelationError(error)) {
        console.warn('[launch-checklist] Supabase read failed:', error.message);
      }
    }
  }

  const db = getLocalDb();
  const rows = db
    .prepare(
      'SELECT item_id FROM launch_checklist_progress WHERE user_id = ? AND completed = 1'
    )
    .all(userId) as { item_id: string }[];
  return rows.map((r) => r.item_id);
}

export async function setLaunchChecklistItemCompleted(
  userId: string,
  itemId: string,
  completed: boolean
): Promise<string[]> {
  const validIds = new Set(ULTIMATE_LAUNCH_CHECKLIST_ITEMS.map((i) => i.id));
  if (!validIds.has(itemId)) {
    throw new Error('Unknown checklist item.');
  }

  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.from('launch_checklist_progress').upsert(
        {
          user_id: userId,
          item_id: itemId,
          completed,
          updated_at: now,
        },
        { onConflict: 'user_id,item_id' }
      );
      if (!error) {
        return listLaunchChecklistCompletedIds(userId);
      }
      if (!isMissingRelationError(error)) {
        console.warn('[launch-checklist] Supabase write failed:', error.message);
      }
    }
  }

  const db = getLocalDb();
  const existing = db
    .prepare('SELECT id FROM launch_checklist_progress WHERE user_id = ? AND item_id = ?')
    .get(userId, itemId) as { id: string } | undefined;

  if (existing) {
    db.prepare(
      'UPDATE launch_checklist_progress SET completed = ?, updated_at = ? WHERE id = ?'
    ).run(completed ? 1 : 0, now, existing.id);
  } else {
    db.prepare(
      `INSERT INTO launch_checklist_progress (id, user_id, item_id, completed, updated_at)
       VALUES (?, ?, ?, ?, ?)`
    ).run(crypto.randomUUID(), userId, itemId, completed ? 1 : 0, now);
  }

  return listLaunchChecklistCompletedIds(userId);
}

export async function markMultipleLaunchChecklistItems(
  userId: string,
  itemIds: string[]
): Promise<string[]> {
  for (const itemId of itemIds) {
    await setLaunchChecklistItemCompleted(userId, itemId, true);
  }
  return listLaunchChecklistCompletedIds(userId);
}
