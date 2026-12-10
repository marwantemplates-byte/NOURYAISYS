"use client";

import Link from "next/link";
import { useActionState } from "react";

import { signUpAction, type AuthState } from "@/app/(auth)/actions";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import {
  cardClass,
  errorBannerClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  successBannerClass,
} from "@/components/ui/styles";
import { WILAYAS, wilayaLabel } from "@/lib/wilayas";

export function RegisterForm({
  dict,
  locale,
  notice,
}: {
  dict: Dictionary;
  locale: Locale;
  notice?: string;
}) {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    signUpAction,
    undefined,
  );

  if (state?.success) {
    return (
      <div className={cardClass}>
        <h1 className="text-2xl font-bold text-brand-950">
          {dict.auth.register.successTitle}
        </h1>
        <p className={`mt-4 ${successBannerClass}`} role="status">
          {state.success}
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block font-semibold text-brand-700 hover:underline"
        >
          {dict.auth.login.submit}
        </Link>
      </div>
    );
  }

  return (
    <div className={cardClass}>
      <h1 className="text-2xl font-bold text-brand-950">{dict.auth.register.title}</h1>
      <p className="mt-1.5 text-sm text-brand-900/70">{dict.auth.register.subtitle}</p>

      {notice ? (
        <p className={`mt-4 ${errorBannerClass}`} role="alert">
          {notice}
        </p>
      ) : null}

      <form action={action} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="full_name" className={labelClass}>
            {dict.auth.fields.fullName}
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            autoComplete="name"
            required
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="store_name" className={labelClass}>
            {dict.auth.fields.storeName}
          </label>
          <input
            id="store_name"
            name="store_name"
            type="text"
            required
            className={inputClass}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="phone" className={labelClass}>
              {dict.auth.fields.phone}
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="0XXXXXXXXX"
              required
              className={inputClass}
              dir="ltr"
            />
          </div>

          <div>
            <label htmlFor="wilaya_code" className={labelClass}>
              {dict.auth.fields.wilaya}
            </label>
            <select
              id="wilaya_code"
              name="wilaya_code"
              required
              defaultValue=""
              className={inputClass}
            >
              <option value="" disabled>
                {dict.auth.fields.wilayaPlaceholder}
              </option>
              {WILAYAS.map((wilaya) => (
                <option key={wilaya.code} value={wilaya.code}>
                  {wilayaLabel(wilaya, locale)}
                </option>
              ))}
            </select>
          </div>
        </div>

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

        <div className="grid gap-4 sm:grid-cols-2">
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
        </div>

        {state?.error ? (
          <p className={errorBannerClass} role="alert">
            {state.error}
          </p>
        ) : null}

        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? dict.common.loading : dict.auth.register.submit}
        </button>
      </form>

      <p className="mt-6 text-sm text-brand-900/70">
        {dict.auth.register.haveAccount}{" "}
        <Link href="/login" className="font-semibold text-brand-700 hover:underline">
          {dict.auth.register.loginLink}
        </Link>
      </p>
    </div>
  );
}
