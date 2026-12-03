import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = 3199;
const BASE = `http://127.0.0.1:${PORT}`;
const TMP_DB = path.join(os.tmpdir(), `founderflow-smoke-${Date.now()}.sqlite`);

async function waitForServer(timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE}/`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error('Server did not become ready within timeout.');
}

async function checkPublicPage(routePath, expectedText) {
  const res = await fetch(`${BASE}${routePath}`);
  assert.equal(res.status, 200, `Expected 200 on ${routePath}, got ${res.status}`);
  const html = await res.text();
  if (expectedText) {
    assert.ok(html.includes(expectedText), `Expected "${expectedText}" on ${routePath}`);
  }
}

async function runChecks() {
  const srv = spawn('node', ['node_modules/next/dist/bin/next', 'start', '-p', String(PORT)], {
    env: { ...process.env, FOUNDERFLOW_SQLITE_PATH: TMP_DB },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  try {
    await waitForServer();
  // 1. Public pages & SEO
  await checkPublicPage('/', 'Your SaaS is built.');
  await checkPublicPage('/blog', 'FounderFlow Growth Journal');
  await checkPublicPage('/contact', 'Contact FounderFlow');
  await checkPublicPage('/privacy', 'Privacy Policy');
  await checkPublicPage('/terms', 'Terms of Service');
  await checkPublicPage('/refund-policy', 'Refund Policy');
  await checkPublicPage('/login', 'Welcome back');
  await checkPublicPage('/signup', 'Start growing your SaaS');
  await checkPublicPage('/sitemap.xml', '/refund-policy');
  await checkPublicPage('/robots.txt', 'Disallow: /admin/');

  // 2. Unauthenticated protection
  const unauthOverview = await fetch(`${BASE}/api/dashboard/overview`);
  assert.equal(unauthOverview.status, 401);
  const unauthAdmin = await fetch(`${BASE}/api/admin/overview`);
  assert.equal(unauthAdmin.status, 401);

  // 3. Signup user 1 (becomes admin in empty test DB) & cookie capture
  const u1Signup = await fetch(`${BASE}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'smoke-admin@founderflow.test',
      password: 'Password123!',
      fullName: 'Smoke Admin',
    }),
  });
  assert.equal(u1Signup.status, 200);
  const adminCookie = u1Signup.headers.get('set-cookie')?.split(';')[0];
  assert.ok(adminCookie, 'Expected session cookie on signup');

  // 4. Signup user 2 (founder role)
  const u2Signup = await fetch(`${BASE}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'smoke-founder@founderflow.test',
      password: 'Password123!',
      fullName: 'Smoke Founder',
    }),
  });
  assert.equal(u2Signup.status, 200);
  const founderCookie = u2Signup.headers.get('set-cookie')?.split(';')[0];
  assert.ok(founderCookie, 'Expected session cookie for founder');

  // 5. RBAC check: founder gets 403 on admin overview, admin gets 200
  const founderAdminRes = await fetch(`${BASE}/api/admin/overview`, {
    headers: { Cookie: founderCookie },
  });
  assert.equal(founderAdminRes.status, 403);

  const adminRes = await fetch(`${BASE}/api/admin/overview`, {
    headers: { Cookie: adminCookie },
  });
  assert.equal(adminRes.status, 200);

  // 6. Onboarding for founder
  const onbRes = await fetch(`${BASE}/api/onboarding`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: founderCookie },
    body: JSON.stringify({
      name: 'SmokeSaaS',
      websiteUrl: 'https://smokesaas.io',
      description: 'Automated SaaS verification tool.',
      category: 'Developer tools',
      stage: 'Product development completed',
      goals: ['Get first 10 customers'],
      marketingExperience: 'Beginner',
    }),
  });
  assert.equal(onbRes.status, 200);
  const onbJson = await onbRes.json();
  assert.equal(onbJson.seededTasksCount, 42);

  // 7. Create & complete Phase 1 task + check dashboard calculations
  const createTaskRes = await fetch(`${BASE}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: founderCookie },
    body: JSON.stringify({
      phaseNumber: 1,
      title: 'Smoke Custom Task',
      priority: 'high',
    }),
  });
  assert.equal(createTaskRes.status, 201);
  const { task } = await createTaskRes.json();

  const completeRes = await fetch(`${BASE}/api/tasks/${task.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: founderCookie },
    body: JSON.stringify({ status: 'completed' }),
  });
  assert.equal(completeRes.status, 200);

  const overviewRes = await fetch(`${BASE}/api/dashboard/overview`, {
    headers: { Cookie: founderCookie },
  });
  assert.equal(overviewRes.status, 200);
  const overviewJson = await overviewRes.json();
  assert.equal(overviewJson.stats.totalTasks, 43);
  assert.equal(overviewJson.stats.completedTasks, 1);

  // 8. Entitlement check: creating competitor on free plan returns 403
  const blockedComp = await fetch(`${BASE}/api/competitors`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: founderCookie },
    body: JSON.stringify({ name: 'RivalCo' }),
  });
  assert.equal(blockedComp.status, 403);

  // 8b. Login check + verify unconfigured production checkout returns 503 (never fakes Stripe in prod)
  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'smoke-founder@founderflow.test',
      password: 'Password123!',
    }),
  });
  assert.equal(loginRes.status, 200);
  const loginCookie = loginRes.headers.get('set-cookie')?.split(';')[0] || founderCookie;

  const checkoutUnconfigured = await fetch(`${BASE}/api/billing/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: loginCookie },
    body: JSON.stringify({ plan: 'pro', interval: 'month', devSandboxConfirm: true }),
  });
  assert.equal(checkoutUnconfigured.status, 503);

  const dirRes = await fetch(`${BASE}/api/directory`, {
    headers: { Cookie: loginCookie },
  });
  assert.equal(dirRes.status, 200);
  const dirJson = await dirRes.json();
  assert.ok(dirJson.platforms.length >= 15);

  // 9. Data isolation check: admin user cannot update founder's task
  const crossUserPatch = await fetch(`${BASE}/api/tasks/${task.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
    body: JSON.stringify({ status: 'not_started' }),
  });
  assert.equal(crossUserPatch.status, 404);

  console.log('ALL E2E HTTP SMOKE CHECKS PASSED');
  } finally {
    srv.kill();
    try {
      if (fs.existsSync(TMP_DB)) fs.unlinkSync(TMP_DB);
    } catch {
      // ignore
    }
  }
}

runChecks().catch((err) => {
  console.error(err);
  process.exit(1);
});
