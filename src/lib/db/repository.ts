import crypto from 'node:crypto';
import { isSupabaseConfigured } from '@/lib/config';
import { PLAYBOOK_LIBRARY } from '@/lib/playbook-library';
import { getLocalDb } from '@/lib/db/local-sqlite';
import {
  mapAnalyticsSnapshot,
  mapBillingEvent,
  mapCompetitor,
  mapContentItem,
  mapCrmLead,
  mapExperiment,
  mapLaunchPlatform,
  mapLaunchSubmission,
  mapMarketingGuide,
  mapMasterTask,
  mapPhase,
  mapProfile,
  mapResource,
  mapRetentionAction,
  mapStartup,
  mapSubscription,
  mapUserTask,
} from '@/lib/db/mappers';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type {
  AnalyticsSnapshot,
  BillingEvent,
  BillingInterval,
  Competitor,
  ContentItem,
  CrmLead,
  LaunchPlatform,
  LaunchSubmissionStatus,
  MarketingExperiment,
  MarketingGuide,
  MasterTask,
  ResourceItem,
  RetentionAction,
  RoadmapPhase,
  StartupProfile,
  SubscriptionPlan,
  SubscriptionStatus,
  TaskPriority,
  TaskStatus,
  UserLaunchSubmission,
  UserProfile,
  UserSubscription,
  UserTask,
} from '@/types/domain';

async function getSupabase() {
  const client = await createSupabaseServerClient();
  if (!client) {
    throw new Error('Supabase client not configured.');
  }
  return client;
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    return data ? mapProfile(data) : null;
  }
  const db = getLocalDb();
  const row = db.prepare('SELECT * FROM profiles WHERE id = ?').get(userId) as Record<string, unknown> | undefined;
  return row ? mapProfile(row) : null;
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<{ fullName: string; notificationsEnabled: boolean; onboardingCompleted: boolean }>
): Promise<UserProfile | null> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const payload: Record<string, unknown> = { updated_at: now };
    if (updates.fullName !== undefined) payload.full_name = updates.fullName;
    if (updates.notificationsEnabled !== undefined) payload.notifications_enabled = updates.notificationsEnabled;
    if (updates.onboardingCompleted !== undefined) payload.onboarding_completed = updates.onboardingCompleted;

    const { data, error } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', userId)
      .select('*')
      .single();
    if (error) throw error;
    return mapProfile(data);
  }

  const db = getLocalDb();
  const existing = await getUserProfile(userId);
  if (!existing) return null;
  db.prepare(
    `UPDATE profiles SET full_name = ?, notifications_enabled = ?, onboarding_completed = ?, updated_at = ? WHERE id = ?`
  ).run(
    updates.fullName ?? existing.fullName,
    (updates.notificationsEnabled ?? existing.notificationsEnabled) ? 1 : 0,
    (updates.onboardingCompleted ?? existing.onboardingCompleted) ? 1 : 0,
    now,
    userId
  );
  return getUserProfile(userId);
}

export async function getStartupByUserId(userId: string): Promise<StartupProfile | null> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase.from('startups').select('*').eq('user_id', userId).maybeSingle();
    return data ? mapStartup(data) : null;
  }
  const db = getLocalDb();
  const row = db.prepare('SELECT * FROM startups WHERE user_id = ?').get(userId) as Record<string, unknown> | undefined;
  return row ? mapStartup(row) : null;
}

