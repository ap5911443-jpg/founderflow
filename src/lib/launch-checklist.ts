export type LaunchChecklistPriority = 'must_have' | 'should_have' | 'nice_to_have';

export type LaunchChecklistCategoryId =
  | 'analytics'
  | 'seo'
  | 'branding'
  | 'legal'
  | 'security'
  | 'email'
  | 'monitoring'
  | 'billing'
  | 'performance'
  | 'launch_day';

export interface LaunchChecklistCategory {
  id: LaunchChecklistCategoryId;
  title: string;
  description: string;
}

export interface LaunchChecklistItem {
  id: string;
  category: LaunchChecklistCategoryId;
  title: string;
  priority: LaunchChecklistPriority;
  actionHref?: string;
  actionLabel?: string;
  autoCheckKey?:
    | 'posthog_installed'
    | 'activation_events'
    | 'funnel_tracking'
    | 'sitemap_xml'
    | 'robots_txt'
    | 'og_images'
    | 'twitter_cards'
    | 'json_ld'
    | 'canonical_urls'
    | 'meta_tags'
    | 'favicon'
    | 'apple_icon'
    | 'pwa_manifest'
    | 'custom_404'
    | 'loading_skeletons'
    | 'privacy_policy'
    | 'terms_of_service'
    | 'cookie_banner'
    | 'dpa_page'
    | 'gdpr_export_delete'
    | 'aup_page'
    | 'security_headers'
    | 'input_validation'
    | 'rate_limiting'
    | 'security_txt'
    | 'env_secrets'
    | 'transactional_email'
    | 'welcome_email'
    | 'password_reset'
    | 'unsubscribe_link'
    | 'error_boundary'
    | 'health_endpoint'
    | 'structured_logging'
    | 'status_page'
    | 'billing_integrated'
    | 'billing_cancel'
    | 'changelog_page'
    | 'feedback_widget'
    | 'help_center';
}

export const LAUNCH_CHECKLIST_CATEGORIES: LaunchChecklistCategory[] = [
  {
    id: 'analytics',
    title: 'Analytics & Tracking',
    description: 'Instrument product events, funnels, and search engine property verification.',
  },
  {
    id: 'seo',
    title: 'SEO & Discoverability',
    description: 'Ensure crawlability, structured metadata, and rich social link previews.',
  },
  {
    id: 'branding',
    title: 'Branding & Assets',
    description: 'Complete app icons, fallback states, and compressed visual assets.',
  },
  {
    id: 'legal',
    title: 'Legal & Compliance',
    description: 'Publish required policies, cookie consent, and user data portability.',
  },
  {
    id: 'security',
    title: 'Security',
    description: 'Enforce transport headers, rate limits, validation, and secret hygiene.',
  },
  {
    id: 'email',
    title: 'Email & Communications',
    description: 'Authenticate sending domains and verify transactional & reset flows.',
  },
  {
    id: 'monitoring',
    title: 'Monitoring & Reliability',
    description: 'Catch runtime errors early, monitor uptime, and validate DB backups.',
  },
  {
    id: 'billing',
    title: 'Billing & Payments',
    description: 'Verify live checkout, plan changes, failed charge dunning, and receipts.',
  },
  {
    id: 'performance',
    title: 'Performance',
    description: 'Meet Core Web Vitals targets and optimize static delivery.',
  },
  {
    id: 'launch_day',
    title: 'Launch Day',
    description: 'Run final end-to-end smoke checks, docs, and rollback readiness.',
  },
];

