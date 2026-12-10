"use client";

import Link from "next/link";
import { useActionState } from "react";

import { updatePasswordAction, type AuthState } from "@/app/(auth)/actions";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import {
  cardClass,
  errorBannerClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  successBannerClass,
} from "@/components/ui/styles";

export function ResetPasswordForm({ dict }: { dict: Dictionary }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    updatePasswordAction,
    undefined,
  );

  return (
    <div className={cardClass}>
      <h1 className="text-2xl font-bold text-brand-950">{dict.auth.reset.title}</h1>
      <p className="mt-1.5 text-sm text-brand-900/70">{dict.auth.reset.subtitle}</p>

      <form action={action} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="password" className={labelClass}>
            {dict.auth.fields.password}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            className={inputClass}
            dir="ltr"
          />
        </div>

        <div>
          <label htmlFor="confirm_password" className={labelClass}>
            {dict.auth.fields.confirmPassword}
          </label>
          <input
            id="confirm_password"
            name="confirm_password"
            type="password"
            autoComplete="new-password"
            minLength={8}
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
          {pending ? dict.common.loading : dict.auth.reset.submit}
        </button>
      </form>

      {state?.success ? (
        <Link
          href="/login"
          className="mt-6 inline-block text-sm font-semibold text-brand-700 hover:underline"
        >
          {dict.auth.login.submit}
        </Link>
      ) : null}
    </div>
  );
}