export async function upsertStartupAndSeedRoadmap(
  userId: string,
  input: {
    name: string;
    websiteUrl: string;
    description: string;
    category: string;
    stage: string;
    goals: string[];
    marketingExperience: string;
  }
): Promise<{ startup: StartupProfile; seededTasksCount: number }> {
  const now = new Date().toISOString();
  let startup: StartupProfile;

  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from('startups')
      .upsert(
        {
          user_id: userId,
          name: input.name,
          website_url: input.websiteUrl,
          description: input.description,
          category: input.category,
          stage: input.stage,
          goals: input.goals,
          marketing_experience: input.marketingExperience,
          updated_at: now,
        },
        { onConflict: 'user_id' }
      )
      .select('*')
      .single();
    if (error) throw error;
    startup = mapStartup(data);
    await supabase
      .from('profiles')
      .update({ onboarding_completed: true, updated_at: now })
      .eq('id', userId);
  } else {
    const db = getLocalDb();
    const existing = await getStartupByUserId(userId);
    if (existing) {
      db.prepare(
        `UPDATE startups SET name = ?, website_url = ?, description = ?, category = ?, stage = ?, goals = ?, marketing_experience = ?, updated_at = ? WHERE user_id = ?`
      ).run(
        input.name,
        input.websiteUrl,
        input.description,
        input.category,
        input.stage,
        JSON.stringify(input.goals),
        input.marketingExperience,
        now,
        userId
      );
    } else {
      db.prepare(
        `INSERT INTO startups (id, user_id, name, website_url, description, category, stage, goals, marketing_experience, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        crypto.randomUUID(),
        userId,
        input.name,
        input.websiteUrl,
        input.description,
        input.category,
        input.stage,
        JSON.stringify(input.goals),
        input.marketingExperience,
        now,
        now
      );
    }
    db.prepare('UPDATE profiles SET onboarding_completed = 1, updated_at = ? WHERE id = ?').run(now, userId);
    startup = (await getStartupByUserId(userId))!;
  }

  const seededTasksCount = await ensureUserRoadmapSeeded(userId, startup.id, input.stage);
  return { startup, seededTasksCount };
}

function getCompletedThresholdPhaseForStage(stage: string): number {
  switch (stage) {
    case 'Preparing to launch':
      return 3;
    case 'Recently launched':
      return 6;
    case 'Getting first customers':
      return 7;
    case 'Growing existing customers':
      return 9;
    case 'Scaling':
      return 12;
    default:
      return 1;
  }
}

export async function ensureUserRoadmapSeeded(
  userId: string,
  startupId: string | null,
  stage = 'Product development completed'
): Promise<number> {
  const existingTasks = await listUserTasks(userId);
  if (existingTasks.length > 0) return 0;

  const masterTasks = await listMasterTasks();
  const autoReadyPhaseThreshold = getCompletedThresholdPhaseForStage(stage);
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const rows = masterTasks.map((mt) => ({
      user_id: userId,
      startup_id: startupId,
      master_task_id: mt.id,
      phase_number: mt.phaseNumber,
      title: mt.title,
      explanation: mt.explanation,
      why_it_matters: mt.whyItMatters,
      steps: mt.steps,
      recommended_tools: mt.recommendedTools,
      external_resources: mt.externalResources,
      priority: mt.priority,
      estimated_minutes: mt.estimatedMinutes,
      status: mt.phaseNumber < autoReadyPhaseThreshold ? 'completed' : 'not_started',
      dependencies: mt.dependencies,
      completion_criteria: mt.completionCriteria,
      is_optional: mt.isOptional,
      is_custom: false,
      notes: '',
      completed_at: mt.phaseNumber < autoReadyPhaseThreshold ? now : null,
      created_at: now,
      updated_at: now,
    }));
    const { error } = await supabase.from('user_tasks').insert(rows);
    if (error) throw error;
    return rows.length;
  }

  const db = getLocalDb();
  const insertStmt = db.prepare(`
    INSERT INTO user_tasks (
      id, user_id, startup_id, master_task_id, phase_number, title, explanation, why_it_matters,
      steps, recommended_tools, external_resources, priority, estimated_minutes, status,
      due_date, dependencies, completion_criteria, is_optional, is_custom, notes, completed_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, 0, '', ?, ?, ?)
  `);

  for (const mt of masterTasks) {
    const isAutoDone = mt.phaseNumber < autoReadyPhaseThreshold;
    insertStmt.run(
      crypto.randomUUID(),
      userId,
      startupId,
      mt.id,
      mt.phaseNumber,
      mt.title,
      mt.explanation,
      mt.whyItMatters,
      JSON.stringify(mt.steps),
      JSON.stringify(mt.recommendedTools),
      JSON.stringify(mt.externalResources),
      mt.priority,
      mt.estimatedMinutes,
      isAutoDone ? 'completed' : 'not_started',
      JSON.stringify(mt.dependencies),
      mt.completionCriteria,
      mt.isOptional ? 1 : 0,
      isAutoDone ? now : null,
      now,
      now
    );
  }
  return masterTasks.length;
}

export async function listRoadmapPhases(): Promise<RoadmapPhase[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase
      .from('roadmap_phases')
      .select('*')
      .order('phase_number', { ascending: true });
    return (data || []).map(mapPhase);
  }
  const db = getLocalDb();
  const rows = db.prepare('SELECT * FROM roadmap_phases ORDER BY phase_number ASC').all() as Record<string, unknown>[];
  return rows.map(mapPhase);
}

export async function listMasterTasks(): Promise<MasterTask[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase
      .from('master_tasks')
      .select('*')
      .order('phase_number', { ascending: true })
      .order('sort_order', { ascending: true });
    return (data || []).map(mapMasterTask);
  }
  const db = getLocalDb();
  const rows = db
    .prepare('SELECT * FROM master_tasks ORDER BY phase_number ASC, sort_order ASC')
    .all() as Record<string, unknown>[];
  return rows.map(mapMasterTask);
}

export async function listUserTasks(userId: string): Promise<UserTask[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase
      .from('user_tasks')
      .select('*')
      .eq('user_id', userId)
      .order('phase_number', { ascending: true })
      .order('created_at', { ascending: true });
    return (data || []).map(mapUserTask);
  }
  const db = getLocalDb();
  const rows = db
    .prepare('SELECT * FROM user_tasks WHERE user_id = ? ORDER BY phase_number ASC, created_at ASC')
    .all(userId) as Record<string, unknown>[];
  return rows.map(mapUserTask);
}

export async function createUserTask(
  userId: string,
  input: {
    startupId: string | null;
    phaseNumber: number;
    title: string;
    explanation?: string;
    whyItMatters?: string;
    steps?: string[];
    recommendedTools?: string[];
    priority?: TaskPriority;
    estimatedMinutes?: number;
    dueDate?: string | null;
    completionCriteria?: string;
    isOptional?: boolean;
    notes?: string;
  }
): Promise<UserTask> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from('user_tasks')
      .insert({
        id,
        user_id: userId,
        startup_id: input.startupId,
        phase_number: input.phaseNumber,
        title: input.title,
        explanation: input.explanation || '',
        why_it_matters: input.whyItMatters || '',
        steps: input.steps || [],
        recommended_tools: input.recommendedTools || [],
        external_resources: [],
        priority: input.priority || 'medium',
        estimated_minutes: input.estimatedMinutes || 30,
        status: 'not_started',
        due_date: input.dueDate || null,
        dependencies: [],
        completion_criteria: input.completionCriteria || '',
        is_optional: Boolean(input.isOptional),
        is_custom: true,
        notes: input.notes || '',
        created_at: now,
        updated_at: now,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapUserTask(data);
  }

  const db = getLocalDb();
  db.prepare(
    `INSERT INTO user_tasks (
      id, user_id, startup_id, master_task_id, phase_number, title, explanation, why_it_matters,
      steps, recommended_tools, external_resources, priority, estimated_minutes, status,
      due_date, dependencies, completion_criteria, is_optional, is_custom, notes, completed_at, created_at, updated_at
    ) VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, '[]', ?, ?, 'not_started', ?, '[]', ?, ?, 1, ?, NULL, ?, ?)`
  ).run(
    id,
    userId,
    input.startupId,
    input.phaseNumber,
    input.title,
    input.explanation || '',
    input.whyItMatters || '',
    JSON.stringify(input.steps || []),
    JSON.stringify(input.recommendedTools || []),
    input.priority || 'medium',
    input.estimatedMinutes || 30,
    input.dueDate || null,
    input.completionCriteria || '',
    input.isOptional ? 1 : 0,
    input.notes || '',
    now,
    now
  );
  const row = db.prepare('SELECT * FROM user_tasks WHERE id = ? AND user_id = ?').get(id, userId) as Record<string, unknown>;
  return mapUserTask(row);
}

export async function updateUserTask(
  userId: string,
  taskId: string,
  updates: Partial<{
    title: string;
    explanation: string;
    priority: TaskPriority;
    status: TaskStatus;
    dueDate: string | null;
    notes: string;
    phaseNumber: number;
    isOptional: boolean;
  }>
): Promise<UserTask | null> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const payload: Record<string, unknown> = { updated_at: now };
    if (updates.title !== undefined) payload.title = updates.title;
    if (updates.explanation !== undefined) payload.explanation = updates.explanation;
    if (updates.priority !== undefined) payload.priority = updates.priority;
    if (updates.status !== undefined) {
      payload.status = updates.status;
      payload.completed_at = updates.status === 'completed' ? now : null;
    }
    if (updates.dueDate !== undefined) payload.due_date = updates.dueDate;
    if (updates.notes !== undefined) payload.notes = updates.notes;
    if (updates.phaseNumber !== undefined) payload.phase_number = updates.phaseNumber;
    if (updates.isOptional !== undefined) payload.is_optional = updates.isOptional;

    const { data, error } = await supabase
      .from('user_tasks')
      .update(payload)
      .eq('id', taskId)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data ? mapUserTask(data) : null;
  }

  const db = getLocalDb();
  const existingRow = db
    .prepare('SELECT * FROM user_tasks WHERE id = ? AND user_id = ?')
    .get(taskId, userId) as Record<string, unknown> | undefined;
  if (!existingRow) return null;
  const existing = mapUserTask(existingRow);

  const nextStatus = updates.status ?? existing.status;
  const nextCompletedAt =
    updates.status !== undefined
      ? updates.status === 'completed'
        ? now
        : null
      : existing.completedAt;

  db.prepare(
    `UPDATE user_tasks SET title = ?, explanation = ?, priority = ?, status = ?, due_date = ?, notes = ?, phase_number = ?, is_optional = ?, completed_at = ?, updated_at = ?
     WHERE id = ? AND user_id = ?`
  ).run(
    updates.title ?? existing.title,
    updates.explanation ?? existing.explanation,
    updates.priority ?? existing.priority,
    nextStatus,
    updates.dueDate !== undefined ? updates.dueDate : existing.dueDate,
    updates.notes ?? existing.notes,
    updates.phaseNumber ?? existing.phaseNumber,
    (updates.isOptional ?? existing.isOptional) ? 1 : 0,
    nextCompletedAt,
    now,
    taskId,
    userId
  );

  const updatedRow = db.prepare('SELECT * FROM user_tasks WHERE id = ? AND user_id = ?').get(taskId, userId) as Record<string, unknown>;
  return mapUserTask(updatedRow);
}

export async function deleteUserTask(userId: string, taskId: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { error, count } = await supabase
      .from('user_tasks')
      .delete({ count: 'exact' })
      .eq('id', taskId)
      .eq('user_id', userId);
    if (error) throw error;
    return (count || 0) > 0;
  }
  const db = getLocalDb();
  const result = db.prepare('DELETE FROM user_tasks WHERE id = ? AND user_id = ?').run(taskId, userId);
  return result.changes > 0;
}

// Launch Directory & Submissions
export async function listLaunchPlatforms(): Promise<LaunchPlatform[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase.from('launch_platforms').select('*').order('sort_order', { ascending: true });
    return (data || []).map(mapLaunchPlatform);
  }
  const db = getLocalDb();
  const rows = db.prepare('SELECT * FROM launch_platforms ORDER BY sort_order ASC').all() as Record<string, unknown>[];
  return rows.map(mapLaunchPlatform);
}

export async function listUserLaunchSubmissions(userId: string): Promise<UserLaunchSubmission[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase.from('user_launch_submissions').select('*').eq('user_id', userId);
    return (data || []).map(mapLaunchSubmission);
  }
  const db = getLocalDb();
  const rows = db.prepare('SELECT * FROM user_launch_submissions WHERE user_id = ?').all(userId) as Record<string, unknown>[];
  return rows.map(mapLaunchSubmission);
}

export async function upsertUserLaunchSubmission(
  userId: string,
  platformId: string,
  input: Partial<{
    status: LaunchSubmissionStatus;
    isFavorite: boolean;
    personalNotes: string;
  }>
): Promise<UserLaunchSubmission> {
  const now = new Date().toISOString();
  const existingList = await listUserLaunchSubmissions(userId);
  const existing = existingList.find((s) => s.platformId === platformId);

  const nextStatus = input.status ?? existing?.status ?? 'not_submitted';
  const nextFav = input.isFavorite ?? existing?.isFavorite ?? false;
  const nextNotes = input.personalNotes ?? existing?.personalNotes ?? '';
  const history = [...(existing?.history || [])];
  if (input.status && input.status !== existing?.status) {
    history.unshift({
      date: now,
      status: input.status,
      note: nextNotes || `Marked as ${input.status}`,
    });
  }
  const submittedAt =
    nextStatus === 'submitted' || nextStatus === 'featured'
      ? existing?.submittedAt || now
      : existing?.submittedAt || null;

  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from('user_launch_submissions')
      .upsert(
        {
          user_id: userId,
          platform_id: platformId,
          status: nextStatus,
          is_favorite: nextFav,
          personal_notes: nextNotes,
          submitted_at: submittedAt,
          history,
          updated_at: now,
        },
        { onConflict: 'user_id,platform_id' }
      )
      .select('*')
      .single();
    if (error) throw error;
    return mapLaunchSubmission(data);
  }

  const db = getLocalDb();
  if (existing) {
    db.prepare(
      `UPDATE user_launch_submissions SET status = ?, is_favorite = ?, personal_notes = ?, submitted_at = ?, history = ?, updated_at = ?
       WHERE user_id = ? AND platform_id = ?`
    ).run(nextStatus, nextFav ? 1 : 0, nextNotes, submittedAt, JSON.stringify(history), now, userId, platformId);
  } else {
    db.prepare(
      `INSERT INTO user_launch_submissions (id, user_id, platform_id, status, is_favorite, personal_notes, submitted_at, history, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(crypto.randomUUID(), userId, platformId, nextStatus, nextFav ? 1 : 0, nextNotes, submittedAt, JSON.stringify(history), now);
  }
  const row = db
    .prepare('SELECT * FROM user_launch_submissions WHERE user_id = ? AND platform_id = ?')
    .get(userId, platformId) as Record<string, unknown>;
  return mapLaunchSubmission(row);
}

function mergePlaybookLibrary(dbGuides: MarketingGuide[]): MarketingGuide[] {
  const bySlug = new Map(PLAYBOOK_LIBRARY.map((g) => [g.slug, g]));
  const seenSlugs = new Set<string>();

  const enriched = dbGuides.map((g) => {
    seenSlugs.add(g.slug);
    const canonical = bySlug.get(g.slug);
    if (!canonical) return g;
    return {
      ...canonical,
      id: g.id,
      tierRequired: g.tierRequired || canonical.tierRequired,
    };
  });

  const missingCanonical = PLAYBOOK_LIBRARY.filter((g) => !seenSlugs.has(g.slug));
  return [...enriched, ...missingCanonical].sort((a, b) => {
    if (a.slug === '30-day-starter-plan') return -1;
    if (b.slug === '30-day-starter-plan') return 1;
    return a.channelName.localeCompare(b.channelName);
  });
}

// Marketing Guides & Resources
export async function listMarketingGuides(): Promise<MarketingGuide[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase.from('marketing_guides').select('*').order('channel_name', { ascending: true });
    return mergePlaybookLibrary((data || []).map(mapMarketingGuide));
  }
  const db = getLocalDb();
  const rows = db.prepare('SELECT * FROM marketing_guides ORDER BY channel_name ASC').all() as Record<string, unknown>[];
  return mergePlaybookLibrary(rows.map(mapMarketingGuide));
}

