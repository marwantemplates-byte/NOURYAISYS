"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireMerchant } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n/get-locale";
import { asString, isDzPhone } from "@/lib/validation";
import { getWilayaByCode } from "@/lib/wilayas";

export type StoreProfileState = { error?: string } | undefined;

export async function updateStoreProfile(
  _prevState: StoreProfileState,
  formData: FormData,
): Promise<StoreProfileState> {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const { user, supabase } = await requireMerchant();

  const storeName = asString(formData.get("store_name"));
  const phone = asString(formData.get("phone"));
  const wilayaCode = Number.parseInt(asString(formData.get("wilaya_code")), 10);

  if (!storeName || !phone) {
    return { error: dict.auth.errors.required };
  }

  if (!isDzPhone(phone)) {
    return { error: dict.auth.errors.invalidPhone };
  }

  const wilaya = getWilayaByCode(wilayaCode);

  if (!wilaya) {
    return { error: dict.auth.errors.invalidWilaya };
  }

  const { error } = await supabase
    .from("merchants")
    .update({ store_name: storeName, phone, wilaya: wilaya.ar })
    .eq("profile_id", user.id);

  if (error) {
    return { error: dict.auth.errors.generic };
  }

  revalidatePath("/merchant");
  revalidatePath("/merchant/profile");
  redirect("/merchant/profile?saved=1");
}
