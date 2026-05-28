// Domain types for the AW Client Report Portal demo.
// Mirrors the PRD: client/report meta, SACS inputs, and TCC inputs.

/** A single balance line item (e.g. a retirement or non-retirement account). */
export interface AccountLine {
  id: string;
  label: string;
  balance: number;
}

/** A single liability. Displayed separately and never subtracted from net worth. */
export interface LiabilityLine {
  id: string;
  label: string;
  interestRate: number; // stored as a percent, e.g. 4.5 means 4.5%
  balance: number;
}

/** Trust / primary home. Tracked separately from non-retirement accounts. */
export interface TrustInfo {
  propertyAddress: string;
  value: number;
}

/** Editable client / report header fields. */
export interface ReportMeta {
  clientName: string;
  reportDate: string;
  client1Name: string;
  client2Name: string;
}

/** SACS = Simple Automated Cash Flow System inputs. */
export interface SacsInputs {
  monthlyInflow: number;
  monthlyOutflow: number;
  privateReserveBalance: number;
  privateReserveTarget: number;
}

/** TCC = Total Client Chart / net-worth inputs. */
export interface TccInputs {
  client1RetirementAccounts: AccountLine[];
  client2RetirementAccounts: AccountLine[];
  nonRetirementAccounts: AccountLine[];
  trust: TrustInfo;
  liabilities: LiabilityLine[];
}

/** The complete editable report state. */
export interface ReportData {
  meta: ReportMeta;
  sacs: SacsInputs;
  tcc: TccInputs;
}
