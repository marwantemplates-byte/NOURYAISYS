import { createClient } from "@/lib/supabase/server";

/**
 * Default commission rate from the `settings` table, as a number.
 * Returns 0 when unset or invalid (the admin configures it in Settings).
 */
export async function getDefaultCommissionRate(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<number> {
  const { data } = await supabase
    .from("settings")
    .select("value")
    .eq("key", "default_commission_rate")
    .maybeSingle();

  const raw = (data as { value: string } | null)?.value;
  const parsed = raw !== undefined ? Number.parseFloat(raw) : Number.NaN;

  return Number.isFinite(parsed) ? parsed : 0;
}
