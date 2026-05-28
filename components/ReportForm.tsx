"use client";

// The editable data-entry surface. Owns no state itself — it receives the
// current ReportData and an onChange callback, and emits a fully updated copy
// on every edit so the parent can persist + recompute in real time.

import type {
  AccountLine,
  LiabilityLine,
  ReportData,
} from "@/types/report";

interface ReportFormProps {
  data: ReportData;
  onChange: (next: ReportData) => void;
}

/* ----------------------------- small inputs ----------------------------- */

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-[#0f2942] focus:ring-2 focus:ring-[#0f2942]/20";

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      className={inputClass}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

function NumberInput({
  value,
  onChange,
  step,
  prefix,
}: {
  value: number;
  onChange: (v: number) => void;
  step?: number;
  prefix?: string;
}) {
  return (
    <div className="relative">
      {prefix ? (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
          {prefix}
        </span>
      ) : null}
      <input
        type="number"
        step={step ?? 1}
        className={`${inputClass} tabular-nums ${prefix ? "pl-7" : ""}`}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
      />
    </div>
  );
}

function SectionCard({
  step,
  title,
  description,
  children,
}: {
  step: number;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm">
      <header className="flex items-start gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4">
        <span className="mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full bg-[#0f2942] text-sm font-bold text-white">
          {step}
        </span>
        <div>
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          {description ? (
            <p className="mt-0.5 text-xs text-slate-600">{description}</p>
          ) : null}
        </div>
      </header>
      <div className="space-y-4 p-5">{children}</div>
    </section>
  );
}

/* --------------------------- line-item editors -------------------------- */

let idCounter = 0;
function newId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

function AccountLinesEditor({
  lines,
  onChange,
  idPrefix,
}: {
  lines: AccountLine[];
  onChange: (next: AccountLine[]) => void;
  idPrefix: string;
}) {
  const update = (id: string, patch: Partial<AccountLine>) =>
    onChange(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const remove = (id: string) => onChange(lines.filter((l) => l.id !== id));
  const add = () =>
    onChange([...lines, { id: newId(idPrefix), label: "", balance: 0 }]);

  return (
    <div className="space-y-2">
      {lines.map((line) => (
        <div key={line.id} className="flex items-center gap-2">
          <input
            type="text"
            className={`${inputClass} flex-1`}
            placeholder="Account label"
            value={line.label}
            onChange={(e) => update(line.id, { label: e.target.value })}
          />
          <div className="relative w-40">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              $
            </span>
            <input
              type="number"
              className={`${inputClass} pl-7 tabular-nums`}
              value={Number.isFinite(line.balance) ? line.balance : 0}
              onChange={(e) =>
                update(line.id, {
                  balance: e.target.value === "" ? 0 : Number(e.target.value),
                })
              }
            />
          </div>
          <button
            type="button"
            onClick={() => remove(line.id)}
            aria-label="Remove account"
            className="rounded-lg border border-slate-300 px-2.5 py-2 text-sm text-slate-500 hover:bg-red-50 hover:text-red-600"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={add}
        className="text-sm font-semibold text-[#0f2942] hover:underline"
      >
        + Add account
      </button>
    </div>
  );
}

function LiabilitiesEditor({
  lines,
  onChange,
}: {
  lines: LiabilityLine[];
  onChange: (next: LiabilityLine[]) => void;
}) {
  const update = (id: string, patch: Partial<LiabilityLine>) =>
    onChange(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const remove = (id: string) => onChange(lines.filter((l) => l.id !== id));
  const add = () =>
    onChange([
      ...lines,
      { id: newId("lia"), label: "", interestRate: 0, balance: 0 },
    ]);

  return (
    <div className="space-y-2">
      {lines.map((line) => (
        <div key={line.id} className="flex items-center gap-2">
          <input
            type="text"
            className={`${inputClass} flex-1`}
            placeholder="Liability label"
            value={line.label}
            onChange={(e) => update(line.id, { label: e.target.value })}
          />
          <div className="relative w-24">
            <input
              type="number"
              step={0.01}
              className={`${inputClass} pr-6 tabular-nums`}
              value={Number.isFinite(line.interestRate) ? line.interestRate : 0}
              onChange={(e) =>
                update(line.id, {
                  interestRate:
                    e.target.value === "" ? 0 : Number(e.target.value),
                })
              }
            />
            <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              %
            </span>
          </div>
          <div className="relative w-36">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              $
            </span>
            <input
              type="number"
              className={`${inputClass} pl-7 tabular-nums`}
              value={Number.isFinite(line.balance) ? line.balance : 0}
              onChange={(e) =>
                update(line.id, {
                  balance: e.target.value === "" ? 0 : Number(e.target.value),
                })
              }
            />
          </div>
          <button
            type="button"
            onClick={() => remove(line.id)}
            aria-label="Remove liability"
            className="rounded-lg border border-slate-300 px-2.5 py-2 text-sm text-slate-500 hover:bg-red-50 hover:text-red-600"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={add}
        className="text-sm font-semibold text-[#0f2942] hover:underline"
      >
        + Add liability
      </button>
    </div>
  );
}

/* -------------------------------- form ---------------------------------- */

export default function ReportForm({ data, onChange }: ReportFormProps) {
  const setMeta = (patch: Partial<ReportData["meta"]>) =>
    onChange({ ...data, meta: { ...data.meta, ...patch } });
  const setSacs = (patch: Partial<ReportData["sacs"]>) =>
    onChange({ ...data, sacs: { ...data.sacs, ...patch } });
  const setTcc = (patch: Partial<ReportData["tcc"]>) =>
    onChange({ ...data, tcc: { ...data.tcc, ...patch } });

  return (
    <div className="space-y-6">
      {/* 1 — Client / report meta */}
      <SectionCard
        step={1}
        title="Client & Report Details"
        description="Who the report is for and the reporting period."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Client / Household Name">
            <TextInput
              value={data.meta.clientName}
              onChange={(v) => setMeta({ clientName: v })}
              placeholder="The Hartwell Family"
            />
          </Field>
          <Field label="Report Date">
            <input
              type="date"
              className={inputClass}
              value={data.meta.reportDate}
              onChange={(e) => setMeta({ reportDate: e.target.value })}
            />
          </Field>
          <Field label="Client 1 Name">
            <TextInput
              value={data.meta.client1Name}
              onChange={(v) => setMeta({ client1Name: v })}
            />
          </Field>
          <Field label="Client 2 Name">
            <TextInput
              value={data.meta.client2Name}
              onChange={(v) => setMeta({ client2Name: v })}
            />
          </Field>
        </div>
      </SectionCard>

      {/* 2 — SACS cash flow */}
      <SectionCard
        step={2}
        title="SACS — Cash Flow Inputs"
        description="Simple Automated Cash Flow System: monthly inflow, outflow, and private reserve."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Monthly Inflow">
            <NumberInput
              prefix="$"
              value={data.sacs.monthlyInflow}
              onChange={(v) => setSacs({ monthlyInflow: v })}
            />
          </Field>
          <Field label="Monthly Outflow">
            <NumberInput
              prefix="$"
              value={data.sacs.monthlyOutflow}
              onChange={(v) => setSacs({ monthlyOutflow: v })}
            />
          </Field>
          <Field label="Private Reserve Balance">
            <NumberInput
              prefix="$"
              value={data.sacs.privateReserveBalance}
              onChange={(v) => setSacs({ privateReserveBalance: v })}
            />
          </Field>
          <Field label="Private Reserve Target">
            <NumberInput
              prefix="$"
              value={data.sacs.privateReserveTarget}
              onChange={(v) => setSacs({ privateReserveTarget: v })}
            />
          </Field>
        </div>
      </SectionCard>

      {/* 3 — TCC asset accounts */}
      <SectionCard
        step={3}
        title="TCC — Asset Accounts"
        description="Total Client Chart: retirement and non-retirement balances."
      >
        <Field label={`${data.meta.client1Name || "Client 1"} — Retirement Accounts`}>
          <AccountLinesEditor
            idPrefix="c1"
            lines={data.tcc.client1RetirementAccounts}
            onChange={(next) => setTcc({ client1RetirementAccounts: next })}
          />
        </Field>

        <Field label={`${data.meta.client2Name || "Client 2"} — Retirement Accounts`}>
          <AccountLinesEditor
            idPrefix="c2"
            lines={data.tcc.client2RetirementAccounts}
            onChange={(next) => setTcc({ client2RetirementAccounts: next })}
          />
        </Field>

        <Field label="Non-Retirement Accounts (excludes trust/home)">
          <AccountLinesEditor
            idPrefix="nr"
            lines={data.tcc.nonRetirementAccounts}
            onChange={(next) => setTcc({ nonRetirementAccounts: next })}
          />
        </Field>
      </SectionCard>

      {/* 4 — Trust & liabilities (tracked separately from the totals above) */}
      <SectionCard
        step={4}
        title="Trust & Liabilities"
        description="Tracked separately: trust/home is excluded from the Non-Retirement total (but included in net worth); liabilities are never subtracted from net worth."
      >
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Trust / Primary Home (tracked separately)
          </span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_180px]">
            <TextInput
              value={data.tcc.trust.propertyAddress}
              onChange={(v) =>
                setTcc({ trust: { ...data.tcc.trust, propertyAddress: v } })
              }
              placeholder="Property address"
            />
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                $
              </span>
              <input
                type="number"
                className={`${inputClass} pl-7 tabular-nums`}
                value={
                  Number.isFinite(data.tcc.trust.value)
                    ? data.tcc.trust.value
                    : 0
                }
                onChange={(e) =>
                  setTcc({
                    trust: {
                      ...data.tcc.trust,
                      value:
                        e.target.value === "" ? 0 : Number(e.target.value),
                    },
                  })
                }
              />
            </div>
          </div>
        </div>

        <Field label="Liabilities (shown separately — never subtracted)">
          <LiabilitiesEditor
            lines={data.tcc.liabilities}
            onChange={(next) => setTcc({ liabilities: next })}
          />
        </Field>
      </SectionCard>
    </div>
  );
}
