import type { Metadata } from "next";
import Link from "next/link";

import { MerchantStatusBadge } from "@/components/merchant-status-badge";
import { errorBannerClass, successBannerClass } from "@/components/ui/styles";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getLocaleAndDictionary } from "@/lib/i18n/get-locale";
import type { Merchant, MerchantStatus } from "@/lib/types";
import { updateMerchantStatus } from "./actions";

export const metadata: Metadata = { title: "Merchants" };

type MerchantRow = Merchant & { created_at: string };

const filters: { key: "all" | MerchantStatus; value?: MerchantStatus }[] = [
  { key: "all" },
  { key: "pending", value: "pending" },
  { key: "active", value: "active" },
  { key: "suspended", value: "suspended" },
];

export default async function AdminMerchantsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; updated?: string; error?: string }>;
}) {
  const { locale, dict } = await getLocaleAndDictionary();
  const { supabase } = await requireAdmin();
  const params = await searchParams;

  const activeFilter: "all" | MerchantStatus =
    params.status === "pending" ||
    params.status === "active" ||
    params.status === "suspended"
      ? params.status
      : "all";

  let query = supabase
    .from("merchants")
    .select("id, profile_id, store_name, phone, wilaya, status, commission_rate, created_at")
    .order("created_at", { ascending: false });

  if (activeFilter !== "all") {
    query = query.eq("status", activeFilter);
  }

  const { data, error } = await query;
  const merchants = (data as MerchantRow[] | null) ?? [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-950">{dict.admin.merchants.title}</h1>
      <p className="mt-1 text-sm text-brand-900/70">
        {dict.admin.merchants.subtitle}
      </p>

      {params.updated ? (
        <p className={`mt-4 ${successBannerClass}`} role="status">
          {dict.admin.merchants.updated}
        </p>
      ) : null}

      {params.error || error ? (
        <p className={`mt-4 ${errorBannerClass}`} role="alert">
          {dict.auth.errors.generic}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-2">
        {filters.map((filter) => {
          const isActive = activeFilter === filter.key;
          const href = filter.value
            ? `/admin/merchants?status=${filter.value}`
            : "/admin/merchants";
          const label =
            filter.key === "all"
              ? dict.admin.merchants.filterAll
              : dict.status.merchant[filter.key];

          return (
            <Link
              key={filter.key}
              href={href}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                isActive
                  ? "border-brand-700 bg-brand-700 text-white"
                  : "border-brand-200 bg-white text-brand-900/80 hover:border-brand-400"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </div>

      <div className="mt-5 overflow-x-auto rounded-2xl border border-brand-200/70 bg-white shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-brand-50/70 text-start text-xs uppercase tracking-wide text-brand-900/60">
            <tr>
              <th className="px-4 py-3 text-start font-medium">
                {dict.admin.merchants.tableStore}
              </th>
              <th className="px-4 py-3 text-start font-medium">
                {dict.admin.merchants.tablePhone}
              </th>
              <th className="px-4 py-3 text-start font-medium">
                {dict.admin.merchants.tableWilaya}
              </th>
              <th className="px-4 py-3 text-start font-medium">
                {dict.admin.merchants.tableStatus}
              </th>
              <th className="px-4 py-3 text-start font-medium">
                {dict.admin.merchants.tableCreatedAt}
              </th>
              <th className="px-4 py-3 text-start font-medium">
                {dict.admin.merchants.tableActions}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-200/60">
            {merchants.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-brand-900/60">
                  {dict.admin.merchants.empty}
                </td>
              </tr>
            ) : (
              merchants.map((merchant) => (
                <tr key={merchant.id} className="align-middle">
                  <td className="px-4 py-3 font-medium text-brand-950">
                    {merchant.store_name || "—"}
                  </td>
                  <td className="px-4 py-3 text-brand-900/80" dir="ltr">
                    {merchant.phone || "—"}
                  </td>
                  <td className="px-4 py-3 text-brand-900/80">
                    {merchant.wilaya || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <MerchantStatusBadge
                      status={merchant.status}
                      label={dict.status.merchant[merchant.status]}
                    />
                  </td>
                  <td className="px-4 py-3 text-brand-900/70">
                    {formatDate(merchant.created_at, locale)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {merchant.status !== "active" ? (
                        <form action={updateMerchantStatus}>
                          <input type="hidden" name="merchant_id" value={merchant.id} />
                          <input type="hidden" name="status" value="active" />
                          <input type="hidden" name="filter" value={activeFilter} />
                          <button
                            type="submit"
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                          >
                            {merchant.status === "suspended"
                              ? dict.admin.merchants.activate
                              : dict.admin.merchants.approve}
                          </button>
                        </form>
                      ) : null}

                      {merchant.status !== "suspended" ? (
                        <form action={updateMerchantStatus}>
                          <input type="hidden" name="merchant_id" value={merchant.id} />
                          <input type="hidden" name="status" value="suspended" />
                          <input type="hidden" name="filter" value={activeFilter} />
                          <button
                            type="submit"
                            className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                          >
                            {dict.admin.merchants.suspend}
                          </button>
                        </form>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