export async function listResources(): Promise<ResourceItem[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase.from('resources').select('*').order('created_at', { ascending: false });
    return (data || []).map(mapResource);
  }
  const db = getLocalDb();
  const rows = db.prepare('SELECT * FROM resources ORDER BY created_at DESC').all() as Record<string, unknown>[];
  return rows.map(mapResource);
}

// Marketing Experiments
export async function listExperiments(userId: string): Promise<MarketingExperiment[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase
      .from('marketing_experiments')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return (data || []).map(mapExperiment);
  }
  const db = getLocalDb();
  const rows = db
    .prepare('SELECT * FROM marketing_experiments WHERE user_id = ? ORDER BY created_at DESC')
    .all(userId) as Record<string, unknown>[];
  return rows.map(mapExperiment);
}

export async function createExperiment(
  userId: string,
  input: Omit<MarketingExperiment, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<MarketingExperiment> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from('marketing_experiments')
      .insert({
        id,
        user_id: userId,
        startup_id: input.startupId,
        title: input.title,
        channel: input.channel,
        objective: input.objective,
        hypothesis: input.hypothesis,
        budget_cents: input.budgetCents,
        start_date: input.startDate,
        end_date: input.endDate,
        visitors: input.visitors,
        signups: input.signups,
        activated_users: input.activatedUsers,
        paying_customers: input.payingCustomers,
        status: input.status,
        result_summary: input.resultSummary,
        lessons_learned: input.lessonsLearned,
        created_at: now,
        updated_at: now,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapExperiment(data);
  }

  const db = getLocalDb();
  db.prepare(
    `INSERT INTO marketing_experiments (
      id, user_id, startup_id, title, channel, objective, hypothesis, budget_cents,
      start_date, end_date, visitors, signups, activated_users, paying_customers,
      status, result_summary, lessons_learned, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    userId,
    input.startupId,
    input.title,
    input.channel,
    input.objective,
    input.hypothesis,
    input.budgetCents,
    input.startDate,
    input.endDate,
    input.visitors,
    input.signups,
    input.activatedUsers,
    input.payingCustomers,
    input.status,
    input.resultSummary,
    input.lessonsLearned,
    now,
    now
  );
  const row = db.prepare('SELECT * FROM marketing_experiments WHERE id = ? AND user_id = ?').get(id, userId) as Record<string, unknown>;
  return mapExperiment(row);
}

export async function updateExperiment(
  userId: string,
  experimentId: string,
  updates: Partial<Omit<MarketingExperiment, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>
): Promise<MarketingExperiment | null> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const payload: Record<string, unknown> = { updated_at: now };
    if (updates.title !== undefined) payload.title = updates.title;
    if (updates.channel !== undefined) payload.channel = updates.channel;
    if (updates.objective !== undefined) payload.objective = updates.objective;
    if (updates.hypothesis !== undefined) payload.hypothesis = updates.hypothesis;
    if (updates.budgetCents !== undefined) payload.budget_cents = updates.budgetCents;
    if (updates.startDate !== undefined) payload.start_date = updates.startDate;
    if (updates.endDate !== undefined) payload.end_date = updates.endDate;
    if (updates.visitors !== undefined) payload.visitors = updates.visitors;
    if (updates.signups !== undefined) payload.signups = updates.signups;
    if (updates.activatedUsers !== undefined) payload.activated_users = updates.activatedUsers;
    if (updates.payingCustomers !== undefined) payload.paying_customers = updates.payingCustomers;
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.resultSummary !== undefined) payload.result_summary = updates.resultSummary;
    if (updates.lessonsLearned !== undefined) payload.lessons_learned = updates.lessonsLearned;

    const { data, error } = await supabase
      .from('marketing_experiments')
      .update(payload)
      .eq('id', experimentId)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data ? mapExperiment(data) : null;
  }

  const db = getLocalDb();
  const row = db
    .prepare('SELECT * FROM marketing_experiments WHERE id = ? AND user_id = ?')
    .get(experimentId, userId) as Record<string, unknown> | undefined;
  if (!row) return null;
  const ex = mapExperiment(row);
  db.prepare(
    `UPDATE marketing_experiments SET title = ?, channel = ?, objective = ?, hypothesis = ?, budget_cents = ?, start_date = ?, end_date = ?, visitors = ?, signups = ?, activated_users = ?, paying_customers = ?, status = ?, result_summary = ?, lessons_learned = ?, updated_at = ?
     WHERE id = ? AND user_id = ?`
  ).run(
    updates.title ?? ex.title,
    updates.channel ?? ex.channel,
    updates.objective ?? ex.objective,
    updates.hypothesis ?? ex.hypothesis,
    updates.budgetCents ?? ex.budgetCents,
    updates.startDate !== undefined ? updates.startDate : ex.startDate,
    updates.endDate !== undefined ? updates.endDate : ex.endDate,
    updates.visitors ?? ex.visitors,
    updates.signups ?? ex.signups,
    updates.activatedUsers ?? ex.activatedUsers,
    updates.payingCustomers ?? ex.payingCustomers,
    updates.status ?? ex.status,
    updates.resultSummary ?? ex.resultSummary,
    updates.lessonsLearned ?? ex.lessonsLearned,
    now,
    experimentId,
    userId
  );
  const updated = db.prepare('SELECT * FROM marketing_experiments WHERE id = ? AND user_id = ?').get(experimentId, userId) as Record<string, unknown>;
  return mapExperiment(updated);
}

export async function deleteExperiment(userId: string, experimentId: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { count, error } = await supabase
      .from('marketing_experiments')
      .delete({ count: 'exact' })
      .eq('id', experimentId)
      .eq('user_id', userId);
    if (error) throw error;
    return (count || 0) > 0;
  }
  const db = getLocalDb();
  return db.prepare('DELETE FROM marketing_experiments WHERE id = ? AND user_id = ?').run(experimentId, userId).changes > 0;
}

// CRM Leads
export async function listCrmLeads(userId: string): Promise<CrmLead[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase
      .from('crm_leads')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return (data || []).map(mapCrmLead);
  }
  const db = getLocalDb();
  const rows = db.prepare('SELECT * FROM crm_leads WHERE user_id = ? ORDER BY created_at DESC').all(userId) as Record<string, unknown>[];
  return rows.map(mapCrmLead);
}

export async function createCrmLead(
  userId: string,
  input: Omit<CrmLead, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<CrmLead> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from('crm_leads')
      .insert({
        id,
        user_id: userId,
        startup_id: input.startupId,
        name: input.name,
        company: input.company,
        website: input.website,
        contact_source: input.contactSource,
        email: input.email,
        social_profile: input.socialProfile,
        contact_date: input.contactDate,
        follow_up_date: input.followUpDate,
        status: input.status,
        demo_booked: input.demoBooked,
        converted: input.converted,
        revenue_cents: input.revenueCents,
        notes: input.notes,
        created_at: now,
        updated_at: now,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapCrmLead(data);
  }
  const db = getLocalDb();
  db.prepare(
    `INSERT INTO crm_leads (id, user_id, startup_id, name, company, website, contact_source, email, social_profile, contact_date, follow_up_date, status, demo_booked, converted, revenue_cents, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    userId,
    input.startupId,
    input.name,
    input.company,
    input.website,
    input.contactSource,
    input.email,
    input.socialProfile,
    input.contactDate,
    input.followUpDate,
    input.status,
    input.demoBooked ? 1 : 0,
    input.converted ? 1 : 0,
    input.revenueCents,
    input.notes,
    now,
    now
  );
  const row = db.prepare('SELECT * FROM crm_leads WHERE id = ? AND user_id = ?').get(id, userId) as Record<string, unknown>;
  return mapCrmLead(row);
}

export async function updateCrmLead(
  userId: string,
  leadId: string,
  updates: Partial<Omit<CrmLead, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>
): Promise<CrmLead | null> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const payload: Record<string, unknown> = { updated_at: now };
    if (updates.name !== undefined) payload.name = updates.name;
    if (updates.company !== undefined) payload.company = updates.company;
    if (updates.website !== undefined) payload.website = updates.website;
    if (updates.contactSource !== undefined) payload.contact_source = updates.contactSource;
    if (updates.email !== undefined) payload.email = updates.email;
    if (updates.socialProfile !== undefined) payload.social_profile = updates.socialProfile;
    if (updates.contactDate !== undefined) payload.contact_date = updates.contactDate;
    if (updates.followUpDate !== undefined) payload.follow_up_date = updates.followUpDate;
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.demoBooked !== undefined) payload.demo_booked = updates.demoBooked;
    if (updates.converted !== undefined) payload.converted = updates.converted;
    if (updates.revenueCents !== undefined) payload.revenue_cents = updates.revenueCents;
    if (updates.notes !== undefined) payload.notes = updates.notes;

    const { data, error } = await supabase
      .from('crm_leads')
      .update(payload)
      .eq('id', leadId)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data ? mapCrmLead(data) : null;
  }

  const db = getLocalDb();
  const row = db.prepare('SELECT * FROM crm_leads WHERE id = ? AND user_id = ?').get(leadId, userId) as Record<string, unknown> | undefined;
  if (!row) return null;
  const ex = mapCrmLead(row);
  db.prepare(
    `UPDATE crm_leads SET name = ?, company = ?, website = ?, contact_source = ?, email = ?, social_profile = ?, contact_date = ?, follow_up_date = ?, status = ?, demo_booked = ?, converted = ?, revenue_cents = ?, notes = ?, updated_at = ?
     WHERE id = ? AND user_id = ?`
  ).run(
    updates.name ?? ex.name,
    updates.company ?? ex.company,
    updates.website ?? ex.website,
    updates.contactSource ?? ex.contactSource,
    updates.email ?? ex.email,
    updates.socialProfile ?? ex.socialProfile,
    updates.contactDate !== undefined ? updates.contactDate : ex.contactDate,
    updates.followUpDate !== undefined ? updates.followUpDate : ex.followUpDate,
    updates.status ?? ex.status,
    (updates.demoBooked ?? ex.demoBooked) ? 1 : 0,
    (updates.converted ?? ex.converted) ? 1 : 0,
    updates.revenueCents ?? ex.revenueCents,
    updates.notes ?? ex.notes,
    now,
    leadId,
    userId
  );
  const updated = db.prepare('SELECT * FROM crm_leads WHERE id = ? AND user_id = ?').get(leadId, userId) as Record<string, unknown>;
  return mapCrmLead(updated);
}

