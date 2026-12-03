const BASE = 'http://localhost:3000';

async function waitForReady(timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE}/login`);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('Server did not respond on http://localhost:3000');
}

async function seedViaApi({ email, password, fullName, plan, startupName }) {
  // 1. Try signup; if already exists, login
  let cookie = null;
  const signupRes = await fetch(`${BASE}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, fullName }),
  });

  if (signupRes.status === 200) {
    cookie = signupRes.headers.get('set-cookie')?.split(';')[0] || null;
  } else if (signupRes.status === 409) {
    const loginRes = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!loginRes.ok) {
      throw new Error(`Login failed for existing ${email}: ${loginRes.status}`);
    }
    cookie = loginRes.headers.get('set-cookie')?.split(';')[0] || null;
  } else {
    throw new Error(`Signup failed for ${email}: ${signupRes.status}`);
  }

  // 2. Onboarding
  const onbRes = await fetch(`${BASE}/api/onboarding`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({
      name: startupName,
      websiteUrl: 'https://example.com',
      description: `${startupName} — B2B SaaS growth workspace.`,
      category: 'AI SaaS',
      stage: 'Preparing to launch',
      goals: ['Get first 10 customers', 'Get first 100 customers'],
      marketingExperience: 'Intermediate',
    }),
  });
  if (!onbRes.ok) {
    throw new Error(`Onboarding failed for ${email}: ${onbRes.status}`);
  }

  // 3. Activate plan via Dev Sandbox Billing
  const billRes = await fetch(`${BASE}/api/billing/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ plan, interval: 'month', devSandboxConfirm: true }),
  });
  if (!billRes.ok) {
    throw new Error(`Plan activation failed for ${email}: ${billRes.status}`);
  }

  // 4. Verify /api/auth/me
  const meRes = await fetch(`${BASE}/api/auth/me`, {
    headers: { Cookie: cookie },
  });
  const me = await meRes.json();
  console.log(`Ready -> ${me.profile?.email} | role=${me.profile?.role} | plan=${me.effectivePlan}`);
}

await waitForReady();

await seedViaApi({
  email: 'admin@founderflow.local',
  password: 'Password123!',
  fullName: 'Alex Admin',
  plan: 'pro',
  startupName: 'MetricPulse AI',
});

await seedViaApi({
  email: 'founder@founderflow.local',
  password: 'Password123!',
  fullName: 'Sam Founder',
  plan: 'starter',
  startupName: 'LaunchKit SaaS',
});
