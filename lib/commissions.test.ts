import assert from "node:assert/strict";
import { test } from "node:test";

import {
  calculateCommissionAmount,
  getEffectiveCommissionRate,
} from "./commissions.ts";

test("merchant rate overrides the default rate", () => {
  assert.equal(getEffectiveCommissionRate(12, 5), 12);
});

test("falls back to the default rate when the merchant rate is null", () => {
  assert.equal(getEffectiveCommissionRate(null, 7.5), 7.5);
  assert.equal(getEffectiveCommissionRate(undefined, 7.5), 7.5);
});

test("returns 0 when no rate is configured", () => {
  assert.equal(getEffectiveCommissionRate(null, null), 0);
  assert.equal(getEffectiveCommissionRate(undefined, undefined), 0);
});

test("commission is a percentage of the product total only", () => {
  // 10% of 3000 DZD product total, delivery fee is NOT part of the base.
  assert.equal(calculateCommissionAmount(3000, 10), 300);
});

test("commission rounds to the nearest dinar", () => {
  assert.equal(calculateCommissionAmount(1999, 5), 100); // 99.95 -> 100
  assert.equal(calculateCommissionAmount(1990, 5), 100); // 99.5 -> 100
  assert.equal(calculateCommissionAmount(1989, 5), 99); // 99.45 -> 99
});

test("commission is 0 for zero totals or rates", () => {
  assert.equal(calculateCommissionAmount(0, 10), 0);
  assert.equal(calculateCommissionAmount(3000, 0), 0);
  assert.equal(calculateCommissionAmount(-5, 10), 0);
});
