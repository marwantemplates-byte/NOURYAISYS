/**
 * Connectivity check for the Supabase project.
 *
 * Usage: npm run check:db
 *
 * Reads .env.local (see --env-file-if-exists in package.json), then:
 *  1. verifies the API key works against the project,
 *  2. verifies every table from 0001_init.sql exists,
 *  3. verifies the default commission setting exists.
 *
 * It never prints key values.
 */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
const key = (
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)?.trim();

if (!url || !key) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local",
  );
  process.exit(1);
}

if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)) {
  console.error(
    `NEXT_PUBLIC_SUPABASE_URL does not look like a Supabase project URL: ${url}`,
  );
  console.error("Expected something like https://abcdefghijklmnop.supabase.co");
  process.exit(1);
}

const headers = { apikey: key, Authorization: `Bearer ${key}` };
let failed = false;

function fail(message) {
  failed = true;
  console.log(`  ✖ ${message}`);
}

function pass(message) {
  console.log(`  ✔ ${message}`);
}

async function get(path) {
  const response = await fetch(`${url}${path}`, { headers });
  let body = null;
  try {
    body = await response.json();
  } catch {
    // no JSON body
  }
  return { status: response.status, body };
}

console.log(`Project: ${new URL(url).host}\n`);

console.log("1. Auth service");
try {
  const health = await fetch(`${url}/auth/v1/health`, { headers });
  if (health.ok) {
    pass(`auth health: ${health.status}`);
  } else {
    fail(`auth health returned ${health.status} (check the project URL and key)`);
  }
} catch (error) {
  fail(`cannot reach the project: ${error.message}`);
}

console.log("\n2. API key");
{
  // `/rest/v1/` itself now requires a secret key, so use a real table query.
  const { status, body } = await get("/rest/v1/settings?select=key&limit=1");
  if (status === 401) {
    fail(
      "API key rejected (401). Make sure it belongs to this project and is a publishable/anon key.",
    );
  } else if (status === 200) {
    pass("key accepted");
  } else {
    fail(`key check returned ${status}`);
  }
  if (status === 401 && body?.message) {
    console.log(`    ${body.message}`);
  }
}

console.log("\n3. Tables (migration 0001_init.sql)");
const tables = [
  "profiles",
  "merchants",
  "products",
  "landing_pages",
  "orders",
  "commissions",
  "ad_spend",
  "settings",
];

for (const table of tables) {
  const { status, body } = await get(`/rest/v1/${table}?select=*&limit=1`);
  const missing = body?.code === "PGRST205";

  if (missing) {
    fail(`${table}: table is missing — run supabase/migrations/0001_init.sql`);
  } else if (status === 200 || status === 401 || status === 403) {
    pass(`${table}: exists (HTTP ${status}${status === 200 ? "" : ", RLS/grants active"})`);
  } else {
    fail(`${table}: unexpected response ${status}${body?.message ? ` — ${body.message}` : ""}`);
  }
}

console.log("\n4. Default commission setting");
{
  const { status, body } = await get(
    "/rest/v1/settings?select=key,value&key=eq.default_commission_rate",
  );
  if (status === 200 && Array.isArray(body) && body.length === 1) {
    pass(`default_commission_rate = ${body[0].value}`);
  } else if (status === 200 && Array.isArray(body) && body.length === 0) {
    fail("settings row default_commission_rate is missing (see seed step in 0001_init.sql)");
  } else {
    fail(`settings: unexpected response ${status}`);
  }
}

console.log("\n5. Function security");
{
  const response = await fetch(`${url}/rest/v1/rpc/is_admin`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: "{}",
  });

  if (response.status === 401 || response.status === 403) {
    pass("anon cannot execute is_admin()");
  } else if (response.status === 404) {
    fail("is_admin() is missing — run supabase/migrations/0001_init.sql");
  } else if (response.status === 200) {
    fail(
      "anon can execute is_admin() — run supabase/migrations/0002_harden_function_grants.sql",
    );
  } else {
    fail(`is_admin() returned ${response.status}`);
  }
}

console.log("");
if (failed) {
  console.error("Some checks failed.");
  process.exit(1);
}
console.log("All checks passed.");
