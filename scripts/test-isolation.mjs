/**
 * End-to-end RLS / isolation check (Milestone 1 acceptance test).
 *
 * Usage: npm run verify:isolation
 *
 * Requires:
 *  - .env.local with NEXT_PUBLIC_SUPABASE_URL + publishable key
 *  - Supabase "Confirm email" turned OFF (dev only), so sign-up returns a session
 *
 * Creates two demo merchants (idempotent):
 *   demo.a@mourys-demo.dz / demo.b@mourys-demo.dz
 * They are real rows in your project; delete them from Authentication → Users
 * when you no longer need them.
 */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
const key = (
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)?.trim();

if (!url || !key) {
  console.error("Missing Supabase env vars in .env.local");
  process.exit(1);
}

const DEMO_PASSWORD = process.env.DEMO_MERCHANT_PASSWORD ?? "MourysDemo2026!";
const stamp = Date.now();

let failed = 0;
let passed = 0;

function ok(message) {
  passed += 1;
  console.log(`  ✔ ${message}`);
}

function ko(message) {
  failed += 1;
  console.log(`  ✖ ${message}`);
}

function check(condition, message) {
  if (condition) ok(message);
  else ko(message);
}

async function request(path, { token, method = "GET", body } = {}) {
  const headers = { apikey: key };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const response = await fetch(`${url}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  return { status: response.status, data };
}

async function signIn(email) {
  return request("/auth/v1/token?grant_type=password", {
    method: "POST",
    body: { email, password: DEMO_PASSWORD },
  });
}

async function signUp(email, meta) {
  return request("/auth/v1/signup", {
    method: "POST",
    body: { email, password: DEMO_PASSWORD, data: meta },
  });
}

async function merchantSession(email, meta) {
  const login = await signIn(email);
  if (login.status === 200 && login.data?.access_token) {
    return login.data;
  }

  const signup = await signUp(email, meta);
  if (signup.status === 200 && signup.data?.access_token) {
    return signup.data;
  }

  const reason = signup.data?.msg ?? signup.data?.message ?? login.data?.msg ?? login.data?.message;
  console.error(
    `\nCannot get a session for ${email}: ${reason ?? "unknown error"}\n` +
      "Make sure Authentication → Providers → Email → 'Confirm email' is OFF (dev only).",
  );
  process.exit(1);
}

console.log("Mourys Marketing — merchant isolation test\n");

// ---------------------------------------------------------------- accounts ---
const merchantA = await merchantSession("demo.a@mourys-demo.dz", {
  full_name: "Demo Merchant A",
  phone: "0551000001",
  store_name: `Store A ${stamp}`,
  wilaya: "الجزائر",
  wilaya_code: 16,
});

const merchantB = await merchantSession("demo.b@mourys-demo.dz", {
  full_name: "Demo Merchant B",
  phone: "0551000002",
  store_name: `Store B ${stamp}`,
  wilaya: "وهران",
  wilaya_code: 31,
});

const tokenA = merchantA.access_token;
const tokenB = merchantB.access_token;

console.log("1. Sign-up trigger");
check(Boolean(tokenA) && Boolean(merchantA.user?.id), "merchant A has a session");
check(Boolean(tokenB) && Boolean(merchantB.user?.id), "merchant B has a session");

const merchantRowA = await request("/rest/v1/merchants?select=id,profile_id,status&limit=1", {
  token: tokenA,
});
check(
  merchantRowA.status === 200 && merchantRowA.data?.length === 1,
  "merchant A has exactly one merchant row (created by trigger)",
);
check(
  merchantRowA.data?.[0]?.status === "pending",
  "new merchant starts as pending",
);

const merchantIdA = merchantRowA.data?.[0]?.id;

const profileA = await request("/rest/v1/profiles?select=id,role&limit=5", { token: tokenA });
check(
  profileA.status === 200 &&
    profileA.data?.length === 1 &&
    profileA.data[0].role === "merchant",
  "merchant A reads only their own profile and role is merchant",
);

// ---------------------------------------------------------------- products ---
console.log("\n2. Product ownership");
const created = await request("/rest/v1/products", {
  token: tokenA,
  method: "POST",
  body: {
    merchant_id: merchantIdA,
    name: `Isolation product ${stamp}`,
    description: "created by the isolation test",
    price: 1500,
    stock: 5,
    status: "draft",
  },
});

// Since migration 0003 only ACTIVE merchants can write products. Fresh demo
// merchants are pending, so the full ownership checks below need both demo
// merchants activated by an admin first (run with DEMO_MERCHANTS_ACTIVE=1).
const merchantsActive = process.env.DEMO_MERCHANTS_ACTIVE === "1";

if (merchantsActive) {
  check(created.status === 201, "merchant A can create a draft product");
} else {
  check(
    created.status === 401 || created.status === 403,
    "a pending merchant cannot create products until an admin activates them",
  );
  console.log(
    "  (ownership checks skipped: activate demo.a / demo.b as admin, then run with DEMO_MERCHANTS_ACTIVE=1)",
  );
}

if (merchantsActive) {
  const productsA = await request("/rest/v1/products?select=id,name,merchant_id", { token: tokenA });
  const productA = (productsA.data ?? []).find((row) => row.name === `Isolation product ${stamp}`);
  check(Boolean(productA), "merchant A sees their product");

  const productsB = await request("/rest/v1/products?select=id,name,merchant_id", { token: tokenB });
  check(
    productsB.status === 200 && Array.isArray(productsB.data) && productsB.data.length === 0,
    "merchant B does not see merchant A's product",
  );

  if (productA) {
    const hijack = await request(`/rest/v1/products?id=eq.${productA.id}`, {
      token: tokenB,
      method: "PATCH",
      body: { name: "hijacked" },
    });

    const afterHijack = await request(`/rest/v1/products?select=name&id=eq.${productA.id}`, {
      token: tokenA,
    });
    check(
      afterHijack.data?.[0]?.name === `Isolation product ${stamp}`,
      `merchant B cannot rename merchant A's product (update HTTP ${hijack.status})`,
    );

    const selfApprove = await request(`/rest/v1/products?id=eq.${productA.id}`, {
      token: tokenA,
      method: "PATCH",
      body: { status: "approved" },
    });
    check(
      selfApprove.status === 401 || selfApprove.status === 403,
      "merchant A cannot approve their own product (column grants)",
    );
  }
}

