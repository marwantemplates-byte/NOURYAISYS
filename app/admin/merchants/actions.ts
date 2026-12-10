"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import type { MerchantStatus } from "@/lib/types";
import { asString, isUuid } from "@/lib/validation";

const allowedStatuses: MerchantStatus[] = ["pending", "active", "suspended"];

export async function updateMerchantStatus(formData: FormData) {
  const { supabase } = await requireAdmin();

  const merchantId = asString(formData.get("merchant_id"));
  const status = asString(formData.get("status")) as MerchantStatus;
  const filter = asString(formData.get("filter"));

  const query = new URLSearchParams();
  if (filter) {
    query.set("status", filter);
  }

  if (!isUuid(merchantId) || !allowedStatuses.includes(status)) {
    query.set("error", "invalid");
    redirect(`/admin/merchants?${query.toString()}`);
  }

  const { error } = await supabase.rpc("set_merchant_status", {
    p_merchant_id: merchantId,
    p_status: status,
  });

  if (error) {
    query.set("error", "update");
    redirect(`/admin/merchants?${query.toString()}`);
  }

  revalidatePath("/admin/merchants");
  revalidatePath("/admin");

  query.set("updated", status);
  redirect(`/admin/merchants?${query.toString()}`);
}
