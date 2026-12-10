import { cookies } from "next/headers";

import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  dirFor,
  isLocale,
  type Locale,
} from "./config";
import { dictionaries, type Dictionary } from "./dictionaries";

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export async function getLocaleAndDictionary(): Promise<{
  locale: Locale;
  dict: Dictionary;
  dir: "rtl" | "ltr";
}> {
  const locale = await getLocale();
  return { locale, dict: getDictionary(locale), dir: dirFor(locale) };
}

export type { Dictionary };