// ---------------------------------------------------------------- accounts ---
console.log("\n3. Account fields");
const selfActivate = await request(`/rest/v1/merchants?id=eq.${merchantIdA}`, {
  token: tokenA,
  method: "PATCH",
  body: { status: "active" },
});
check(
  selfActivate.status === 401 || selfActivate.status === 403,
  "merchant A cannot activate their own account",
);

const callAdminRpc = await request("/rest/v1/rpc/set_merchant_status", {
  token: tokenA,
  method: "POST",
  body: { p_merchant_id: merchantIdA, p_status: "active" },
});
check(
  callAdminRpc.status === 401 || callAdminRpc.status === 403,
  "merchant A cannot call the admin RPC",
);

// ------------------------------------------------------------------- anon ----
console.log("\n4. Anonymous visitor");
const anonProducts = await request("/rest/v1/products?select=id,status");
check(
  anonProducts.status === 200 &&
    Array.isArray(anonProducts.data) &&
    anonProducts.data.every((row) => row.status === "approved"),
  "anon sees only approved products",
);

const anonProfiles = await request("/rest/v1/profiles?select=id");
check(
  anonProfiles.status === 401 || anonProfiles.status === 403,
  "anon cannot read profiles",
);

const anonOrders = await request("/rest/v1/orders?select=id");
check(
  anonOrders.status === 401 || anonOrders.status === 403,
  "anon cannot read orders",
);

const anonDelivered = await request("/rest/v1/orders", {
  method: "POST",
  body: {
    order_ref: `TEST-${stamp}`,
    product_id: productA?.id,
    merchant_id: merchantIdA,
    customer_name: "Bad Customer",
    customer_phone: "0550000000",
    wilaya: "الجزائر",
    commune: "باب الوادي",
    quantity: 1,
    product_total: 1500,
    delivery_fee: 500,
    total: 2000,
    delivery_type: "Domicile",
    delivery_status: "Livrée",
  },
});
check(
  anonDelivered.status >= 400 && anonDelivered.status < 500,
  `anon cannot create an order already marked Livrée (rejected with HTTP ${anonDelivered.status})`,
);

// ---------------------------------------------------------------- cleanup ----
if (productA) {
  const deleted = await request(`/rest/v1/products?id=eq.${productA.id}`, {
    token: tokenA,
    method: "DELETE",
  });
  check(
    deleted.status === 200 || deleted.status === 204,
    "merchant A can delete their own draft product (cleanup)",
  );
}

// ------------------------------------------------------------------ result ---
console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.error("Isolation test FAILED.");
  process.exit(1);
}
console.log("Isolation test PASSED — merchants cannot see each other's data.");
console.log(`\nDemo logins (password: ${DEMO_PASSWORD})`);
console.log("  demo.a@mourys-demo.dz");
console.log("  demo.b@mourys-demo.dz");
