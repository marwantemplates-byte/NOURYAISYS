import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/register-form";
import { isSupabaseConfigured } from "@/lib/env";
import { getLocaleAndDictionary } from "@/lib/i18n/get-locale";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage() {
  const { locale, dict } = await getLocaleAndDictionary();

  return (
    <RegisterForm
      dict={dict}
      locale={locale}
      notice={!isSupabaseConfigured() ? dict.auth.errors.notConfigured : undefined}
    />
  );
}
