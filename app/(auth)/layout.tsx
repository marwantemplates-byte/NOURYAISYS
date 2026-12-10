import Link from "next/link";

import { LanguageSwitcher } from "@/components/language-switcher";
import { getLocaleAndDictionary } from "@/lib/i18n/get-locale";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { locale, dict } = await getLocaleAndDictionary();

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 p-10 text-white lg:flex lg:w-2/5 lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -end-24 h-72 w-72 rounded-full bg-brand-400/20 blur-3xl"
        />
        <Link href="/" className="relative text-lg font-bold">
          Mourys <span className="text-brand-400">Marketing</span>
        </Link>
        <div className="relative">
          <p className="text-2xl font-semibold leading-relaxed">{dict.app.tagline}</p>
          <p className="mt-3 max-w-sm text-sm leading-7 text-brand-200/85">
            {dict.app.description}
          </p>
        </div>
        <p className="relative text-xs text-brand-200/60">
          © 2026 {dict.app.name}
        </p>
      </aside>

      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="text-base font-bold text-brand-900 lg:hidden">
            Mourys <span className="text-brand-600">Marketing</span>
          </Link>
          <div className="ms-auto">
            <LanguageSwitcher locale={locale} />
          </div>
        </div>

        <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
          <div className="w-full max-w-lg">{children}</div>
        </main>
      </div>
    </div>
  );
}
