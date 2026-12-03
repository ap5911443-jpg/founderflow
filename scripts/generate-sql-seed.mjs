import fs from 'node:fs';
import {
  ROADMAP_PHASES,
  MASTER_TASKS,
  LAUNCH_PLATFORMS,
  MARKETING_GUIDES,
  CURATED_RESOURCES,
} from '../src/lib/seed-data.ts';

const esc = (s) => `'${String(s ?? '').replace(/'/g, "''")}'`;
const jsonEsc = (o) => `${esc(JSON.stringify(o))}::jsonb`;

let sql = '-- FounderFlow Master Content Seed Data\n\n';

for (const p of ROADMAP_PHASES) {
  sql += `INSERT INTO public.roadmap_phases (phase_number, slug, title, subtitle, summary, expected_outcome, accent_color) VALUES (${[
    p.phaseNumber,
    esc(p.slug),
    esc(p.title),
    esc(p.subtitle),
    esc(p.summary),
    esc(p.expectedOutcome),
    esc(p.accentColor),
  ].join(', ')}) ON CONFLICT (phase_number) DO NOTHING;\n`;
}

sql += '\n';
for (const t of MASTER_TASKS) {
  sql += `INSERT INTO public.master_tasks (phase_number, title, explanation, why_it_matters, steps, recommended_tools, external_resources, priority, estimated_minutes, dependencies, completion_criteria, is_optional, sort_order) VALUES (${[
    t.phaseNumber,
    esc(t.title),
    esc(t.explanation),
    esc(t.whyItMatters),
    jsonEsc(t.steps),
    jsonEsc(t.recommendedTools),
    jsonEsc(t.externalResources),
    esc(t.priority),
    t.estimatedMinutes,
    jsonEsc(t.dependencies),
    esc(t.completionCriteria),
    t.isOptional ? 'true' : 'false',
    t.sortOrder,
  ].join(', ')});\n`;
}

sql += '\n';
for (const lp of LAUNCH_PLATFORMS) {
  sql += `INSERT INTO public.launch_platforms (slug, name, logo_key, description, website_url, submission_url, category, pricing_type, pricing_detail, submission_requirements, difficulty, is_verified_policy, verification_note, sort_order) VALUES (${[
    esc(lp.slug),
    esc(lp.name),
    esc(lp.logoKey),
    esc(lp.description),
    esc(lp.websiteUrl),
    esc(lp.submissionUrl),
    esc(lp.category),
    esc(lp.pricingType),
    esc(lp.pricingDetail),
    esc(lp.submissionRequirements),
    esc(lp.difficulty),
    lp.isVerifiedPolicy ? 'true' : 'false',
    esc(lp.verificationNote),
    lp.sortOrder,
  ].join(', ')}) ON CONFLICT (slug) DO NOTHING;\n`;
}

sql += '\n';
for (const g of MARKETING_GUIDES) {
  sql += `INSERT INTO public.marketing_guides (slug, channel_name, category, overview, who_should_use, why_it_works, steps, estimated_cost, difficulty, examples, templates, recommended_tools, useful_links, common_mistakes, performance_metrics, tier_required) VALUES (${[
    esc(g.slug),
    esc(g.channelName),
    esc(g.category),
    esc(g.overview),
    esc(g.whoShouldUse),
    esc(g.whyItWorks),
    jsonEsc(g.steps),
    esc(g.estimatedCost),
    esc(g.difficulty),
    jsonEsc(g.examples),
    jsonEsc(g.templates),
    jsonEsc(g.recommendedTools),
    jsonEsc(g.usefulLinks),
    jsonEsc(g.commonMistakes),
    jsonEsc(g.performanceMetrics),
    esc(g.tierRequired),
  ].join(', ')}) ON CONFLICT (slug) DO NOTHING;\n`;
}

sql += '\n';
for (const r of CURATED_RESOURCES) {
  sql += `INSERT INTO public.resources (title, description, category, url, resource_type, tier_required) VALUES (${[
    esc(r.title),
    esc(r.description),
    esc(r.category),
    esc(r.url),
    esc(r.resourceType),
    esc(r.tierRequired),
  ].join(', ')});\n`;
}

fs.writeFileSync('supabase/migrations/003_seed_master_content.sql', sql, 'utf8');
console.log('Generated 003_seed_master_content.sql:', sql.length, 'bytes');