export async function deleteCrmLead(userId: string, leadId: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { count, error } = await supabase
      .from('crm_leads')
      .delete({ count: 'exact' })
      .eq('id', leadId)
      .eq('user_id', userId);
    if (error) throw error;
    return (count || 0) > 0;
  }
  const db = getLocalDb();
  return db.prepare('DELETE FROM crm_leads WHERE id = ? AND user_id = ?').run(leadId, userId).changes > 0;
}

// Content Calendar
export async function listContentItems(userId: string): Promise<ContentItem[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase
      .from('content_items')
      .select('*')
      .eq('user_id', userId)
      .order('publish_date', { ascending: true });
    return (data || []).map(mapContentItem);
  }
  const db = getLocalDb();
  const rows = db
    .prepare('SELECT * FROM content_items WHERE user_id = ? ORDER BY COALESCE(publish_date, created_at) ASC')
    .all(userId) as Record<string, unknown>[];
  return rows.map(mapContentItem);
}

export async function createContentItem(
  userId: string,
  input: Omit<ContentItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<ContentItem> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from('content_items')
      .insert({
        id,
        user_id: userId,
        startup_id: input.startupId,
        title: input.title,
        platform: input.platform,
        format: input.format,
        draft: input.draft,
        publish_date: input.publishDate,
        status: input.status,
        campaign: input.campaign,
        performance_notes: input.performanceNotes,
        impressions: input.impressions,
        clicks: input.clicks,
        conversions: input.conversions,
        created_at: now,
        updated_at: now,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapContentItem(data);
  }
  const db = getLocalDb();
  db.prepare(
    `INSERT INTO content_items (id, user_id, startup_id, title, platform, format, draft, publish_date, status, campaign, performance_notes, impressions, clicks, conversions, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    userId,
    input.startupId,
    input.title,
    input.platform,
    input.format,
    input.draft,
    input.publishDate,
    input.status,
    input.campaign,
    input.performanceNotes,
    input.impressions,
    input.clicks,
    input.conversions,
    now,
    now
  );
  const row = db.prepare('SELECT * FROM content_items WHERE id = ? AND user_id = ?').get(id, userId) as Record<string, unknown>;
  return mapContentItem(row);
}

export async function updateContentItem(
  userId: string,
  itemId: string,
  updates: Partial<Omit<ContentItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>
): Promise<ContentItem | null> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const payload: Record<string, unknown> = { updated_at: now };
    if (updates.title !== undefined) payload.title = updates.title;
    if (updates.platform !== undefined) payload.platform = updates.platform;
    if (updates.format !== undefined) payload.format = updates.format;
    if (updates.draft !== undefined) payload.draft = updates.draft;
    if (updates.publishDate !== undefined) payload.publish_date = updates.publishDate;
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.campaign !== undefined) payload.campaign = updates.campaign;
    if (updates.performanceNotes !== undefined) payload.performance_notes = updates.performanceNotes;
    if (updates.impressions !== undefined) payload.impressions = updates.impressions;
    if (updates.clicks !== undefined) payload.clicks = updates.clicks;
    if (updates.conversions !== undefined) payload.conversions = updates.conversions;

    const { data, error } = await supabase
      .from('content_items')
      .update(payload)
      .eq('id', itemId)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data ? mapContentItem(data) : null;
  }
  const db = getLocalDb();
  const row = db.prepare('SELECT * FROM content_items WHERE id = ? AND user_id = ?').get(itemId, userId) as Record<string, unknown> | undefined;
  if (!row) return null;
  const ex = mapContentItem(row);
  db.prepare(
    `UPDATE content_items SET title = ?, platform = ?, format = ?, draft = ?, publish_date = ?, status = ?, campaign = ?, performance_notes = ?, impressions = ?, clicks = ?, conversions = ?, updated_at = ?
     WHERE id = ? AND user_id = ?`
  ).run(
    updates.title ?? ex.title,
    updates.platform ?? ex.platform,
    updates.format ?? ex.format,
    updates.draft ?? ex.draft,
    updates.publishDate !== undefined ? updates.publishDate : ex.publishDate,
    updates.status ?? ex.status,
    updates.campaign ?? ex.campaign,
    updates.performanceNotes ?? ex.performanceNotes,
    updates.impressions ?? ex.impressions,
    updates.clicks ?? ex.clicks,
    updates.conversions ?? ex.conversions,
    now,
    itemId,
    userId
  );
  const updated = db.prepare('SELECT * FROM content_items WHERE id = ? AND user_id = ?').get(itemId, userId) as Record<string, unknown>;
  return mapContentItem(updated);
}

export async function deleteContentItem(userId: string, itemId: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { count, error } = await supabase
      .from('content_items')
      .delete({ count: 'exact' })
      .eq('id', itemId)
      .eq('user_id', userId);
    if (error) throw error;
    return (count || 0) > 0;
  }
  const db = getLocalDb();
  return db.prepare('DELETE FROM content_items WHERE id = ? AND user_id = ?').run(itemId, userId).changes > 0;
}

// Competitors
export async function listCompetitors(userId: string): Promise<Competitor[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase
      .from('competitors')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return (data || []).map(mapCompetitor);
  }
  const db = getLocalDb();
  const rows = db.prepare('SELECT * FROM competitors WHERE user_id = ? ORDER BY created_at DESC').all(userId) as Record<string, unknown>[];
  return rows.map(mapCompetitor);
}

export async function createCompetitor(
  userId: string,
  input: Omit<Competitor, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<Competitor> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from('competitors')
      .insert({
        id,
        user_id: userId,
        startup_id: input.startupId,
        name: input.name,
        website: input.website,
        category: input.category,
        pricing: input.pricing,
        features: input.features,
        positioning: input.positioning,
        strengths: input.strengths,
        weaknesses: input.weaknesses,
        marketing_channels: input.marketingChannels,
        notes: input.notes,
        created_at: now,
        updated_at: now,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapCompetitor(data);
  }
  const db = getLocalDb();
  db.prepare(
    `INSERT INTO competitors (id, user_id, startup_id, name, website, category, pricing, features, positioning, strengths, weaknesses, marketing_channels, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    userId,
    input.startupId,
    input.name,
    input.website,
    input.category,
    input.pricing,
    JSON.stringify(input.features),
    input.positioning,
    JSON.stringify(input.strengths),
    JSON.stringify(input.weaknesses),
    JSON.stringify(input.marketingChannels),
    input.notes,
    now,
    now
  );
  const row = db.prepare('SELECT * FROM competitors WHERE id = ? AND user_id = ?').get(id, userId) as Record<string, unknown>;
  return mapCompetitor(row);
}

export async function deleteCompetitor(userId: string, competitorId: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { count, error } = await supabase
      .from('competitors')
      .delete({ count: 'exact' })
      .eq('id', competitorId)
      .eq('user_id', userId);
    if (error) throw error;
    return (count || 0) > 0;
  }
  const db = getLocalDb();
  return db.prepare('DELETE FROM competitors WHERE id = ? AND user_id = ?').run(competitorId, userId).changes > 0;
}

// Analytics Snapshots
export async function listAnalyticsSnapshots(userId: string): Promise<AnalyticsSnapshot[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase
      .from('analytics_snapshots')
      .select('*')
      .eq('user_id', userId)
      .order('recorded_date', { ascending: true });
    return (data || []).map(mapAnalyticsSnapshot);
  }
  const db = getLocalDb();
  const rows = db
    .prepare('SELECT * FROM analytics_snapshots WHERE user_id = ? ORDER BY recorded_date ASC')
    .all(userId) as Record<string, unknown>[];
  return rows.map(mapAnalyticsSnapshot);
}

