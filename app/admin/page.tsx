import type { Metadata } from "next";

import { formatMoney } from "@/lib/format";
import { getLocaleAndDictionary } from "@/lib/i18n/get-locale";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Overview" };

export default async function AdminOverviewPage() {
  const { locale, dict } = await getLocaleAndDictionary();
  const { supabase } = await requireAdmin();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [merchants, pendingMerchants, pendingProducts, todayOrders, dueCommissions] =
    await Promise.all([
      supabase.from("merchants").select("id", { count: "exact", head: true }),
      supabase
        .from("merchants")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending"),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending_review"),
      supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .gte("created_at", startOfToday.toISOString()),
      supabase.from("commissions").select("amount").eq("status", "due"),
    ]);

  const dueAmount = ((dueCommissions.data as { amount: number }[] | null) ?? []).reduce(
    (total, row) => total + (row.amount ?? 0),
    0,
  );

  const cards = [
    { label: dict.admin.stats.merchants, value: String(merchants.count ?? 0) },
    {
      label: dict.admin.stats.pendingMerchants,
      value: String(pendingMerchants.count ?? 0),
    },
    {
      label: dict.admin.stats.pendingProducts,
      value: String(pendingProducts.count ?? 0),
    },
    { label: dict.admin.stats.todayOrders, value: String(todayOrders.count ?? 0) },
    {
      label: dict.admin.stats.dueCommissions,
      value: `${formatMoney(dueAmount, locale)} DZD`,
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-950">{dict.admin.overview.title}</h1>
      <p className="mt-1 text-sm text-brand-900/70">{dict.admin.overview.subtitle}</p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-brand-200/70 bg-white p-4 shadow-sm"
          >
            <p className="text-xs font-medium text-brand-900/60">{card.label}</p>
            <p className="mt-2 text-2xl font-bold text-brand-900">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
