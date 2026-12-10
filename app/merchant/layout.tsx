import { AppHeader } from "@/components/app-header";
import { requireMerchant } from "@/lib/auth";
import { getLocaleAndDictionary } from "@/lib/i18n/get-locale";

export default async function MerchantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { locale, dict } = await getLocaleAndDictionary();
  const context = await requireMerchant();

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader
        locale={locale}
        dict={dict}
        email={context.user.email ?? ""}
        brandHref="/merchant"
        items={[
          { href: "/merchant", label: dict.merchant.nav.overview },
          { href: "/merchant/profile", label: dict.merchant.nav.profile },
        ]}
      />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