export async function createAnalyticsSnapshot(
  userId: string,
  input: Omit<AnalyticsSnapshot, 'id' | 'userId' | 'createdAt'>
): Promise<AnalyticsSnapshot> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from('analytics_snapshots')
      .insert({
        id,
        user_id: userId,
        startup_id: input.startupId,
        recorded_date: input.recordedDate,
        source_label: input.sourceLabel || 'Manual entry',
        total_customers: input.totalCustomers,
        active_users: input.activeUsers,
        new_signups: input.newSignups,
        mrr_cents: input.mrrCents,
        churn_rate: input.churnRate,
        cac_cents: input.cacCents,
        ltv_cents: input.ltvCents,
        conversion_rate: input.conversionRate,
        retention_rate: input.retentionRate,
        notes: input.notes,
        created_at: now,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapAnalyticsSnapshot(data);
  }
  const db = getLocalDb();
  db.prepare(
    `INSERT INTO analytics_snapshots (id, user_id, startup_id, recorded_date, source_label, total_customers, active_users, new_signups, mrr_cents, churn_rate, cac_cents, ltv_cents, conversion_rate, retention_rate, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    userId,
    input.startupId,
    input.recordedDate,
    input.sourceLabel || 'Manual entry',
    input.totalCustomers,
    input.activeUsers,
    input.newSignups,
    input.mrrCents,
    input.churnRate,
    input.cacCents,
    input.ltvCents,
    input.conversionRate,
    input.retentionRate,
    input.notes,
    now
  );
  const row = db.prepare('SELECT * FROM analytics_snapshots WHERE id = ? AND user_id = ?').get(id, userId) as Record<string, unknown>;
  return mapAnalyticsSnapshot(row);
}

export async function deleteAnalyticsSnapshot(userId: string, snapshotId: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { count, error } = await supabase
      .from('analytics_snapshots')
      .delete({ count: 'exact' })
      .eq('id', snapshotId)
      .eq('user_id', userId);
    if (error) throw error;
    return (count || 0) > 0;
  }
  const db = getLocalDb();
  return db.prepare('DELETE FROM analytics_snapshots WHERE id = ? AND user_id = ?').run(snapshotId, userId).changes > 0;
}

// Retention Actions
export async function listRetentionActions(userId: string): Promise<RetentionAction[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase
      .from('retention_actions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return (data || []).map(mapRetentionAction);
  }
  const db = getLocalDb();
  const rows = db
    .prepare('SELECT * FROM retention_actions WHERE user_id = ? ORDER BY created_at DESC')
    .all(userId) as Record<string, unknown>[];
  return rows.map(mapRetentionAction);
}

export async function createRetentionAction(
  userId: string,
  input: Omit<RetentionAction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<RetentionAction> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from('retention_actions')
      .insert({
        id,
        user_id: userId,
        startup_id: input.startupId,
        title: input.title,
        category: input.category,
        trigger_condition: input.triggerCondition,
        action_plan: input.actionPlan,
        status: input.status,
        impact_notes: input.impactNotes,
        created_at: now,
        updated_at: now,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapRetentionAction(data);
  }
  const db = getLocalDb();
  db.prepare(
    `INSERT INTO retention_actions (id, user_id, startup_id, title, category, trigger_condition, action_plan, status, impact_notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    userId,
    input.startupId,
    input.title,
    input.category,
    input.triggerCondition,
    input.actionPlan,
    input.status,
    input.impactNotes,
    now,
    now
  );
  const row = db.prepare('SELECT * FROM retention_actions WHERE id = ? AND user_id = ?').get(id, userId) as Record<string, unknown>;
  return mapRetentionAction(row);
}

export async function updateRetentionAction(
  userId: string,
  actionId: string,
  updates: Partial<Pick<RetentionAction, 'status' | 'impactNotes' | 'actionPlan'>>
): Promise<RetentionAction | null> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const payload: Record<string, unknown> = { updated_at: now };
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.impactNotes !== undefined) payload.impact_notes = updates.impactNotes;
    if (updates.actionPlan !== undefined) payload.action_plan = updates.actionPlan;
    const { data, error } = await supabase
      .from('retention_actions')
      .update(payload)
      .eq('id', actionId)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data ? mapRetentionAction(data) : null;
  }
  const db = getLocalDb();
  const row = db.prepare('SELECT * FROM retention_actions WHERE id = ? AND user_id = ?').get(actionId, userId) as Record<string, unknown> | undefined;
  if (!row) return null;
  const ex = mapRetentionAction(row);
  db.prepare(
    'UPDATE retention_actions SET status = ?, impact_notes = ?, action_plan = ?, updated_at = ? WHERE id = ? AND user_id = ?'
  ).run(
    updates.status ?? ex.status,
    updates.impactNotes ?? ex.impactNotes,
    updates.actionPlan ?? ex.actionPlan,
    now,
    actionId,
    userId
  );
  const updated = db.prepare('SELECT * FROM retention_actions WHERE id = ? AND user_id = ?').get(actionId, userId) as Record<string, unknown>;
  return mapRetentionAction(updated);
}

