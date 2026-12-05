import type { IntegrationProvider, IntegrationScope } from '@/types/domain';

export interface IntegrationFieldSpec {
  key: string;
  label: string;
  placeholder: string;
  type: 'text' | 'password' | 'select';
  required: boolean;
  options?: { value: string; label: string }[];
}

export interface ProviderDefinition {
  id: IntegrationProvider;
  name: string;
  scope: IntegrationScope;
  summary: string;
  supportsLiveMetricSync: boolean;
  fields: IntegrationFieldSpec[];
}

export const INTEGRATION_PROVIDERS: ProviderDefinition[] = [
  {
    id: 'stripe',
    name: 'Stripe',
    scope: 'both',
    summary: 'Sync live MRR, active customers, past-due accounts, and churn metrics (requires sk_... or rk_... key).',
    supportsLiveMetricSync: true,
    fields: [
      {
        key: 'apiKey',
        label: 'Restricted or Secret Key',
        placeholder: 'rk_live_... or sk_live_...',
        type: 'password',
        required: true,
      },
    ],
  },
  {
    id: 'polar',
    name: 'Polar',
    scope: 'both',
    summary:
      'Sync live MRR, subscribers, and retention from Polar. Required token scopes: subscriptions:read (or orders:read).',
    supportsLiveMetricSync: true,
    fields: [
      {
        key: 'accessToken',
        label: 'Organization Access Token',
        placeholder: 'polar_oat_...',
        type: 'password',
        required: true,
      },
      {
        key: 'environment',
        label: 'Environment',
        placeholder: 'production',
        type: 'select',
        required: false,
        options: [
          { value: 'production', label: 'Production (api.polar.sh)' },
          { value: 'sandbox', label: 'Sandbox (sandbox-api.polar.sh)' },
        ],
      },
    ],
  },
  {
    id: 'posthog',
    name: 'PostHog',
    scope: 'analytics',
    summary:
      'Connect with a Personal API Key (phx_..., query:read scope) + Project ID to load live Product Analytics Overview charts, or verify a Project Key (phc_...).',
    supportsLiveMetricSync: true,
    fields: [
      {
        key: 'apiKey',
        label: 'Personal (phx_...) or Project (phc_...) Key',
        placeholder: 'phx_... or phc_...',
        type: 'password',
        required: true,
      },
      {
        key: 'projectId',
        label: 'Project ID (required for phx_... sync)',
        placeholder: '12345',
        type: 'text',
        required: false,
      },
      {
        key: 'host',
        label: 'Cloud Host',
        placeholder: 'https://us.posthog.com',
        type: 'select',
        required: false,
        options: [
          { value: 'https://us.posthog.com', label: 'US Cloud (us.posthog.com)' },
          { value: 'https://eu.posthog.com', label: 'EU Cloud (eu.posthog.com)' },
        ],
      },
    ],
  },
  {
    id: 'ga4',
    name: 'Google Analytics 4',
    scope: 'analytics',
    summary: 'Link your GA4 Measurement ID and Property ID for source attribution.',
    supportsLiveMetricSync: false,
    fields: [
      {
        key: 'measurementId',
        label: 'Measurement ID',
        placeholder: 'G-XXXXXXXXXX',
        type: 'text',
        required: true,
      },
      {
        key: 'propertyId',
        label: 'Property ID (optional)',
        placeholder: '123456789',
        type: 'text',
        required: false,
      },
    ],
  },
  {
    id: 'resend',
    name: 'Resend',
    scope: 'retention',
    summary: 'Verify sending domains for trial activation, dunning, and churn-save emails.',
    supportsLiveMetricSync: false,
    fields: [
      {
        key: 'apiKey',
        label: 'Resend API Key',
        placeholder: 're_...',
        type: 'password',
        required: true,
      },
      {
        key: 'fromEmail',
        label: 'Default Sender Email',
        placeholder: 'founder@yourproduct.com',
        type: 'text',
        required: false,
      },
    ],
  },
  {
    id: 'intercom',
    name: 'Intercom',
    scope: 'retention',
    summary: 'Connect Intercom workspace to track onboarding conversations and saves.',
    supportsLiveMetricSync: false,
    fields: [
      {
        key: 'accessToken',
        label: 'Access Token',
        placeholder: 'dG9r...',
        type: 'password',
        required: true,
      },
    ],
  },
];

export function getProviderDefinition(id: IntegrationProvider): ProviderDefinition {
  return INTEGRATION_PROVIDERS.find((p) => p.id === id)!;
}
