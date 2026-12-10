"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { LOCALE_COOKIE, type Locale } from "@/lib/i18n/config";

export function LanguageSwitcher({
  locale,
  className = "",
}: {
  locale: Locale;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const next: Locale = locale === "ar" ? "en" : "ar";
  const label = locale === "ar" ? "English" : "العربية";

  function handleClick() {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      lang={next}
      className={`rounded-lg border border-brand-200 px-3 py-1.5 text-sm font-medium text-brand-900 transition hover:border-brand-400 hover:text-brand-700 disabled:opacity-60 ${className}`}
    >
      {label}
    </button>
  );
}
