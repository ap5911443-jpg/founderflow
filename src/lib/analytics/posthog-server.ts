import { PostHog } from 'posthog-node';

function getServerPostHogKey(): string {
  return (
    process.env.POSTHOG_PROJECT_API_KEY ||
    process.env.NEXT_PUBLIC_POSTHOG_KEY ||
    ''
  ).trim();
}

function getServerPostHogHost(): string {
  const configured = (process.env.NEXT_PUBLIC_POSTHOG_HOST || '').trim();
  if (configured.includes('eu.')) {
    return 'https://eu.i.posthog.com';
  }
  return 'https://us.i.posthog.com';
}

export function isServerPostHogConfigured(): boolean {
  return Boolean(getServerPostHogKey());
}

export async function captureServerEvent({
  distinctId,
  event,
  properties,
}: {
  distinctId: string;
  event: string;
  properties?: Record<string, unknown>;
}): Promise<void> {
  const apiKey = getServerPostHogKey();
  if (!apiKey || !distinctId) return;

  const client = new PostHog(apiKey, {
    host: getServerPostHogHost(),
    flushAt: 1,
    flushInterval: 0,
  });

  try {
    client.capture({
      distinctId,
      event,
      properties,
    });
    await client.shutdown();
  } catch (err) {
    console.warn('[posthog-server] Event capture failed:', err);
  }
}

export async function identifyServerUser({
  distinctId,
  properties,
}: {
  distinctId: string;
  properties: Record<string, unknown>;
}): Promise<void> {
  const apiKey = getServerPostHogKey();
  if (!apiKey || !distinctId) return;

  const client = new PostHog(apiKey, {
    host: getServerPostHogHost(),
    flushAt: 1,
    flushInterval: 0,
  });

  try {
    client.identify({
      distinctId,
      properties,
    });
    await client.shutdown();
  } catch (err) {
    console.warn('[posthog-server] User identify failed:', err);
  }
}
