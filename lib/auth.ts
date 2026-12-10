import type { SupabaseClient, User } from "@supabase/supabase-js";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { Merchant, Profile } from "@/lib/types";

export type AuthContext = {
  user: User;
  profile: Profile | null;
  merchant: Merchant | null;
  supabase: SupabaseClient;
};

/**
 * Loads the current user plus their profile/merchant row.
 *
 * Memoized per render pass with React `cache`. RLS guarantees the user can
 * only read their own profile/merchant row here.
 */
export const getAuthContext = cache(async (): Promise<AuthContext | null> => {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profileData } = await supabase
    .from("profiles")
    .select("id, role, full_name, phone")
    .eq("id", user.id)
    .maybeSingle();

  const profile = (profileData as Profile | null) ?? null;

  let merchant: Merchant | null = null;

  if (profile?.role === "merchant") {
    const { data: merchantData } = await supabase
      .from("merchants")
      .select("id, profile_id, store_name, phone, wilaya, status, commission_rate")
      .eq("profile_id", user.id)
      .maybeSingle();

    merchant = (merchantData as Merchant | null) ?? null;
  }

  return { user, profile, merchant, supabase };
});

export async function requireAuth(): Promise<AuthContext> {
  const context = await getAuthContext();

  if (!context) {
    redirect("/login");
  }

  return context;
}

export async function requireAdmin(): Promise<AuthContext> {
  const context = await requireAuth();

  if (context.profile?.role !== "admin") {
    redirect("/dashboard");
  }

  return context;
}

export async function requireMerchant(): Promise<AuthContext> {
  const context = await requireAuth();

  if (context.profile?.role !== "merchant") {
    redirect("/dashboard");
  }

  return context;
}

/** Absolute origin of the current request (for auth email redirects). */
export async function getAppOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();

  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  const headerStore = await headers();
  const host =
    headerStore.get("x-forwarded-host") ?? headerStore.get("host") ?? "localhost:3000";
  const proto = headerStore.get("x-forwarded-proto") ?? "http";

  return `${proto}://${host}`;
}
