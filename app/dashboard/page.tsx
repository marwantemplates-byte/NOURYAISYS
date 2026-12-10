import { redirect } from "next/navigation";

import { cardClass, errorBannerClass } from "@/components/ui/styles";
import { requireAuth } from "@/lib/auth";
import { getLocaleAndDictionary } from "@/lib/i18n/get-locale";

export default async function DashboardPage() {
  const context = await requireAuth();

  if (context.profile?.role === "admin") {
    redirect("/admin");
  }

  if (context.profile?.role === "merchant") {
    redirect("/merchant");
  }

  const { dict } = await getLocaleAndDictionary();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg items-center px-4">
      <div className={cardClass}>
        <h1 className="text-xl font-bold text-brand-950">{dict.app.name}</h1>
        <p className={`mt-4 ${errorBannerClass}`} role="alert">
          {dict.auth.errors.profileMissing}
        </p>
      </div>
    </main>
  );
}
