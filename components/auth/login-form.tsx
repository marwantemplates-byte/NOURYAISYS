"use client";

import Link from "next/link";
import { useActionState } from "react";

import { signInAction, type AuthState } from "@/app/(auth)/actions";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import {
  cardClass,
  errorBannerClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/ui/styles";

export function LoginForm({
  dict,
  next,
  notice,
}: {
  dict: Dictionary;
  next?: string;
  notice?: string;
}) {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    signInAction,
    undefined,
  );

  return (
    <div className={cardClass}>
      <h1 className="text-2xl font-bold text-brand-950">{dict.auth.login.title}</h1>
      <p className="mt-1.5 text-sm text-brand-900/70">{dict.auth.login.subtitle}</p>

      {notice ? (
        <p className={`mt-4 ${errorBannerClass}`} role="alert">
          {notice}
        </p>
      ) : null}

      <form action={action} className="mt-6 space-y-4" noValidate>
        {next ? <input type="hidden" name="next" value={next} /> : null}

        <div>
          <label htmlFor="email" className={labelClass}>
            {dict.auth.fields.email}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className={inputClass}
            dir="ltr"
          />
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>
            {dict.auth.fields.password}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={inputClass}
            dir="ltr"
          />
        </div>

        {state?.error ? (
          <p className={errorBannerClass} role="alert">
            {state.error}
          </p>
        ) : null}

        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? dict.common.loading : dict.auth.login.submit}
        </button>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-brand-900/70">
          {dict.auth.login.noAccount}{" "}
          <Link href="/register" className="font-semibold text-brand-700 hover:underline">
            {dict.auth.login.registerLink}
          </Link>
        </p>
        <Link
          href="/forgot-password"
          className="font-medium text-brand-700 hover:underline"
        >
          {dict.auth.forgot.title}
        </Link>
      </div>
    </div>
  );
}
