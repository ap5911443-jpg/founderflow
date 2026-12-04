'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Compass,
  CreditCard,
  FlaskConical,
  FolderKanban,
  Globe,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Menu,
  Rocket,
  Settings,
  ShieldCheck,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import { FounderFlowLogo } from '@/components/brand/FounderFlowLogo';
import { identifyUser, resetPostHog } from '@/lib/analytics/posthog-client';
import type { StartupProfile, SubscriptionPlan, UserProfile } from '@/types/domain';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: 'PRO' | 'STARTER';
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'My Startup', href: '/dashboard/startup', icon: Rocket },
  { label: 'Startup Roadmap', href: '/dashboard/roadmap', icon: Compass },
  { label: 'Master Checklist', href: '/dashboard/checklist', icon: CheckSquare },
  { label: 'Launch Directory', href: '/dashboard/directory', icon: Globe },
  { label: 'Marketing Playbook', href: '/dashboard/playbook', icon: BookOpen },
  { label: 'Marketing Experiments', href: '/dashboard/experiments', icon: FlaskConical },
  { label: 'Content Calendar', href: '/dashboard/content', icon: CalendarDays },
  { label: 'Customer CRM', href: '/dashboard/crm', icon: Users },
  { label: 'Competitor Research', href: '/dashboard/competitors', icon: Swords, badge: 'PRO' },
  { label: 'Analytics', href: '/dashboard/analytics', icon: BarChart3, badge: 'PRO' },
  { label: 'Customer Retention', href: '/dashboard/retention', icon: HeartHandshake, badge: 'PRO' },
  { label: 'Tools & Resources', href: '/dashboard/resources', icon: FolderKanban },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
  { label: 'Billing', href: '/dashboard/billing', icon: CreditCard },
];

export function DashboardShell({
  profile,
  startup,
  effectivePlan,
  supabaseConfigured,
  stripeConfigured,
  children,
}: {
  profile: UserProfile;
  startup: StartupProfile | null;
  effectivePlan: SubscriptionPlan;
  supabaseConfigured: boolean;
  stripeConfigured: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    identifyUser(profile.id, {
      email: profile.email,
      name: profile.fullName || undefined,
      plan: effectivePlan,
      startup_name: startup?.name || undefined,
      startup_category: startup?.category || undefined,
      startup_stage: startup?.stage || undefined,
    });
  }, [
    profile.id,
    profile.email,
    profile.fullName,
    effectivePlan,
    startup?.name,
    startup?.category,
    startup?.stage,
  ]);

  async function handleLogout() {
    resetPostHog();
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  const activeNav =
    NAV_ITEMS.find((item) =>
      item.href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(item.href)
    ) ?? NAV_ITEMS[0];
  const ActiveIcon = activeNav.icon;

  const planBadgeColor =
    effectivePlan === 'pro'
      ? 'bg-zinc-950 text-white border-zinc-950'
      : effectivePlan === 'starter'
      ? 'bg-zinc-100 text-zinc-900 border-zinc-200'
      : 'bg-zinc-100 text-zinc-500 border-zinc-200';

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between px-3 py-4 bg-[#fafafa]">
      <div className="space-y-4 overflow-y-auto pr-0.5">
        <div className="flex items-center justify-between px-2 pt-0.5">
          <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
            <FounderFlowLogo size="sm" tone="light" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-zinc-500 hover:text-zinc-900"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Startup Switcher Card */}
        <Link
          href="/dashboard/startup"
          onClick={() => setMobileOpen(false)}
          className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200/80 bg-white px-3 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-zinc-300 transition-colors"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 shrink-0" />
            <span className="text-xs font-medium text-zinc-900 truncate">
              {startup?.name || 'My SaaS'}
            </span>
          </div>
          <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium uppercase shrink-0 ${planBadgeColor}`}>
            {effectivePlan === 'free' ? 'Setup' : effectivePlan}
          </span>
        </Link>

        {/* Navigation Links */}
        <nav aria-label="Dashboard navigation" className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-zinc-200/75 text-zinc-950'
                    : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-zinc-950' : 'text-zinc-400'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && effectivePlan !== 'pro' && (
                  <span className="rounded px-1.5 py-0.5 text-[9px] font-medium bg-zinc-100 text-zinc-500">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          {profile.role === 'admin' && (
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center gap-2.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[13px] font-medium text-zinc-900 hover:bg-zinc-100"
            >
              <ShieldCheck className="h-4 w-4 text-zinc-600" />
              Admin
            </Link>
          )}
        </nav>
      </div>

      {/* Bottom User & Upgrade */}
      <div className="pt-3 border-t border-zinc-200/70 space-y-2.5">
        {effectivePlan !== 'pro' && (
          <Link
            href="/dashboard/billing"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between rounded-lg bg-zinc-950 px-3 py-2 text-xs font-medium text-white hover:bg-zinc-800 transition-colors"
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-zinc-300" />
              {effectivePlan === 'free' ? 'Upgrade' : 'Upgrade'}
            </span>
            <span className="text-zinc-400 text-[11px]">›</span>
          </Link>
        )}

        <div className="flex items-center justify-between px-1.5">
          <div className="min-w-0">
            <div className="text-xs font-medium text-zinc-900 truncate">
              {profile.fullName || 'Founder'}
            </div>
            <div className="text-[11px] text-zinc-400 truncate">{profile.email}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
            className="rounded-lg p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/60 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex">
      <aside className="hidden lg:block w-60 shrink-0 border-r border-zinc-200/70 bg-[#fafafa] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden flex"
          >
            <div
              className="fixed inset-0 bg-zinc-950/35 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-64 max-w-[85vw] bg-[#fafafa] border-r border-zinc-200 h-full"
            >
              {sidebarContent}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 min-w-0 flex flex-col bg-white">
        <header className="sticky top-0 z-30 flex h-13 items-center justify-between gap-3 border-b border-zinc-200/70 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden shrink-0 rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:text-zinc-900"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-900 truncate">
              <ActiveIcon className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              <span className="truncate">{activeNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/dashboard/billing"
              className="whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              {effectivePlan === 'free' ? 'Select Plan' : effectivePlan.toUpperCase()}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
