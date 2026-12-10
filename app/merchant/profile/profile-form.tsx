"use client";

import { useActionState } from "react";

import { updateStoreProfile, type StoreProfileState } from "./actions";
import {
  cardClass,
  errorBannerClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/ui/styles";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { WILAYAS, wilayaLabel } from "@/lib/wilayas";

export function StoreProfileForm({
  dict,
  locale,
  defaults,
}: {
  dict: Dictionary;
  locale: Locale;
  defaults: { storeName: string; phone: string; wilayaCode: number | null };
}) {
  const [state, action, pending] = useActionState<StoreProfileState, FormData>(
    updateStoreProfile,
    undefined,
  );

  return (
    <div className={cardClass}>
      <h1 className="text-2xl font-bold text-brand-950">{dict.merchant.profile.title}</h1>
      <p className="mt-1.5 text-sm text-brand-900/70">
        {dict.merchant.profile.subtitle}
      </p>

      <form action={action} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="store_name" className={labelClass}>
            {dict.merchant.store.name}
          </label>
          <input
            id="store_name"
            name="store_name"
            type="text"
            defaultValue={defaults.storeName}
            required
            className={inputClass}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="phone" className={labelClass}>
              {dict.merchant.store.phone}
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              defaultValue={defaults.phone}
              placeholder="0XXXXXXXXX"
              required
              className={inputClass}
              dir="ltr"
            />
          </div>

          <div>
            <label htmlFor="wilaya_code" className={labelClass}>
              {dict.merchant.store.wilaya}
            </label>
            <select
              id="wilaya_code"
              name="wilaya_code"
              required
              defaultValue={defaults.wilayaCode ? String(defaults.wilayaCode) : ""}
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

        {state?.error ? (
          <p className={errorBannerClass} role="alert">
            {state.error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className={`${primaryButtonClass} sm:w-auto`}
        >
          {pending ? dict.common.saving : dict.merchant.profile.submit}
        </button>
      </form>
    </div>
  );
}
