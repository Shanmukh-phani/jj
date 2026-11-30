/**
 * Production-readiness smoke checks against a running API.
 * Usage: node src/scripts/smoke.js [baseUrl]
 */
const base = (process.argv[2] || `http://127.0.0.1:${process.env.PORT || 5050}`).replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await response.text();
  let body;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { response, body };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function run() {
  const results = [];

  const health = await request('/api/health');
  assert(health.response.ok && health.body?.success, 'Health check failed');
  results.push('health ok');

  const content = await request('/api/public/content');
  assert(content.response.ok, 'Public content failed');
  assert(content.body?.data?.settings?.brandName, 'Settings missing');
  assert(Array.isArray(content.body?.data?.services), 'Services missing');
  assert(Array.isArray(content.body?.data?.testimonials), 'Testimonials missing');
  results.push('public content ok');

  const projects = await request('/api/public/projects?limit=20');
  assert(projects.response.ok, 'Public projects failed');
  const projectItems = projects.body?.data?.items || [];
  assert(projectItems.every((item) => item.isPublished !== false), 'Draft project leaked');
  results.push(`public projects ok (${projectItems.length})`);

  const unauthorized = await request('/api/admin/dashboard');
  assert(unauthorized.response.status === 401, 'Admin dashboard should require auth');
  results.push('admin unauthorized blocked');

  const badLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'nobody@example.com', password: 'wrong-password' }),
  });
  assert(badLogin.response.status === 401 || badLogin.response.status === 429, 'Bad login should fail');
  results.push('bad login rejected');

  console.log(`Smoke checks passed against ${base}`);
  for (const line of results) console.log(`- ${line}`);
}

run().catch((error) => {
  console.error('Smoke checks failed:', error.message);
  process.exit(1);
});
