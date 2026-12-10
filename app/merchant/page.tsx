import type { Metadata } from "next";

import { MerchantStatusBadge } from "@/components/merchant-status-badge";
import { requireMerchant } from "@/lib/auth";
import { getEffectiveCommissionRate } from "@/lib/commissions";
import { getLocaleAndDictionary } from "@/lib/i18n/get-locale";
import { getDefaultCommissionRate } from "@/lib/settings";

export const metadata: Metadata = { title: "Merchant dashboard" };

export default async function MerchantOverviewPage() {
  const { dict } = await getLocaleAndDictionary();
  const { merchant, supabase } = await requireMerchant();

  if (!merchant) {
    return (
      <p className="rounded-2xl border border-brand-200/70 bg-white p-6 text-brand-900/70">
        {dict.auth.errors.profileMissing}
      </p>
    );
  }

  const defaultRate = await getDefaultCommissionRate(supabase);
  const effectiveRate = getEffectiveCommissionRate(merchant.commission_rate, defaultRate);

  const notice =
    merchant.status === "active"
      ? dict.merchant.store.activeNotice
      : merchant.status === "suspended"
        ? dict.merchant.store.suspendedNotice
        : dict.merchant.store.pendingNotice;

  const noticeClass =
    merchant.status === "active"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : merchant.status === "suspended"
        ? "border-rose-200 bg-rose-50 text-rose-800"
        : "border-amber-200 bg-amber-50 text-amber-900";

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-950">{dict.merchant.overview.title}</h1>
      <p className="mt-1 text-sm text-brand-900/70">
        {dict.merchant.overview.subtitle}
      </p>

      <p className={`mt-5 rounded-xl border px-4 py-3 text-sm ${noticeClass}`}>
        {notice}
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-brand-200/70 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-brand-950">
              {dict.merchant.store.title}
            </h2>
            <MerchantStatusBadge
              status={merchant.status}
              label={dict.status.merchant[merchant.status]}
            />
          </div>

          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-brand-900/60">
                {dict.merchant.store.name}
              </dt>
              <dd className="mt-1 font-medium text-brand-950">
                {merchant.store_name || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-brand-900/60">
                {dict.merchant.store.phone}
              </dt>
              <dd className="mt-1 font-medium text-brand-950" dir="ltr">
                {merchant.phone || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-brand-900/60">
                {dict.merchant.store.wilaya}
              </dt>
              <dd className="mt-1 font-medium text-brand-950">
                {merchant.wilaya || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-brand-900/60">
                {dict.merchant.store.commissionRate}
              </dt>
              <dd className="mt-1 font-medium text-brand-950">
                {effectiveRate}%
                {merchant.commission_rate === null ? (
                  <span className="ms-1 text-xs font-normal text-brand-900/50">
                    {dict.merchant.store.defaultRate}
                  </span>
                ) : null}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-brand-200/70 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-brand-950">
            {dict.merchant.nextSteps.title}
          </h2>
          <p className="mt-2 text-sm leading-7 text-brand-900/70">
            {dict.merchant.nextSteps.text}
          </p>
        </section>
      </div>
    </div>
  );
}