export const ULTIMATE_LAUNCH_CHECKLIST_ITEMS: LaunchChecklistItem[] = [
  // 1. Analytics & Tracking (6)
  {
    id: 'lc-analytics-1',
    category: 'analytics',
    title: 'Product analytics installed (PostHog, Mixpanel, or Amplitude)',
    priority: 'must_have',
    actionHref: '/dashboard/analytics',
    actionLabel: 'Analytics',
    autoCheckKey: 'posthog_installed',
  },
  {
    id: 'lc-analytics-2',
    category: 'analytics',
    title: 'Key activation & retention events defined — not just pageviews',
    priority: 'must_have',
    actionHref: '/dashboard/analytics',
    actionLabel: 'Analytics',
    autoCheckKey: 'activation_events',
  },
  {
    id: 'lc-analytics-3',
    category: 'analytics',
    title: 'Google Search Console verified and sitemap submitted',
    priority: 'must_have',
  },
  {
    id: 'lc-analytics-4',
    category: 'analytics',
    title: 'Bing Webmaster Tools set up',
    priority: 'should_have',
  },
  {
    id: 'lc-analytics-5',
    category: 'analytics',
    title: 'Session replay enabled for debugging UX issues',
    priority: 'nice_to_have',
  },
  {
    id: 'lc-analytics-6',
    category: 'analytics',
    title: 'Funnel tracking: signup -> activation -> conversion',
    priority: 'must_have',
    actionHref: '/dashboard/analytics',
    actionLabel: 'Funnels',
    autoCheckKey: 'funnel_tracking',
  },

  // 2. SEO & Discoverability (8)
  {
    id: 'lc-seo-1',
    category: 'seo',
    title: 'XML sitemap generated and submitted',
    priority: 'must_have',
    actionHref: '/sitemap.xml',
    actionLabel: 'View sitemap',
    autoCheckKey: 'sitemap_xml',
  },
  {
    id: 'lc-seo-2',
    category: 'seo',
    title: 'robots.txt configured correctly',
    priority: 'must_have',
    actionHref: '/robots.txt',
    actionLabel: 'View robots.txt',
    autoCheckKey: 'robots_txt',
  },
  {
    id: 'lc-seo-3',
    category: 'seo',
    title: 'OpenGraph images set for all key pages',
    priority: 'must_have',
    autoCheckKey: 'og_images',
  },
  {
    id: 'lc-seo-4',
    category: 'seo',
    title: 'Twitter / X card meta tags added',
    priority: 'should_have',
    autoCheckKey: 'twitter_cards',
  },
  {
    id: 'lc-seo-5',
    category: 'seo',
    title: 'Structured data / JSON-LD (Organization, Product, FAQ)',
    priority: 'should_have',
    autoCheckKey: 'json_ld',
  },
  {
    id: 'lc-seo-6',
    category: 'seo',
    title: 'Canonical URLs on every page',
    priority: 'should_have',
    autoCheckKey: 'canonical_urls',
  },
  {
    id: 'lc-seo-7',
    category: 'seo',
    title: 'Meta titles & descriptions written for all pages',
    priority: 'must_have',
    autoCheckKey: 'meta_tags',
  },
  {
    id: 'lc-seo-8',
    category: 'seo',
    title: 'Social previews tested (opengraph.xyz or metatags.io)',
    priority: 'should_have',
  },

  // 3. Branding & Assets (7)
  {
    id: 'lc-branding-1',
    category: 'branding',
    title: 'Favicon set (16x16, 32x32, SVG)',
    priority: 'must_have',
    autoCheckKey: 'favicon',
  },
  {
    id: 'lc-branding-2',
    category: 'branding',
    title: 'Apple Touch Icon (180x180)',
    priority: 'should_have',
    autoCheckKey: 'apple_icon',
  },
  {
    id: 'lc-branding-3',
    category: 'branding',
    title: 'Web App Manifest for PWA support',
    priority: 'nice_to_have',
    actionHref: '/manifest.webmanifest',
    actionLabel: 'View manifest',
    autoCheckKey: 'pwa_manifest',
  },
  {
    id: 'lc-branding-4',
    category: 'branding',
    title: "Custom 404 page that's actually helpful",
    priority: 'should_have',
    autoCheckKey: 'custom_404',
  },
  {
    id: 'lc-branding-5',
    category: 'branding',
    title: 'Loading skeletons / states across the app',
    priority: 'should_have',
    autoCheckKey: 'loading_skeletons',
  },
  {
    id: 'lc-branding-6',
    category: 'branding',
    title: 'Empty states designed so first-time users see value',
    priority: 'should_have',
  },
  {
    id: 'lc-branding-7',
    category: 'branding',
    title: 'Images compressed & optimized (WebP / AVIF)',
    priority: 'should_have',
  },

  // 4. Legal & Compliance (6)
  {
    id: 'lc-legal-1',
    category: 'legal',
    title: 'Privacy Policy published',
    priority: 'must_have',
    actionHref: '/privacy',
    actionLabel: 'View policy',
    autoCheckKey: 'privacy_policy',
  },
  {
    id: 'lc-legal-2',
    category: 'legal',
    title: 'Terms of Service published',
    priority: 'must_have',
    actionHref: '/terms',
    actionLabel: 'View terms',
    autoCheckKey: 'terms_of_service',
  },
  {
    id: 'lc-legal-3',
    category: 'legal',
    title: 'Cookie consent banner (GDPR if serving EU users)',
    priority: 'must_have',
    autoCheckKey: 'cookie_banner',
  },
  {
    id: 'lc-legal-4',
    category: 'legal',
    title: 'Data Processing Agreement ready (if B2B)',
    priority: 'should_have',
    actionHref: '/dpa',
    actionLabel: 'View DPA',
    autoCheckKey: 'dpa_page',
  },
  {
    id: 'lc-legal-5',
    category: 'legal',
    title: 'GDPR data export / deletion flow',
    priority: 'should_have',
    actionHref: '/dashboard/settings',
    actionLabel: 'Settings',
    autoCheckKey: 'gdpr_export_delete',
  },
  {
    id: 'lc-legal-6',
    category: 'legal',
    title: 'Acceptable Use Policy (if user-generated content)',
    priority: 'nice_to_have',
    actionHref: '/acceptable-use',
    actionLabel: 'View policy',
    autoCheckKey: 'aup_page',
  },

  // 5. Security (7)
  {
    id: 'lc-security-1',
    category: 'security',
    title: 'HTTPS everywhere — force redirect from HTTP',
    priority: 'must_have',
    autoCheckKey: 'security_headers',
  },
  {
    id: 'lc-security-2',
    category: 'security',
    title: 'Security headers (CSP, HSTS, X-Frame-Options)',
    priority: 'must_have',
    autoCheckKey: 'security_headers',
  },
  {
    id: 'lc-security-3',
    category: 'security',
    title: 'Input validation & sanitization',
    priority: 'must_have',
    autoCheckKey: 'input_validation',
  },
  {
    id: 'lc-security-4',
    category: 'security',
    title: 'Rate limiting on API & auth endpoints',
    priority: 'must_have',
    autoCheckKey: 'rate_limiting',
  },
  {
    id: 'lc-security-5',
    category: 'security',
    title: 'security.txt for responsible disclosure',
    priority: 'should_have',
    actionHref: '/.well-known/security.txt',
    actionLabel: 'security.txt',
    autoCheckKey: 'security_txt',
  },
  {
    id: 'lc-security-6',
    category: 'security',
    title: 'Secrets out of codebase -> env vars or vault',
    priority: 'must_have',
    autoCheckKey: 'env_secrets',
  },
  {
    id: 'lc-security-7',
    category: 'security',
    title: 'Dependency vulnerability scanning (Snyk, npm audit)',
    priority: 'should_have',
  },

  // 6. Email & Communications (7)
  {
    id: 'lc-email-1',
    category: 'email',
    title: 'Support email set up (support@ or help@) with proper routing',
    priority: 'must_have',
  },
  {
    id: 'lc-email-2',
    category: 'email',
    title: 'Transactional email provider (Resend, Postmark, SES)',
    priority: 'must_have',
    actionHref: '/dashboard/retention',
    actionLabel: 'Integrations',
    autoCheckKey: 'transactional_email',
  },
  {
    id: 'lc-email-3',
    category: 'email',
    title: 'SPF, DKIM, DMARC records configured',
    priority: 'must_have',
  },
  {
    id: 'lc-email-4',
    category: 'email',
    title: 'Welcome email sent on signup',
    priority: 'should_have',
    autoCheckKey: 'welcome_email',
  },
  {
    id: 'lc-email-5',
    category: 'email',
    title: 'Password reset flow tested end to end',
    priority: 'must_have',
    actionHref: '/forgot-password',
    actionLabel: 'Reset route',
    autoCheckKey: 'password_reset',
  },
  {
    id: 'lc-email-6',
    category: 'email',
    title: 'Email templates tested across clients',
    priority: 'nice_to_have',
  },
  {
    id: 'lc-email-7',
    category: 'email',
    title: 'Unsubscribe link in marketing emails (CAN-SPAM)',
    priority: 'must_have',
    actionHref: '/unsubscribe',
    actionLabel: 'Unsubscribe route',
    autoCheckKey: 'unsubscribe_link',
  },

  // 7. Monitoring & Reliability (6)
  {
    id: 'lc-monitoring-1',
    category: 'monitoring',
    title: 'Error tracking live (Sentry, Bugsnag)',
    priority: 'must_have',
    autoCheckKey: 'error_boundary',
  },
  {
    id: 'lc-monitoring-2',
    category: 'monitoring',
    title: 'Uptime monitoring (BetterStack, UptimeRobot)',
    priority: 'must_have',
    actionHref: '/api/health',
    actionLabel: 'Health endpoint',
    autoCheckKey: 'health_endpoint',
  },
  {
    id: 'lc-monitoring-3',
    category: 'monitoring',
    title: 'Structured logging in production',
    priority: 'should_have',
    autoCheckKey: 'structured_logging',
  },
  {
    id: 'lc-monitoring-4',
    category: 'monitoring',
    title: 'Public status page',
    priority: 'should_have',
    actionHref: '/status',
    actionLabel: 'Status page',
    autoCheckKey: 'status_page',
  },
  {
    id: 'lc-monitoring-5',
    category: 'monitoring',
    title: 'Alerting wired up (Slack, email, PagerDuty)',
    priority: 'should_have',
  },
  {
    id: 'lc-monitoring-6',
    category: 'monitoring',
    title: 'Database backup strategy — automated + tested restore',
    priority: 'must_have',
  },

  // 8. Billing & Payments (7)
  {
    id: 'lc-billing-1',
    category: 'billing',
    title: 'Payment provider integrated (Polar, Stripe, Paddle)',
    priority: 'must_have',
    actionHref: '/dashboard/billing',
    actionLabel: 'Billing',
    autoCheckKey: 'billing_integrated',
  },
  {
    id: 'lc-billing-2',
    category: 'billing',
    title: 'Upgrade / downgrade flows tested',
    priority: 'must_have',
    actionHref: '/dashboard/billing',
    actionLabel: 'Billing',
  },
  {
    id: 'lc-billing-3',
    category: 'billing',
    title: 'Failed payment & dunning handling',
    priority: 'must_have',
  },
  {
    id: 'lc-billing-4',
    category: 'billing',
    title: 'Cancellation flow with optional feedback',
    priority: 'should_have',
    actionHref: '/dashboard/billing',
    actionLabel: 'Billing',
    autoCheckKey: 'billing_cancel',
  },
  {
    id: 'lc-billing-5',
    category: 'billing',
    title: 'Invoice generation & receipts',
    priority: 'should_have',
  },
  {
    id: 'lc-billing-6',
    category: 'billing',
    title: 'Free trial edge cases tested',
    priority: 'should_have',
  },
  {
    id: 'lc-billing-7',
    category: 'billing',
    title: 'Tax handling (Polar/Stripe Tax auto-calculation)',
    priority: 'should_have',
  },

  // 9. Performance (5)
  {
    id: 'lc-performance-1',
    category: 'performance',
    title: 'Lighthouse score > 90 on core pages',
    priority: 'should_have',
  },
  {
    id: 'lc-performance-2',
    category: 'performance',
    title: 'Core Web Vitals passing (LCP, CLS, INP)',
    priority: 'should_have',
  },
  {
    id: 'lc-performance-3',
    category: 'performance',
    title: 'CDN for static assets',
    priority: 'should_have',
  },
  {
    id: 'lc-performance-4',
    category: 'performance',
    title: 'Lazy loading for images & heavy components',
    priority: 'nice_to_have',
  },
  {
    id: 'lc-performance-5',
    category: 'performance',
    title: 'Gzip / Brotli compression enabled',
    priority: 'should_have',
  },

  // 10. Launch Day (8)
  {
    id: 'lc-launch-1',
    category: 'launch_day',
    title: "Changelog or What's New page",
    priority: 'should_have',
    actionHref: '/changelog',
    actionLabel: 'Changelog',
    autoCheckKey: 'changelog_page',
  },
  {
    id: 'lc-launch-2',
    category: 'launch_day',
    title: 'Feedback widget or form (Canny, Featurebase, plain form)',
    priority: 'should_have',
    actionHref: '/contact',
    actionLabel: 'Contact form',
    autoCheckKey: 'feedback_widget',
  },
  {
    id: 'lc-launch-3',
    category: 'launch_day',
    title: 'Documentation / Help Center — even a minimal one',
    priority: 'should_have',
    actionHref: '/help',
    actionLabel: 'Help Center',
    autoCheckKey: 'help_center',
  },
  {
    id: 'lc-launch-4',
    category: 'launch_day',
    title: 'Onboarding flow tested with a real person',
    priority: 'must_have',
  },
  {
    id: 'lc-launch-5',
    category: 'launch_day',
    title: 'Production environment smoke-tested end to end',
    priority: 'must_have',
  },
  {
    id: 'lc-launch-6',
    category: 'launch_day',
    title: 'Social sharing copy & visuals prepared',
    priority: 'should_have',
  },
  {
    id: 'lc-launch-7',
    category: 'launch_day',
    title: 'Launch post ready (Product Hunt, HN, Reddit, X)',
    priority: 'nice_to_have',
    actionHref: '/dashboard/directory',
    actionLabel: 'Launch Hub',
  },
  {
    id: 'lc-launch-8',
    category: 'launch_day',
    title: 'Rollback plan if something goes wrong',
    priority: 'must_have',
  },
];
