import type { Metadata } from "next";
import Link from "next/link";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import {
  cardClass,
  errorBannerClass,
  primaryButtonClass,
} from "@/components/ui/styles";
import { isSupabaseConfigured } from "@/lib/env";
import { getLocaleAndDictionary } from "@/lib/i18n/get-locale";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "New password" };

export default async function ResetPasswordPage() {
  const { dict } = await getLocaleAndDictionary();

  if (!isSupabaseConfigured()) {
    return <ResetPasswordForm dict={dict} />;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className={cardClass}>
        <h1 className="text-2xl font-bold text-brand-950">{dict.auth.reset.title}</h1>
        <p className={`mt-4 ${errorBannerClass}`} role="alert">
          {dict.auth.reset.invalid}
        </p>
        <Link href="/forgot-password" className={`mt-6 ${primaryButtonClass}`}>
          {dict.auth.forgot.submit}
        </Link>
      </div>
    );
  }

  return <ResetPasswordForm dict={dict} />;
}
