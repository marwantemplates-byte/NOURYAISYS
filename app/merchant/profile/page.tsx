import type { Metadata } from "next";

import { successBannerClass } from "@/components/ui/styles";
import { requireMerchant } from "@/lib/auth";
import { getLocaleAndDictionary } from "@/lib/i18n/get-locale";
import { getWilayaByArName } from "@/lib/wilayas";
import { StoreProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Store profile" };

export default async function MerchantProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { locale, dict } = await getLocaleAndDictionary();
  const { merchant } = await requireMerchant();
  const params = await searchParams;

  if (!merchant) {
    return (
      <p className="rounded-2xl border border-brand-200/70 bg-white p-6 text-brand-900/70">
        {dict.auth.errors.profileMissing}
      </p>
    );
  }

  const wilaya = getWilayaByArName(merchant.wilaya);

  return (
    <div className="max-w-2xl">
      {params.saved ? (
        <p className={`mb-4 ${successBannerClass}`} role="status">
          {dict.merchant.profile.saved}
        </p>
      ) : null}

      <StoreProfileForm
        dict={dict}
        locale={locale}
        defaults={{
          storeName: merchant.store_name,
          phone: merchant.phone,
          wilayaCode: wilaya?.code ?? null,
        }}
      />
    </div>
  );
}
