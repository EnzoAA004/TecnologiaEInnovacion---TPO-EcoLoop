import assert from "node:assert/strict";
import test from "node:test";
import { DAY_MS, deriveLoans, summarizeLoans, type LoanMovement } from "@/lib/loan-metrics";

const now = new Date("2026-11-03T15:00:00Z");
function event(type: LoanMovement["type"], daysAgo: number, containerId = "one"): LoanMovement {
  return { containerId, type, fromLocationId: type === "HANDED_OUT" ? "palermo" : null, toLocationId: type === "RETURNED" ? "belgrano" : null, createdAt: new Date(now.getTime() - daysAgo * DAY_MS) };
}

test("return at another location closes the originating loan", () => {
  const loans = deriveLoans([event("RETURNED", 8), event("HANDED_OUT", 10)]);
  assert.equal(loans[0].locationId, "palermo");
  assert.equal(summarizeLoans(loans, now).returnRate, 100);
});

test("orphan returns do not inflate the return rate", () => {
  const loans = deriveLoans([event("RETURNED", 9, "orphan"), event("HANDED_OUT", 8)]);
  assert.equal(summarizeLoans(loans, now).returnRate, 0);
  assert.equal(summarizeLoans(loans, now).overdue, 1);
});

test("seven-day metric excludes recent deliveries and includes late returns as failures", () => {
  const loans = deriveLoans([event("HANDED_OUT", 20, "late"), event("RETURNED", 12, "late"), event("HANDED_OUT", 10), event("RETURNED", 3), event("HANDED_OUT", 1, "recent")]);
  assert.deepEqual(summarizeLoans(loans, now), { handouts: 3, returned: 2, returnRate: 67, mature: 2, withinSevenDays: 1, sevenDayRate: 50, overdue: 0 });
});

test("no mature cohort is distinct from a zero percent return rate", () => {
  assert.equal(summarizeLoans([], now).sevenDayRate, null);
  assert.equal(summarizeLoans(deriveLoans([event("HANDED_OUT", 2)]), now).sevenDayRate, null);
});

test("multiple cycles for the same container retain separate loans", () => {
  const loans = deriveLoans([event("HANDED_OUT", 20), event("RETURNED", 18), event("HANDED_OUT", 9)]);
  assert.equal(summarizeLoans(loans, now).returnRate, 50);
  assert.equal(summarizeLoans(loans, now).overdue, 1);
});
