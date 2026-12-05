import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  CURATED_RESOURCES,
  LAUNCH_PLATFORMS,
  MARKETING_GUIDES,
  MASTER_TASKS,
  ROADMAP_PHASES,
} from '@/lib/seed-data';

let dbInstance: DatabaseSync | null = null;
let initializedPath: string | null = null;

function getDbPath(): string {
  if (process.env.FOUNDERFLOW_SQLITE_PATH) {
    return process.env.FOUNDERFLOW_SQLITE_PATH;
  }
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), 'founderflow.sqlite');
  }
  return path.join(process.cwd(), 'data', 'founderflow.sqlite');
}

export function getLocalDb(): DatabaseSync {
  const targetPath = getDbPath();
  if (dbInstance && initializedPath === targetPath) {
    return dbInstance;
  }

  if (targetPath !== ':memory:') {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(targetPath);
  db.exec('PRAGMA foreign_keys = ON;');
  if (targetPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  initSchema(db);
  seedCatalogData(db);

  dbInstance = db;
  initializedPath = targetPath;
  return db;
}

export function resetLocalDbForTests() {
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // ignore
    }
  }
  dbInstance = null;
  initializedPath = null;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL DEFAULT '',
      email_verified INTEGER NOT NULL DEFAULT 0,
      verification_token TEXT,
      reset_token TEXT,
      reset_expires_at TEXT,
      full_name TEXT NOT NULL DEFAULT '',
      avatar_url TEXT,
      role TEXT NOT NULL DEFAULT 'founder',
      onboarding_completed INTEGER NOT NULL DEFAULT 0,
      notifications_enabled INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS startups (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      website_url TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'AI SaaS',
      stage TEXT NOT NULL DEFAULT 'Product development completed',
      goals TEXT NOT NULL DEFAULT '[]',
      marketing_experience TEXT NOT NULL DEFAULT 'Beginner',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
      plan TEXT NOT NULL DEFAULT 'free',
      billing_interval TEXT NOT NULL DEFAULT 'month',
      status TEXT NOT NULL DEFAULT 'inactive',
      stripe_customer_id TEXT,
      stripe_subscription_id TEXT UNIQUE,
      payment_provider TEXT NOT NULL DEFAULT 'polar',
      polar_customer_id TEXT,
      polar_subscription_id TEXT UNIQUE,
      polar_product_id TEXT,
      current_period_end TEXT,
      cancel_at_period_end INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS webhook_events (
      id TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      webhook_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'processing',
      payload_summary TEXT NOT NULL DEFAULT '{}',
      processed_at TEXT NOT NULL,
      UNIQUE(provider, webhook_id)
    );

    CREATE TABLE IF NOT EXISTS billing_events (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      stripe_event_id TEXT NOT NULL UNIQUE,
      event_type TEXT NOT NULL,
      plan TEXT,
      amount_cents INTEGER NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'usd',
      status TEXT NOT NULL DEFAULT 'succeeded',
      invoice_url TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS roadmap_phases (
      phase_number INTEGER PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      summary TEXT NOT NULL,
      expected_outcome TEXT NOT NULL,
      accent_color TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS master_tasks (
      id TEXT PRIMARY KEY,
      phase_number INTEGER NOT NULL REFERENCES roadmap_phases(phase_number) ON DELETE CASCADE,
      title TEXT NOT NULL,
      explanation TEXT NOT NULL,
      why_it_matters TEXT NOT NULL,
      steps TEXT NOT NULL DEFAULT '[]',
      recommended_tools TEXT NOT NULL DEFAULT '[]',
      external_resources TEXT NOT NULL DEFAULT '[]',
      priority TEXT NOT NULL DEFAULT 'medium',
      estimated_minutes INTEGER NOT NULL DEFAULT 45,
      dependencies TEXT NOT NULL DEFAULT '[]',
      completion_criteria TEXT NOT NULL,
      is_optional INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS user_tasks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      startup_id TEXT REFERENCES startups(id) ON DELETE CASCADE,
      master_task_id TEXT REFERENCES master_tasks(id) ON DELETE SET NULL,
      phase_number INTEGER NOT NULL,
      title TEXT NOT NULL,
      explanation TEXT NOT NULL DEFAULT '',
      why_it_matters TEXT NOT NULL DEFAULT '',
      steps TEXT NOT NULL DEFAULT '[]',
      recommended_tools TEXT NOT NULL DEFAULT '[]',
      external_resources TEXT NOT NULL DEFAULT '[]',
      priority TEXT NOT NULL DEFAULT 'medium',
      estimated_minutes INTEGER NOT NULL DEFAULT 45,
      status TEXT NOT NULL DEFAULT 'not_started',
      due_date TEXT,
      dependencies TEXT NOT NULL DEFAULT '[]',
      completion_criteria TEXT NOT NULL DEFAULT '',
      is_optional INTEGER NOT NULL DEFAULT 0,
      is_custom INTEGER NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT '',
      completed_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS launch_platforms (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      logo_key TEXT NOT NULL,
      description TEXT NOT NULL,
      website_url TEXT NOT NULL,
      submission_url TEXT NOT NULL,
      category TEXT NOT NULL,
      pricing_type TEXT NOT NULL DEFAULT 'free',
      pricing_detail TEXT NOT NULL DEFAULT '',
      submission_requirements TEXT NOT NULL DEFAULT '',
      difficulty TEXT NOT NULL DEFAULT 'medium',
      is_verified_policy INTEGER NOT NULL DEFAULT 0,
      verification_note TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS user_launch_submissions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      platform_id TEXT NOT NULL REFERENCES launch_platforms(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'not_submitted',
      is_favorite INTEGER NOT NULL DEFAULT 0,
      personal_notes TEXT NOT NULL DEFAULT '',
      submitted_at TEXT,
      history TEXT NOT NULL DEFAULT '[]',
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, platform_id)
    );

    CREATE TABLE IF NOT EXISTS marketing_guides (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      channel_name TEXT NOT NULL,
      category TEXT NOT NULL,
      overview TEXT NOT NULL,
      who_should_use TEXT NOT NULL,
      why_it_works TEXT NOT NULL,
      steps TEXT NOT NULL DEFAULT '[]',
      estimated_cost TEXT NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'beginner',
      examples TEXT NOT NULL DEFAULT '[]',
      templates TEXT NOT NULL DEFAULT '[]',
      recommended_tools TEXT NOT NULL DEFAULT '[]',
      useful_links TEXT NOT NULL DEFAULT '[]',
      common_mistakes TEXT NOT NULL DEFAULT '[]',
      performance_metrics TEXT NOT NULL DEFAULT '[]',
      tier_required TEXT NOT NULL DEFAULT 'starter'
    );

    CREATE TABLE IF NOT EXISTS marketing_experiments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      startup_id TEXT REFERENCES startups(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      channel TEXT NOT NULL,
      objective TEXT NOT NULL DEFAULT '',
      hypothesis TEXT NOT NULL DEFAULT '',
      budget_cents INTEGER NOT NULL DEFAULT 0,
      start_date TEXT,
      end_date TEXT,
      visitors INTEGER NOT NULL DEFAULT 0,
      signups INTEGER NOT NULL DEFAULT 0,
      activated_users INTEGER NOT NULL DEFAULT 0,
      paying_customers INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'planned',
      result_summary TEXT NOT NULL DEFAULT '',
      lessons_learned TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS crm_leads (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      startup_id TEXT REFERENCES startups(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      company TEXT NOT NULL DEFAULT '',
      website TEXT NOT NULL DEFAULT '',
      contact_source TEXT NOT NULL DEFAULT 'Cold Outreach',
      email TEXT NOT NULL DEFAULT '',
      social_profile TEXT NOT NULL DEFAULT '',
      contact_date TEXT,
      follow_up_date TEXT,
      status TEXT NOT NULL DEFAULT 'lead',
      demo_booked INTEGER NOT NULL DEFAULT 0,
      converted INTEGER NOT NULL DEFAULT 0,
      revenue_cents INTEGER NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS content_items (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      startup_id TEXT REFERENCES startups(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      platform TEXT NOT NULL,
      format TEXT NOT NULL DEFAULT 'Post',
      draft TEXT NOT NULL DEFAULT '',
      publish_date TEXT,
      status TEXT NOT NULL DEFAULT 'idea',
      campaign TEXT NOT NULL DEFAULT '',
      performance_notes TEXT NOT NULL DEFAULT '',
      impressions INTEGER NOT NULL DEFAULT 0,
      clicks INTEGER NOT NULL DEFAULT 0,
      conversions INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS competitors (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      startup_id TEXT REFERENCES startups(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      website TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '',
      pricing TEXT NOT NULL DEFAULT '',
      features TEXT NOT NULL DEFAULT '[]',
      positioning TEXT NOT NULL DEFAULT '',
      strengths TEXT NOT NULL DEFAULT '[]',
      weaknesses TEXT NOT NULL DEFAULT '[]',
      marketing_channels TEXT NOT NULL DEFAULT '[]',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS analytics_snapshots (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      startup_id TEXT REFERENCES startups(id) ON DELETE CASCADE,
      recorded_date TEXT NOT NULL,
      source_label TEXT NOT NULL DEFAULT 'Manual entry',
      total_customers INTEGER NOT NULL DEFAULT 0,
      active_users INTEGER NOT NULL DEFAULT 0,
      new_signups INTEGER NOT NULL DEFAULT 0,
      mrr_cents INTEGER NOT NULL DEFAULT 0,
      churn_rate REAL NOT NULL DEFAULT 0,
      cac_cents INTEGER NOT NULL DEFAULT 0,
      ltv_cents INTEGER NOT NULL DEFAULT 0,
      conversion_rate REAL NOT NULL DEFAULT 0,
      retention_rate REAL NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS retention_actions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      startup_id TEXT REFERENCES startups(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'onboarding',
      trigger_condition TEXT NOT NULL DEFAULT '',
      action_plan TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'planned',
      impact_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tool_integrations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      startup_id TEXT REFERENCES startups(id) ON DELETE CASCADE,
      provider TEXT NOT NULL,
      scope TEXT NOT NULL DEFAULT 'both',
      label TEXT NOT NULL DEFAULT '',
      credentials_json TEXT NOT NULL DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'connected',
      last_synced_at TEXT,
      last_sync_summary TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, provider)
    );

    CREATE TABLE IF NOT EXISTS resources (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      url TEXT NOT NULL DEFAULT '',
      resource_type TEXT NOT NULL DEFAULT 'Template',
      tier_required TEXT NOT NULL DEFAULT 'starter',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS launch_checklist_progress (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      item_id TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, item_id)
    );

    CREATE TABLE IF NOT EXISTS launch_kits (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
      startup_id TEXT REFERENCES startups(id) ON DELETE SET NULL,
      product_name TEXT NOT NULL DEFAULT '',
      website_url TEXT NOT NULL DEFAULT '',
      tagline TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'AI SaaS',
      pricing_model TEXT NOT NULL DEFAULT 'freemium',
      features TEXT NOT NULL DEFAULT '[]',
      logo_url TEXT NOT NULL DEFAULT '',
      image_urls TEXT NOT NULL DEFAULT '[]',
      video_url TEXT NOT NULL DEFAULT '',
      maker_name TEXT NOT NULL DEFAULT '',
      maker_email TEXT NOT NULL DEFAULT '',
      twitter_handle TEXT NOT NULL DEFAULT '',
      webhook_url TEXT NOT NULL DEFAULT '',
      last_blast_at TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS feedback_messages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // Safe column migration for pre-existing local SQLite databases
  const subCols = db.prepare('PRAGMA table_info(subscriptions)').all() as { name: string }[];
  const colNames = new Set(subCols.map((c) => c.name));
  if (!colNames.has('payment_provider')) {
    db.exec("ALTER TABLE subscriptions ADD COLUMN payment_provider TEXT NOT NULL DEFAULT 'polar'");
  }
  if (!colNames.has('polar_customer_id')) {
    db.exec('ALTER TABLE subscriptions ADD COLUMN polar_customer_id TEXT');
  }
  if (!colNames.has('polar_subscription_id')) {
    db.exec('ALTER TABLE subscriptions ADD COLUMN polar_subscription_id TEXT');
    db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_sub_polar_sub_id ON subscriptions(polar_subscription_id)');
  }
  if (!colNames.has('polar_product_id')) {
    db.exec('ALTER TABLE subscriptions ADD COLUMN polar_product_id TEXT');
  }
}

function seedCatalogData(db: DatabaseSync) {
  const phaseCount = db.prepare('SELECT COUNT(*) as c FROM roadmap_phases').get() as { c: number };
  if (phaseCount.c === 0) {
    const insertPhase = db.prepare(`
      INSERT INTO roadmap_phases (phase_number, slug, title, subtitle, summary, expected_outcome, accent_color)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of ROADMAP_PHASES) {
      insertPhase.run(p.phaseNumber, p.slug, p.title, p.subtitle, p.summary, p.expectedOutcome, p.accentColor);
    }
  }

  const taskCount = db.prepare('SELECT COUNT(*) as c FROM master_tasks').get() as { c: number };
  if (taskCount.c === 0) {
    const insertTask = db.prepare(`
      INSERT INTO master_tasks (id, phase_number, title, explanation, why_it_matters, steps, recommended_tools, external_resources, priority, estimated_minutes, dependencies, completion_criteria, is_optional, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const t of MASTER_TASKS) {
      insertTask.run(
        t.id,
        t.phaseNumber,
        t.title,
        t.explanation,
        t.whyItMatters,
        JSON.stringify(t.steps),
        JSON.stringify(t.recommendedTools),
        JSON.stringify(t.externalResources),
        t.priority,
        t.estimatedMinutes,
        JSON.stringify(t.dependencies),
        t.completionCriteria,
        t.isOptional ? 1 : 0,
        t.sortOrder
      );
    }
  }

  const platformCount = db.prepare('SELECT COUNT(*) as c FROM launch_platforms').get() as { c: number };
  if (platformCount.c === 0) {
    const insertPlatform = db.prepare(`
      INSERT INTO launch_platforms (id, slug, name, logo_key, description, website_url, submission_url, category, pricing_type, pricing_detail, submission_requirements, difficulty, is_verified_policy, verification_note, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const lp of LAUNCH_PLATFORMS) {
      insertPlatform.run(
        lp.id,
        lp.slug,
        lp.name,
        lp.logoKey,
        lp.description,
        lp.websiteUrl,
        lp.submissionUrl,
        lp.category,
        lp.pricingType,
        lp.pricingDetail,
        lp.submissionRequirements,
        lp.difficulty,
        lp.isVerifiedPolicy ? 1 : 0,
        lp.verificationNote,
        lp.sortOrder
      );
    }
  }

  const upsertGuide = db.prepare(`
    INSERT INTO marketing_guides (id, slug, channel_name, category, overview, who_should_use, why_it_works, steps, estimated_cost, difficulty, examples, templates, recommended_tools, useful_links, common_mistakes, performance_metrics, tier_required)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      channel_name = excluded.channel_name,
      category = excluded.category,
      overview = excluded.overview,
      who_should_use = excluded.who_should_use,
      why_it_works = excluded.why_it_works,
      steps = excluded.steps,
      estimated_cost = excluded.estimated_cost,
      difficulty = excluded.difficulty,
      examples = excluded.examples,
      templates = excluded.templates,
      recommended_tools = excluded.recommended_tools,
      useful_links = excluded.useful_links,
      common_mistakes = excluded.common_mistakes,
      performance_metrics = excluded.performance_metrics,
      tier_required = excluded.tier_required
  `);
  for (const g of MARKETING_GUIDES) {
    upsertGuide.run(
      g.id,
      g.slug,
      g.channelName,
      g.category,
      g.overview,
      g.whoShouldUse,
      g.whyItWorks,
      JSON.stringify(g.steps),
      g.estimatedCost,
      g.difficulty,
      JSON.stringify(g.examples),
      JSON.stringify(g.templates),
      JSON.stringify(g.recommendedTools),
      JSON.stringify(g.usefulLinks),
      JSON.stringify(g.commonMistakes),
      JSON.stringify(g.performanceMetrics),
      g.tierRequired
    );
  }

  const resourceCount = db.prepare('SELECT COUNT(*) as c FROM resources').get() as { c: number };
  if (resourceCount.c === 0) {
    const insertResource = db.prepare(`
      INSERT INTO resources (id, title, description, category, url, resource_type, tier_required, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const r of CURATED_RESOURCES) {
      insertResource.run(r.id, r.title, r.description, r.category, r.url, r.resourceType, r.tierRequired, r.createdAt);
    }
  }
}