// Subscriptions & Billing (server-side only)
export async function getUserSubscription(userId: string): Promise<UserSubscription | null> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase.from('subscriptions').select('*').eq('user_id', userId).maybeSingle();
    return data ? mapSubscription(data) : null;
  }
  const db = getLocalDb();
  const row = db.prepare('SELECT * FROM subscriptions WHERE user_id = ?').get(userId) as Record<string, unknown> | undefined;
  return row ? mapSubscription(row) : null;
}

export async function listBillingEvents(userId: string): Promise<BillingEvent[]> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabase();
    const { data } = await supabase
      .from('billing_events')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return (data || []).map(mapBillingEvent);
  }
  const db = getLocalDb();
  const rows = db
    .prepare('SELECT * FROM billing_events WHERE user_id = ? ORDER BY created_at DESC')
    .all(userId) as Record<string, unknown>[];
  return rows.map(mapBillingEvent);
}

export async function upsertSubscriptionFromServer(input: {
  userId: string;
  plan: SubscriptionPlan;
  billingInterval: BillingInterval;
  status: SubscriptionStatus;
  paymentProvider?: 'polar' | 'stripe' | 'sandbox';
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  polarCustomerId?: string | null;
  polarSubscriptionId?: string | null;
  polarProductId?: string | null;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
}): Promise<UserSubscription> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error('SUPABASE_SERVICE_ROLE_KEY required to mutate subscriptions.');
    const payload: Record<string, unknown> = {
      user_id: input.userId,
      plan: input.plan,
      billing_interval: input.billingInterval,
      status: input.status,
      current_period_end: input.currentPeriodEnd ?? null,
      cancel_at_period_end: Boolean(input.cancelAtPeriodEnd),
      updated_at: now,
    };
    if (input.paymentProvider !== undefined) payload.payment_provider = input.paymentProvider;
    if (input.stripeCustomerId !== undefined) payload.stripe_customer_id = input.stripeCustomerId;
    if (input.stripeSubscriptionId !== undefined) payload.stripe_subscription_id = input.stripeSubscriptionId;
    if (input.polarCustomerId !== undefined) payload.polar_customer_id = input.polarCustomerId;
    if (input.polarSubscriptionId !== undefined) payload.polar_subscription_id = input.polarSubscriptionId;
    if (input.polarProductId !== undefined) payload.polar_product_id = input.polarProductId;

    const { data, error } = await admin
      .from('subscriptions')
      .upsert(payload, { onConflict: 'user_id' })
      .select('*')
      .single();
    if (error) throw error;
    return mapSubscription(data);
  }

  const db = getLocalDb();
  const existing = db.prepare('SELECT id FROM subscriptions WHERE user_id = ?').get(input.userId) as { id: string } | undefined;
  if (existing) {
    db.prepare(
      `UPDATE subscriptions
       SET plan = ?, billing_interval = ?, status = ?,
           payment_provider = COALESCE(?, payment_provider),
           stripe_customer_id = COALESCE(?, stripe_customer_id),
           stripe_subscription_id = COALESCE(?, stripe_subscription_id),
           polar_customer_id = COALESCE(?, polar_customer_id),
           polar_subscription_id = COALESCE(?, polar_subscription_id),
           polar_product_id = COALESCE(?, polar_product_id),
           current_period_end = ?, cancel_at_period_end = ?, updated_at = ?
       WHERE user_id = ?`
    ).run(
      input.plan,
      input.billingInterval,
      input.status,
      input.paymentProvider ?? null,
      input.stripeCustomerId ?? null,
      input.stripeSubscriptionId ?? null,
      input.polarCustomerId ?? null,
      input.polarSubscriptionId ?? null,
      input.polarProductId ?? null,
      input.currentPeriodEnd ?? null,
      input.cancelAtPeriodEnd ? 1 : 0,
      now,
      input.userId
    );
  } else {
    db.prepare(
      `INSERT INTO subscriptions (
        id, user_id, plan, billing_interval, status, payment_provider,
        stripe_customer_id, stripe_subscription_id,
        polar_customer_id, polar_subscription_id, polar_product_id,
        current_period_end, cancel_at_period_end, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      input.userId,
      input.plan,
      input.billingInterval,
      input.status,
      input.paymentProvider ?? 'polar',
      input.stripeCustomerId ?? null,
      input.stripeSubscriptionId ?? null,
      input.polarCustomerId ?? null,
      input.polarSubscriptionId ?? null,
      input.polarProductId ?? null,
      input.currentPeriodEnd ?? null,
      input.cancelAtPeriodEnd ? 1 : 0,
      now,
      now
    );
  }
  const row = db.prepare('SELECT * FROM subscriptions WHERE user_id = ?').get(input.userId) as Record<string, unknown>;
  return mapSubscription(row);
}

export async function recordBillingEvent(input: {
  userId: string;
  stripeEventId: string;
  eventType: string;
  plan: string | null;
  amountCents: number;
  currency?: string;
  status: string;
  invoiceUrl?: string | null;
}): Promise<void> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error('SUPABASE_SERVICE_ROLE_KEY required to record billing events.');
    await admin.from('billing_events').upsert(
      {
        user_id: input.userId,
        stripe_event_id: input.stripeEventId,
        event_type: input.eventType,
        plan: input.plan,
        amount_cents: input.amountCents,
        currency: input.currency || 'usd',
        status: input.status,
        invoice_url: input.invoiceUrl || null,
        created_at: now,
      },
      { onConflict: 'stripe_event_id' }
    );
    return;
  }
  const db = getLocalDb();
  db.prepare(
    `INSERT OR IGNORE INTO billing_events (id, user_id, stripe_event_id, event_type, plan, amount_cents, currency, status, invoice_url, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    input.userId,
    input.stripeEventId,
    input.eventType,
    input.plan,
    input.amountCents,
    input.currency || 'usd',
    input.status,
    input.invoiceUrl || null,
    now
  );
}

export async function findUserIdByStripeCustomerOrSub(
  customerId: string | null,
  subscriptionId: string | null
): Promise<string | null> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return null;
    if (subscriptionId) {
      const { data } = await admin
        .from('subscriptions')
        .select('user_id')
        .eq('stripe_subscription_id', subscriptionId)
        .maybeSingle();
      if (data?.user_id) return data.user_id;
    }
    if (customerId) {
      const { data } = await admin
        .from('subscriptions')
        .select('user_id')
        .eq('stripe_customer_id', customerId)
        .maybeSingle();
      if (data?.user_id) return data.user_id;
    }
    return null;
  }

  const db = getLocalDb();
  if (subscriptionId) {
    const row = db
      .prepare('SELECT user_id FROM subscriptions WHERE stripe_subscription_id = ?')
      .get(subscriptionId) as { user_id: string } | undefined;
    if (row) return row.user_id;
  }
  if (customerId) {
    const row = db
      .prepare('SELECT user_id FROM subscriptions WHERE stripe_customer_id = ?')
      .get(customerId) as { user_id: string } | undefined;
    if (row) return row.user_id;
  }
  return null;
}

