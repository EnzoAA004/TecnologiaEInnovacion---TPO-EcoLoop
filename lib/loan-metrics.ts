import type { MovementType } from "@prisma/client";

export const DAY_MS = 86_400_000;
export type LoanMovement = {
  containerId: string;
  type: MovementType;
  fromLocationId: string | null;
  toLocationId: string | null;
  createdAt: Date;
};

// Pair returns with the preceding handout of the same container, regardless of return location.
export function deriveLoans(movements: LoanMovement[]) {
  const loans: Array<{ containerId: string; locationId: string | null; handedOutAt: Date; returnedAt: Date | null }> = [];
  const open = new Map<string, (typeof loans)[number]>();
  for (const movement of [...movements].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())) {
    if (movement.type === "HANDED_OUT") {
      const loan = { containerId: movement.containerId, locationId: movement.fromLocationId, handedOutAt: movement.createdAt, returnedAt: null as Date | null };
      loans.push(loan);
      open.set(movement.containerId, loan);
    } else if (movement.type === "RETURNED") {
      const loan = open.get(movement.containerId);
      if (loan) loan.returnedAt = movement.createdAt;
      open.delete(movement.containerId);
    }
  }
  return loans;
}

export function summarizeLoans(loans: ReturnType<typeof deriveLoans>, now = new Date()) {
  const returned = loans.filter((loan) => loan.returnedAt !== null).length;
  // Only deliveries with a full seven-day observation window enter the pilot metric.
  const mature = loans.filter((loan) => now.getTime() - loan.handedOutAt.getTime() >= 7 * DAY_MS);
  const withinSevenDays = mature.filter((loan) => loan.returnedAt && loan.returnedAt.getTime() - loan.handedOutAt.getTime() <= 7 * DAY_MS).length;
  return {
    handouts: loans.length,
    returned,
    returnRate: loans.length ? Math.round(returned / loans.length * 100) : 0,
    mature: mature.length,
    withinSevenDays,
    sevenDayRate: mature.length ? Math.round(withinSevenDays / mature.length * 100) : null,
    overdue: loans.filter((loan) => !loan.returnedAt && now.getTime() - loan.handedOutAt.getTime() > 7 * DAY_MS).length,
  };
}
