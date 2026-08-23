import assert from "node:assert/strict";
import test from "node:test";
import { isEntitled, type Entitlement } from "./entitlement";
import type { EntitlementStatus } from "./plans";

const DAY = 86_400_000;
const NOW = Date.parse("2026-08-23T00:00:00Z");

function ent(status: EntitlementStatus, expiresAt: string | null): Entitlement {
  return {
    userId: "u", plan: "member", status,
    features: ["articles.full"], quotas: {}, expiresAt, cacheTtl: 60,
  };
}

test("有効な会員は読める", () => {
  assert.equal(isEntitled(ent("active", null), "articles.full", NOW), true);
});

test("支払い失敗中でも読める（即座に切らない）", () => {
  assert.equal(isEntitled(ent("past_due", null), "articles.full", NOW), true);
});

test("一時停止中でも、払った期間の終わりまでは読める", () => {
  const end = new Date(NOW + 20 * DAY).toISOString();
  assert.equal(isEntitled(ent("paused", end), "articles.full", NOW), true);
});

test("一時停止で期間が終わったら読めない（毎年3ヶ月止める抜け道を塞ぐ）", () => {
  const end = new Date(NOW - DAY).toISOString();
  assert.equal(isEntitled(ent("paused", end), "articles.full", NOW), false);
});

test("解約予定でも、払った期間の終わりまでは読める", () => {
  const end = new Date(NOW + 5 * DAY).toISOString();
  assert.equal(isEntitled(ent("canceled", end), "articles.full", NOW), true);
});

test("解約して期間も終わったら読めない", () => {
  const end = new Date(NOW - 5 * DAY).toISOString();
  assert.equal(isEntitled(ent("canceled", end), "articles.full", NOW), false);
});

test("期限が無い解約済みは読めない", () => {
  assert.equal(isEntitled(ent("canceled", null), "articles.full", NOW), false);
});

test("features に無いものは、状態がよくても読めない", () => {
  assert.equal(isEntitled(ent("active", null), "data.api", NOW), false);
});