export async function findUserIdForPolarWebhook(input: {
  userIdHint?: string | null;
  emailHint?: string | null;
  polarCustomerId?: string | null;
  polarSubscriptionId?: string | null;
}): Promise<string | null> {
  if (input.userIdHint) {
    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient();
      if (admin) {
        const { data } = await admin
          .from('profiles')
          .select('id')
          .eq('id', input.userIdHint)
          .maybeSingle();
        if (data?.id) return data.id;
      }
    } else {
      const db = getLocalDb();
      const row = db.prepare('SELECT id FROM profiles WHERE id = ?').get(input.userIdHint) as { id: string } | undefined;
      if (row) return row.id;
    }
  }

  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return null;
    if (input.polarSubscriptionId) {
      const { data } = await admin
        .from('subscriptions')
        .select('user_id')
        .eq('polar_subscription_id', input.polarSubscriptionId)
        .maybeSingle();
      if (data?.user_id) return data.user_id;
    }
    if (input.polarCustomerId) {
      const { data } = await admin
        .from('subscriptions')
        .select('user_id')
        .eq('polar_customer_id', input.polarCustomerId)
        .maybeSingle();
      if (data?.user_id) return data.user_id;
    }
    if (input.emailHint) {
      const { data } = await admin
        .from('profiles')
        .select('id')
        .ilike('email', input.emailHint.trim())
        .maybeSingle();
      if (data?.id) return data.id;
    }
    return null;
  }

  const db = getLocalDb();
  if (input.polarSubscriptionId) {
    const row = db
      .prepare('SELECT user_id FROM subscriptions WHERE polar_subscription_id = ?')
      .get(input.polarSubscriptionId) as { user_id: string } | undefined;
    if (row) return row.user_id;
  }
  if (input.polarCustomerId) {
    const row = db
      .prepare('SELECT user_id FROM subscriptions WHERE polar_customer_id = ?')
      .get(input.polarCustomerId) as { user_id: string } | undefined;
    if (row) return row.user_id;
  }
  if (input.emailHint) {
    const row = db
      .prepare('SELECT id FROM profiles WHERE lower(email) = lower(?)')
      .get(input.emailHint.trim()) as { id: string } | undefined;
    if (row) return row.id;
  }
  return null;
}

