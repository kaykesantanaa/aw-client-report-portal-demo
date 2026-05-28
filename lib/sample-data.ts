// Realistic-but-fictional sample data so the demo opens fully populated.
// Used as the initial state and by the "Load Sample Data" / "Reset" action.

import type { ReportData } from "@/types/report";

export function createSampleData(): ReportData {
  return {
    meta: {
      clientName: "The Hartwell Family",
      reportDate: "2026-03-31",
      client1Name: "Robert Hartwell",
      client2Name: "Susan Hartwell",
    },
    sacs: {
      monthlyInflow: 24500,
      monthlyOutflow: 18200,
      privateReserveBalance: 145000,
      privateReserveTarget: 120000,
    },
    tcc: {
      client1RetirementAccounts: [
        { id: "c1-401k", label: "401(k) — Fidelity", balance: 612000 },
        { id: "c1-ira", label: "Rollover IRA — Schwab", balance: 248000 },
      ],
      client2RetirementAccounts: [
        { id: "c2-403b", label: "403(b) — Vanguard", balance: 421500 },
        { id: "c2-roth", label: "Roth IRA — Schwab", balance: 132000 },
      ],
      nonRetirementAccounts: [
        { id: "nr-joint", label: "Joint Brokerage — Schwab", balance: 388000 },
        { id: "nr-savings", label: "High-Yield Savings", balance: 96000 },
      ],
      trust: {
        propertyAddress: "412 Lakeshore Drive, Naperville, IL 60540",
        value: 925000,
      },
      liabilities: [
        {
          id: "lia-mortgage",
          label: "Primary Mortgage",
          interestRate: 3.25,
          balance: 284000,
        },
        {
          id: "lia-auto",
          label: "Auto Loan",
          interestRate: 5.9,
          balance: 31500,
        },
      ],
    },
  };
}
