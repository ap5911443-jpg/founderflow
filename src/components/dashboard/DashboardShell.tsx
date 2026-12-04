'use client';

import React, { useState } from 'react';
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

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  const planBadgeColor =
    effectivePlan === 'pro'
      ? 'bg-zinc-900 text-white border-zinc-900'
      : effectivePlan === 'starter'
      ? 'bg-orange-50 text-[#ff5a00] border-orange-200'
      : 'bg-amber-50 text-amber-800 border-amber-200';

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4 bg-white">
      <div className="space-y-4 overflow-y-auto pr-1">
        <div className="flex items-center justify-between px-2 pt-1">
          <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
            <FounderFlowLogo size="sm" tone="light" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden rounded-full p-1.5 text-zinc-500 hover:text-zinc-900"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Startup Context Card */}
        <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-zinc-900 truncate">
                {startup?.name || 'My SaaS'}
              </div>
              <div className="text-[11px] text-zinc-500 truncate">
                {startup?.category || 'SaaS'}
              </div>
            </div>
            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${planBadgeColor}`}>
              {effectivePlan === 'free' ? 'Inactive' : effectivePlan}
            </span>
          </div>
        </div>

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
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                  active
                    ? 'bg-zinc-900 text-white shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#ff5a00]' : 'text-zinc-400'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && effectivePlan !== 'pro' && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[9px] font-mono ${
                      active ? 'bg-white/15 text-white' : 'bg-zinc-100 text-zinc-600'
                    }`}
                  >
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
              className="mt-2 flex items-center gap-2.5 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-semibold text-[#ff5a00] hover:bg-orange-100/70"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Panel
            </Link>
          )}
        </nav>
      </div>

      {/* Bottom User & Upgrade */}
      <div className="pt-4 border-t border-zinc-200/70 space-y-2.5">
        {effectivePlan !== 'pro' && (
          <Link
            href="/dashboard/billing"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-center gap-1.5 rounded-full bg-zinc-900 py-2 text-xs font-medium text-white hover:bg-zinc-800 transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#ff5a00]" />
            {effectivePlan === 'free' ? 'Activate Plan' : 'Upgrade to Pro'}
          </Link>
        )}

        <div className="flex items-center justify-between px-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-zinc-900 truncate">
              {profile.fullName || 'Founder'}
            </div>
            <div className="text-[10px] text-zinc-500 truncate">{profile.email}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
            className="rounded-lg p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fbfbfa] text-zinc-900 flex">
      <aside className="hidden lg:block w-64 shrink-0 border-r border-zinc-200/80 bg-white sticky top-0 h-screen">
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
              className="fixed inset-0 bg-zinc-950/50 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-72 max-w-[85vw] bg-white border-r border-zinc-200 h-full"
            >
              {sidebarContent}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-zinc-200/70 bg-white/85 backdrop-blur-md px-4 sm:px-6 py-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden shrink-0 rounded-full border border-zinc-200 p-2 text-zinc-600 hover:text-zinc-900"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="text-xs text-zinc-500 truncate">
              {startup?.name ? (
                <>
                  <span className="hidden sm:inline">Workspace: </span>
                  <span className="font-semibold text-zinc-900">{startup.name}</span> ·{' '}
                  <span className="font-medium text-[#ff5a00]">{startup.stage}</span>
                </>
              ) : (
                'FounderFlow Workspace'
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {(!supabaseConfigured || !stripeConfigured) && (
              <span
                title="Running with local SQLite persistence; connect Supabase & payment keys in .env.local for cloud deployment."
                className="hidden md:inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[10px] font-mono text-zinc-500"
              >
                {supabaseConfigured ? 'Cloud DB' : 'Local SQLite'} · {stripeConfigured ? 'Live Billing' : 'Billing Ready'}
              </span>
            )}
            <Link
              href="/dashboard/billing"
              className="whitespace-nowrap rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
            >
              {effectivePlan === 'free' ? 'Select Plan' : `Plan: ${effectivePlan.toUpperCase()}`}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