export async function claimWebhookEventIdempotency(input: {
  provider: 'polar' | 'stripe';
  webhookId: string;
  eventType: string;
  summary?: Record<string, unknown>;
}): Promise<'claimed' | 'duplicate'> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error('SUPABASE_SERVICE_ROLE_KEY required for webhook idempotency.');

    const { error } = await admin.from('webhook_events').insert({
      provider: input.provider,
      webhook_id: input.webhookId,
      event_type: input.eventType,
      status: 'processing',
      payload_summary: input.summary || {},
      processed_at: now,
    });

    if (!error) return 'claimed';

    // 23505 = unique_violation -> check if previous attempt failed (allow retry) vs processed/processing
    if (error.code === '23505') {
      const { data: existing } = await admin
        .from('webhook_events')
        .select('status')
        .eq('provider', input.provider)
        .eq('webhook_id', input.webhookId)
        .maybeSingle();

      if (existing?.status === 'failed') {
        await admin
          .from('webhook_events')
          .update({ status: 'processing', processed_at: now })
          .eq('provider', input.provider)
          .eq('webhook_id', input.webhookId);
        return 'claimed';
      }
      return 'duplicate';
    }
    throw error;
  }

  const db = getLocalDb();
  const existing = db
    .prepare('SELECT status FROM webhook_events WHERE provider = ? AND webhook_id = ?')
    .get(input.provider, input.webhookId) as { status: string } | undefined;

  if (existing) {
    if (existing.status === 'failed') {
      db.prepare(
        'UPDATE webhook_events SET status = ?, processed_at = ? WHERE provider = ? AND webhook_id = ?'
      ).run('processing', now, input.provider, input.webhookId);
      return 'claimed';
    }
    return 'duplicate';
  }

  db.prepare(
    `INSERT INTO webhook_events (id, provider, webhook_id, event_type, status, payload_summary, processed_at)
     VALUES (?, ?, ?, ?, 'processing', ?, ?)`
  ).run(
    crypto.randomUUID(),
    input.provider,
    input.webhookId,
    input.eventType,
    JSON.stringify(input.summary || {}),
    now
  );
  return 'claimed';
}

export async function completeWebhookEventIdempotency(
  provider: 'polar' | 'stripe',
  webhookId: string,
  status: 'processed' | 'failed'
): Promise<void> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) return;
    await admin
      .from('webhook_events')
      .update({ status, processed_at: now })
      .eq('provider', provider)
      .eq('webhook_id', webhookId);
    return;
  }

  const db = getLocalDb();
  db.prepare(
    'UPDATE webhook_events SET status = ?, processed_at = ? WHERE provider = ? AND webhook_id = ?'
  ).run(status, now, provider, webhookId);
}

export async function exportUserWorkspaceData(userId: string) {
  const [
    profile,
    startup,
    subscription,
    tasks,
    submissions,
    experiments,
    leads,
    content,
    competitors,
    analytics,
    retention,
  ] = await Promise.all([
    getUserProfile(userId),
    getStartupByUserId(userId),
    getUserSubscription(userId),
    listUserTasks(userId),
    listUserLaunchSubmissions(userId),
    listExperiments(userId),
    listCrmLeads(userId),
    listContentItems(userId),
    listCompetitors(userId),
    listAnalyticsSnapshots(userId),
    listRetentionActions(userId),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    profile,
    startup,
    subscription,
    tasks,
    launchSubmissions: submissions,
    marketingExperiments: experiments,
    crmLeads: leads,
    contentCalendar: content,
    competitors,
    analyticsSnapshots: analytics,
    retentionActions: retention,
  };
}

export async function deleteUserAccount(userId: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    if (!admin) throw new Error('SUPABASE_SERVICE_ROLE_KEY required to delete account.');
    await admin.auth.admin.deleteUser(userId);
    return;
  }
  const db = getLocalDb();
  db.prepare('DELETE FROM profiles WHERE id = ?').run(userId);
}
