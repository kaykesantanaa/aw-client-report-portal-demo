// Pure calculation + formatting helpers. No React, no side effects.
// These encode the business rules from the PRD and are the single source
// of truth for every total shown in the UI and the PDF.

import type {
  AccountLine,
  LiabilityLine,
  SacsInputs,
  TccInputs,
} from "@/types/report";

/** Sum the balances of a list of account lines. */
export function sumBalances(lines: AccountLine[]): number {
  return lines.reduce((total, line) => total + (line.balance || 0), 0);
}

/** Sum the balances of a list of liabilities. */
export function sumLiabilities(lines: LiabilityLine[]): number {
  return lines.reduce((total, line) => total + (line.balance || 0), 0);
}

export interface SacsCalculations {
  excess: number;
  /** How far the private reserve is from its target (positive = surplus). */
  reserveSurplus: number;
}

export function calculateSacs(sacs: SacsInputs): SacsCalculations {
  return {
    excess: (sacs.monthlyInflow || 0) - (sacs.monthlyOutflow || 0),
    reserveSurplus:
      (sacs.privateReserveBalance || 0) - (sacs.privateReserveTarget || 0),
  };
}

export interface TccCalculations {
  client1RetirementTotal: number;
  client2RetirementTotal: number;
  nonRetirementTotal: number;
  /** Trust / home value, surfaced separately from the non-retirement total. */
  trustValue: number;
  /**
   * Grand total net worth.
   * BUSINESS RULE: liabilities are NOT subtracted, and the trust/home value
   * IS included here while being excluded from the non-retirement total.
   */
  grandTotalNetWorth: number;
  /** Displayed separately — never reduces net worth. */
  liabilitiesTotal: number;
}

export function calculateTcc(tcc: TccInputs): TccCalculations {
  const client1RetirementTotal = sumBalances(tcc.client1RetirementAccounts);
  const client2RetirementTotal = sumBalances(tcc.client2RetirementAccounts);
  const nonRetirementTotal = sumBalances(tcc.nonRetirementAccounts);
  const trustValue = tcc.trust.value || 0;

  return {
    client1RetirementTotal,
    client2RetirementTotal,
    nonRetirementTotal,
    trustValue,
    grandTotalNetWorth:
      client1RetirementTotal +
      client2RetirementTotal +
      nonRetirementTotal +
      trustValue,
    liabilitiesTotal: sumLiabilities(tcc.liabilities),
  };
}

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const usdFormatterCents = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Format a number as USD. Whole dollars by default; cents when requested. */
export function formatCurrency(value: number, withCents = false): string {
  const formatter = withCents ? usdFormatterCents : usdFormatter;
  return formatter.format(value || 0);
}

/** Format a percentage, e.g. 4.5 -> "4.50%". */
export function formatPercent(value: number): string {
  return `${(value || 0).toFixed(2)}%`;
}
