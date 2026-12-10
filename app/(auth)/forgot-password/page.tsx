import type { Metadata } from "next";

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { getLocaleAndDictionary } from "@/lib/i18n/get-locale";

export const metadata: Metadata = { title: "Reset password" };

export default async function ForgotPasswordPage() {
  const { dict } = await getLocaleAndDictionary();

  return <ForgotPasswordForm dict={dict} />;
}
