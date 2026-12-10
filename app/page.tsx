import Link from "next/link";

import { LanguageSwitcher } from "@/components/language-switcher";
import { getLocaleAndDictionary } from "@/lib/i18n/get-locale";

export default async function HomePage() {
  const { locale, dict } = await getLocaleAndDictionary();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-brand-200/60 bg-white/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <span className="text-base font-bold tracking-tight text-brand-900">
            Mourys <span className="text-brand-600">Marketing</span>
          </span>
          <div className="ms-auto flex items-center gap-2">
            <LanguageSwitcher locale={locale} />
            <Link
              href="/login"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-brand-900 hover:bg-brand-50"
            >
              {dict.nav.login}
            </Link>
            <Link
              href="/register"
              className="hidden rounded-lg bg-brand-700 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-brand-600 sm:inline-flex"
            >
              {dict.nav.register}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 text-white">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 end-[-6rem] h-72 w-72 rounded-full bg-brand-400/20 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-[-8rem] start-[-4rem] h-80 w-80 rounded-full bg-brand-400/10 blur-3xl"
          />
          <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <span className="inline-flex items-center rounded-full border border-brand-400/40 bg-brand-400/10 px-3 py-1 text-xs font-medium text-brand-200">
              {dict.home.badge}
            </span>
            <h1 className="mt-5 max-w-2xl text-3xl font-bold leading-tight sm:text-5xl">
              {dict.home.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-brand-200/90 sm:text-lg">
              {dict.home.subtitle}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-xl bg-brand-400 px-6 py-3 font-semibold text-brand-950 transition hover:bg-brand-200"
              >
                {dict.home.ctaMerchant}
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-xl border border-white/25 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
              >
                {dict.home.ctaLogin}
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-bold text-brand-950">{dict.home.howTitle}</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {dict.home.steps.map((step, index) => (
              <li
                key={step.title}
                className="rounded-2xl border border-brand-200/70 bg-white p-5 shadow-sm"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
                  {index + 1}
                </span>
                <h3 className="mt-3 font-semibold text-brand-950">{step.title}</h3>
                <p className="mt-1 text-sm leading-7 text-brand-900/70">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-white/60">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
            <h2 className="text-2xl font-bold text-brand-950">
              {dict.home.featuresTitle}
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {dict.home.features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-brand-200/70 bg-white p-5"
                >
                  <h3 className="font-semibold text-brand-950">{feature.title}</h3>
                  <p className="mt-1 text-sm leading-7 text-brand-900/70">
                    {feature.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-brand-200/60 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-brand-900/60 sm:flex-row sm:px-6">
          <p>
            © 2026 {dict.app.name}
          </p>
          <p>{dict.home.footer}</p>
        </div>
      </footer>
    </div>
  );
}
