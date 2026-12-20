import { test } from "node:test";
import assert from "node:assert/strict";
import {
  contractNotice,
  daysUntil,
  isExpiryCritical,
  slugify,
  summarizeSchools,
  toCents,
} from "../lib/schoolContract";

const NOW = new Date("2026-12-20T09:00:00Z");
const inDays = (n: number) => new Date(NOW.getTime() + n * 86_400_000).toISOString();

test("the slug is lowercase, without accents and hyphenated", () => {
  assert.equal(slugify("Escuela de Gestión Ágil — Bogotá"), "escuela-de-gestion-agil-bogota");
  assert.equal(slugify("  PM  Academy  "), "pm-academy");
});

test("the school banner is amber at 30 days or less and red once expired", () => {
  assert.equal(contractNotice(inDays(31), NOW), null);
  assert.equal(contractNotice(inDays(30), NOW), "expiring");
  assert.equal(contractNotice(inDays(1), NOW), "expiring");
  assert.equal(contractNotice(inDays(-1), NOW), "expired");
  assert.equal(contractNotice(null, NOW), null);
});

test("expiry is shown in red under 30 days left or when expired", () => {
  assert.equal(isExpiryCritical(daysUntil(inDays(30), NOW)), false);
  assert.equal(isExpiryCritical(daysUntil(inDays(29), NOW)), true);
  assert.equal(isExpiryCritical(daysUntil(inDays(-5), NOW)), true);
  assert.equal(isExpiryCritical(null), false);
});

test("a negotiated price is sent in cents", () => {
  assert.equal(toCents("45"), 4500);
  assert.equal(toCents("45,5"), 4550);
  assert.equal(toCents("38.90"), 3890);
  assert.equal(toCents("abc"), null);
  assert.equal(toCents(""), null);
});

test("KPIs keep EUR and USD apart and only count paid contracts of the last 12 months", () => {
  const kpis = summarizeSchools(
    [
      { status: "active", seats_used: 10, contract_starts_at: inDays(-30), last_contract_total_cents: 82500, last_contract_currency: "EUR", last_contract_payment_status: "pending" },
      { status: "active", seats_used: 5, contract_starts_at: inDays(-60), last_contract_total_cents: 54000, last_contract_currency: "USD", last_contract_payment_status: "pending" },
      { status: "suspended", seats_used: 3, contract_starts_at: inDays(-90), last_contract_total_cents: 180000, last_contract_currency: "EUR", last_contract_payment_status: "paid" },
      { status: "active", seats_used: 0, contract_starts_at: inDays(-500), last_contract_total_cents: 99900, last_contract_currency: "EUR", last_contract_payment_status: "paid" },
      { status: "active", seats_used: 2, contract_starts_at: inDays(-10), last_contract_total_cents: 110000, last_contract_currency: "EUR", last_contract_payment_status: "void" },
    ],
    NOW,
  );
  assert.equal(kpis.activeSchools, 4);
  assert.equal(kpis.students, 20);
  assert.deepEqual(kpis.pendingByCurrency, { EUR: 82500, USD: 54000 });
  assert.deepEqual(kpis.paidLast12MonthsByCurrency, { EUR: 180000 });
});
