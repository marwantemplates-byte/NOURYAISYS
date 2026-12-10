import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";
import { isSupabaseConfigured } from "@/lib/env";
import { getLocaleAndDictionary } from "@/lib/i18n/get-locale";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { dict } = await getLocaleAndDictionary();
  const params = await searchParams;

  let notice: string | undefined;

  if (!isSupabaseConfigured()) {
    notice = dict.auth.errors.notConfigured;
  } else if (params.error === "auth_callback") {
    notice = dict.auth.errors.authCallback;
  } else if (params.error === "profile_missing") {
    notice = dict.auth.errors.profileMissing;
  }

  return <LoginForm dict={dict} next={params.next} notice={notice} />;
}
