/**
 * Commission rules (see SPEC section 6).
 *
 * - Commission = rate% of product_total (delivery fees excluded).
 * - The merchant-specific rate wins; otherwise the default setting is used.
 * - Amounts are integers (DZD), never floats.
 */
export function getEffectiveCommissionRate(
  merchantRate: number | null | undefined,
  defaultRate: number | null | undefined,
): number {
  if (typeof merchantRate === "number" && Number.isFinite(merchantRate)) {
    return merchantRate;
  }

  if (typeof defaultRate === "number" && Number.isFinite(defaultRate)) {
    return defaultRate;
  }

  return 0;
}

export function calculateCommissionAmount(
  productTotal: number,
  rate: number,
): number {
  if (productTotal <= 0 || rate <= 0) {
    return 0;
  }

  // Round to the nearest dinar.
  return Math.round((productTotal * rate) / 100);
}
