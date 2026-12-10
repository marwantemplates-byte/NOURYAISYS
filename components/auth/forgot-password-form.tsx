"use client";

import Link from "next/link";
import { useActionState } from "react";

import { requestPasswordResetAction, type AuthState } from "@/app/(auth)/actions";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import {
  cardClass,
  errorBannerClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  successBannerClass,
} from "@/components/ui/styles";

export function ForgotPasswordForm({ dict }: { dict: Dictionary }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    requestPasswordResetAction,
    undefined,
  );

  return (
    <div className={cardClass}>
      <h1 className="text-2xl font-bold text-brand-950">{dict.auth.forgot.title}</h1>
      <p className="mt-1.5 text-sm text-brand-900/70">{dict.auth.forgot.subtitle}</p>

      <form action={action} className="mt-6 space-y-4" noValidate>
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

        {state?.error ? (
          <p className={errorBannerClass} role="alert">
            {state.error}
          </p>
        ) : null}

        {state?.success ? (
          <p className={successBannerClass} role="status">
            {state.success}
          </p>
        ) : null}

        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? dict.common.loading : dict.auth.forgot.submit}
        </button>
      </form>

      <Link
        href="/login"
        className="mt-6 inline-block text-sm font-semibold text-brand-700 hover:underline"
      >
        {dict.auth.forgot.backToLogin}
      </Link>
    </div>
  );
}
