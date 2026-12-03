import React from 'react';
import { redirect } from 'next/navigation';
import { getAuthContext } from '@/lib/auth/session';
import { isStripeConfigured, isSupabaseConfigured } from '@/lib/config';
import { getEffectivePlan } from '@/lib/entitlements';
import {
  getStartupByUserId,
  getUserProfile,
  getUserSubscription,
} from '@/lib/db/repository';
import { DashboardShell } from '@/components/dashboard/DashboardShell';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getAuthContext();
  if (!ctx) {
    redirect('/login');
  }

  const [profile, startup, subscription] = await Promise.all([
    getUserProfile(ctx.userId),
    getStartupByUserId(ctx.userId),
    getUserSubscription(ctx.userId),
  ]);

  if (!profile) {
    redirect('/login');
  }

  if (!profile.onboardingCompleted) {
    redirect('/onboarding');
  }

  return (
    <DashboardShell
      profile={profile}
      startup={startup}
      effectivePlan={getEffectivePlan(subscription)}
      supabaseConfigured={isSupabaseConfigured()}
      stripeConfigured={isStripeConfigured()}
    >
      {children}
    </DashboardShell>
  );
}
