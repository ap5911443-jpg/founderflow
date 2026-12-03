import { NextResponse } from 'next/server';
import { AuthError, requireAuthContext } from '@/lib/auth/session';
import { getSubscriptionAndPlan } from '@/lib/auth/entitlement-guard';
import {
  getStartupByUserId,
  getUserProfile,
  listAnalyticsSnapshots,
  listContentItems,
  listCrmLeads,
  listExperiments,
  listRoadmapPhases,
  listUserLaunchSubmissions,
  listUserTasks,
} from '@/lib/db/repository';

export async function GET() {
  try {
    const ctx = await requireAuthContext();
    const [
      profile,
      startup,
      { subscription, effectivePlan },
      phases,
      tasks,
      experiments,
      leads,
      content,
      snapshots,
      submissions,
    ] = await Promise.all([
      getUserProfile(ctx.userId),
      getStartupByUserId(ctx.userId),
      getSubscriptionAndPlan(ctx.userId),
      listRoadmapPhases(),
      listUserTasks(ctx.userId),
      listExperiments(ctx.userId),
      listCrmLeads(ctx.userId),
      listContentItems(ctx.userId),
      listAnalyticsSnapshots(ctx.userId),
      listUserLaunchSubmissions(ctx.userId),
    ]);

    const todayStr = new Date().toISOString().slice(0, 10);
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'completed').length;
    const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const dueToday = tasks.filter(
      (t) => t.status !== 'completed' && t.dueDate === todayStr
    );
    const overdue = tasks.filter(
      (t) => t.status !== 'completed' && t.dueDate && t.dueDate < todayStr
    );
    const upcoming = tasks.filter(
      (t) => t.status !== 'completed' && (!t.dueDate || t.dueDate > todayStr)
    );

    const activePhaseObj =
      phases.find((phase) =>
        tasks.some((t) => t.phaseNumber === phase.phaseNumber && t.status !== 'completed')
      ) || phases[phases.length - 1];

    const phaseProgress = phases.map((phase) => {
      const phaseTasks = tasks.filter((t) => t.phaseNumber === phase.phaseNumber);
      const done = phaseTasks.filter((t) => t.status === 'completed').length;
      return {
        phaseNumber: phase.phaseNumber,
        title: phase.title,
        total: phaseTasks.length,
        completed: done,
        percent: phaseTasks.length > 0 ? Math.round((done / phaseTasks.length) * 100) : 0,
        accentColor: phase.accentColor,
      };
    });

    const totalVisitors = experiments.reduce((acc, e) => acc + e.visitors, 0);
    const totalSignups = experiments.reduce((acc, e) => acc + e.signups, 0);
    const totalPaying = experiments.reduce((acc, e) => acc + e.payingCustomers, 0);

    const convertedLeads = leads.filter((l) => l.converted || l.status === 'converted');
    const crmPipelineRevenueCents = leads.reduce((acc, l) => acc + l.revenueCents, 0);

    return NextResponse.json({
      profile,
      startup,
      subscription,
      effectivePlan,
      stats: {
        totalTasks,
        completedTasks,
        completionPct,
        dueTodayCount: dueToday.length,
        overdueCount: overdue.length,
        upcomingCount: upcoming.length,
        currentPhase: activePhaseObj || null,
        experimentsCount: experiments.length,
        activeExperimentsCount: experiments.filter((e) => e.status === 'running').length,
        experimentVisitors: totalVisitors,
        experimentSignups: totalSignups,
        experimentPaying: totalPaying,
        totalLeads: leads.length,
        demosBooked: leads.filter((l) => l.demoBooked || l.status === 'demo_booked').length,
        convertedCustomers: convertedLeads.length,
        crmRevenueCents: crmPipelineRevenueCents,
        scheduledContentCount: content.filter((c) => c.status === 'scheduled').length,
        submittedPlatformsCount: submissions.filter(
          (s) => s.status === 'submitted' || s.status === 'featured'
        ).length,
      },
      dueToday: dueToday.slice(0, 6),
      overdue: overdue.slice(0, 6),
      upcoming: upcoming.slice(0, 6),
      phaseProgress,
      latestAnalytics: snapshots.length > 0 ? snapshots[snapshots.length - 1] : null,
      analyticsSeries: snapshots,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Failed to load dashboard overview.' }, { status: 500 });
  }
}
