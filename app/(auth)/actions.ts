"use server";

import { redirect } from "next/navigation";

import { getAppOrigin } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { getDictionary, getLocale } from "@/lib/i18n/get-locale";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { createClient } from "@/lib/supabase/server";
import { asString, isDzPhone, isEmail, isSafeRedirectPath } from "@/lib/validation";
import { getWilayaByCode } from "@/lib/wilayas";

export type AuthState = { error?: string; success?: string } | undefined;

function mapAuthError(message: string, dict: Dictionary): string {
  const text = message.toLowerCase();

  if (text.includes("invalid login credentials")) {
    return dict.auth.errors.invalidCredentials;
  }

  if (text.includes("email not confirmed")) {
    return dict.auth.errors.emailNotConfirmed;
  }

  if (
    text.includes("already registered") ||
    text.includes("already been registered") ||
    text.includes("user already exists")
  ) {
    return dict.auth.errors.alreadyRegistered;
  }

  return dict.auth.errors.generic;
}

export async function signInAction(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  if (!isSupabaseConfigured()) {
    return { error: dict.auth.errors.notConfigured };
  }

  const email = asString(formData.get("email"));
  const password = asString(formData.get("password"));
  const nextParam = asString(formData.get("next"));

  if (!email || !password) {
    return { error: dict.auth.errors.required };
  }

  if (!isEmail(email)) {
    return { error: dict.auth.errors.invalidEmail };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: mapAuthError(error.message, dict) };
  }

  const target = isSafeRedirectPath(nextParam) ? nextParam : "/dashboard";
  redirect(target);
}

export async function signUpAction(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  if (!isSupabaseConfigured()) {
    return { error: dict.auth.errors.notConfigured };
  }

  const fullName = asString(formData.get("full_name"));
  const storeName = asString(formData.get("store_name"));
  const phone = asString(formData.get("phone"));
  const wilayaCode = Number.parseInt(asString(formData.get("wilaya_code")), 10);
  const email = asString(formData.get("email"));
  const password = asString(formData.get("password"));
  const confirmPassword = asString(formData.get("confirm_password"));

  if (!fullName || !storeName || !phone || !email || !password || !confirmPassword) {
    return { error: dict.auth.errors.required };
  }

  if (!isEmail(email)) {
    return { error: dict.auth.errors.invalidEmail };
  }

  if (!isDzPhone(phone)) {
    return { error: dict.auth.errors.invalidPhone };
  }

  const wilaya = getWilayaByCode(wilayaCode);

  if (!wilaya) {
    return { error: dict.auth.errors.invalidWilaya };
  }

  if (password.length < 8) {
    return { error: dict.auth.errors.shortPassword };
  }

  if (password !== confirmPassword) {
    return { error: dict.auth.errors.passwordMismatch };
  }

  const origin = await getAppOrigin();
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
      data: {
        full_name: fullName,
        phone,
        store_name: storeName,
        wilaya: wilaya.ar,
        wilaya_code: wilaya.code,
      },
    },
  });

  if (error) {
    return { error: mapAuthError(error.message, dict) };
  }

  // If email confirmation is disabled, the user is signed in right away.
  if (data.session) {
    redirect("/dashboard");
  }

  return { success: dict.auth.register.successText };
}

export async function requestPasswordResetAction(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  if (!isSupabaseConfigured()) {
    return { error: dict.auth.errors.notConfigured };
  }

  const email = asString(formData.get("email"));

  if (!email) {
    return { error: dict.auth.errors.required };
  }

  if (!isEmail(email)) {
    return { error: dict.auth.errors.invalidEmail };
  }

  const origin = await getAppOrigin();
  const supabase = await createClient();

  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  // Always report success to avoid leaking which emails exist.
  return { success: dict.auth.forgot.sent };
}

export async function updatePasswordAction(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  if (!isSupabaseConfigured()) {
    return { error: dict.auth.errors.notConfigured };
  }

  const password = asString(formData.get("password"));
  const confirmPassword = asString(formData.get("confirm_password"));

  if (!password || !confirmPassword) {
    return { error: dict.auth.errors.required };
  }

  if (password.length < 8) {
    return { error: dict.auth.errors.shortPassword };
  }

  if (password !== confirmPassword) {
    return { error: dict.auth.errors.passwordMismatch };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: dict.auth.reset.invalid };
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return { error: mapAuthError(error.message, dict) };
  }

  return { success: dict.auth.reset.success };
}
