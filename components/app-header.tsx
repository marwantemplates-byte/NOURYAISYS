import Link from "next/link";

import { signOut } from "@/lib/actions/auth";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { LanguageSwitcher } from "./language-switcher";

export type NavItem = {
  href: string;
  label: string;
};

export function AppHeader({
  locale,
  dict,
  email,
  items,
  brandHref,
}: {
  locale: Locale;
  dict: Dictionary;
  email: string;
  items: NavItem[];
  brandHref: string;
}) {
  return (
    <header className="border-b border-brand-200/70 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <Link
          href={brandHref}
          className="text-base font-bold tracking-tight text-brand-900"
        >
          Mourys <span className="text-brand-600">Marketing</span>
        </Link>

        <nav className="order-3 flex w-full gap-1 overflow-x-auto text-sm sm:order-none sm:w-auto">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-lg px-3 py-1.5 font-medium text-brand-900/80 transition hover:bg-brand-50 hover:text-brand-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <span
            className="hidden max-w-[16rem] truncate text-xs text-brand-900/60 sm:block"
            title={email}
          >
            {email}
          </span>
          <LanguageSwitcher locale={locale} />
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-lg bg-brand-900 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-brand-700"
            >
              {dict.nav.logout}
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
