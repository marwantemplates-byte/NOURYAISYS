import { AppHeader } from "@/components/app-header";
import { requireAdmin } from "@/lib/auth";
import { getLocaleAndDictionary } from "@/lib/i18n/get-locale";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { locale, dict } = await getLocaleAndDictionary();
  const context = await requireAdmin();

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader
        locale={locale}
        dict={dict}
        email={context.user.email ?? ""}
        brandHref="/admin"
        items={[
          { href: "/admin", label: dict.admin.nav.overview },
          { href: "/admin/merchants", label: dict.admin.nav.merchants },
        ]}
      />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
