import React, { useState } from "react";
import { Play, Upload } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useFinCore } from "../context/FinCoreContext";
import { formatINR } from "../utils/formatters";

export function ReconciliationView() {
  const { reconRecords, runAutoMatch, resolveReconRecord, navigate } = useFinCore();
  const [selectedUtr, setSelectedUtr] = useState<string>("UTR-908214");

  const activeRecord =
    reconRecords.find((r) => r.utr === selectedUtr) || reconRecords[0];

  const mismatchCount = reconRecords.filter((r) => r.status === "Mismatch").length + 2;
  const missingCount = reconRecords.filter((r) => r.status === "Unmatched").length + 1;
  const matchedTotal = 4752 + reconRecords.filter((r) => r.status === "Matched").length - 1;

  return (
    <AppShell
      breadcrumbParent="Reconciliation"
      breadcrumbCurrent="JOB-2026-1126"
      pageTitle="Reconciliation Results & Exceptions"
      topbarRight={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("import-transactions")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-card text-ink border border-border hover:bg-surface-low text-[13px] font-semibold whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>Import CSV</span>
          </button>
          <button
            type="button"
            onClick={runAutoMatch}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            <span>Run auto-match</span>
          </button>
        </div>
      }
    >
      <main className="flex-1 p-4 sm:p-6 flex flex-col gap-6 max-w-7xl w-full mx-auto">
        {/* 4 Recon KPI Cards */}
        <section
          aria-label="Reconciliation summary"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
        >
          <article className="h-full bg-surface-card border border-border rounded-xl p-5 flex flex-col justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-muted">Total Processed</span>
            <p className="font-headline text-[26px] font-bold text-ink tabular-nums">
              4,820
            </p>
            <span className="font-mono text-[12px] text-ink-muted tabular-nums">
              NPCI + Razorpay + CBS
            </span>
          </article>

          <article className="h-full bg-surface-card border border-border rounded-xl p-5 flex flex-col justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-muted">Matched Records</span>
            <p className="font-headline text-[26px] font-bold text-on-success-container tabular-nums">
              {matchedTotal.toLocaleString("en-IN")}
            </p>
            <span className="text-[12px] font-semibold text-on-success-container bg-success-container px-2.5 py-0.5 rounded-full self-start tabular-nums">
              {((matchedTotal / 4820) * 100).toFixed(1)}% rate
            </span>
          </article>

          <article className="h-full bg-surface-card border border-border rounded-xl p-5 flex flex-col justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-muted">Amount Mismatches</span>
            <p className="font-headline text-[26px] font-bold text-on-warning-container tabular-nums">
              {mismatchCount}
            </p>
            <span className="font-mono text-[12px] text-ink-muted tabular-nums">
              ₹18,450.00 delta
            </span>
          </article>

          <article className="h-full bg-surface-card border border-border rounded-xl p-5 flex flex-col justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-muted">Missing in Provider</span>
            <p className="font-headline text-[26px] font-bold text-error tabular-nums">
              {missingCount}
            </p>
            <span className="font-mono text-[12px] text-ink-muted tabular-nums">
              ₹1,42,000.00 open
            </span>
          </article>
        </section>

        {/* Side-by-Side Comparison & Exception Resolution */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[17px] font-semibold text-ink">
                Internal Bank vs. Provider Records
              </h2>
              <span className="font-mono text-[12px] text-ink-muted">
                Showing {reconRecords.length} active items
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-low border-y border-border">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                      UTR / Ref
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted text-right">
                      Bank CBS
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted text-right">
                      Provider
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {reconRecords.map((rec) => {
                    const isSelected = rec.utr === activeRecord.utr;
                    return (
                      <tr
                        key={rec.utr}
                        onClick={() => setSelectedUtr(rec.utr)}
                        className={`cursor-pointer transition-colors ${
                          rec.status === "Unmatched"
                            ? "bg-error-container/20"
                            : rec.status === "Mismatch"
                            ? "bg-warning-container/20"
                            : ""
                        } ${isSelected ? "ring-1 ring-inset ring-primary/40" : ""}`}
                      >
                        <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-ink">
                          {rec.utr}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-[13px] font-medium text-ink tabular-nums">
                          {formatINR(rec.cbsAmount)}
                        </td>
                        <td
                          className={`px-4 py-3.5 text-right font-mono text-[13px] font-medium tabular-nums ${
                            rec.providerAmount === null
                              ? "text-error"
                              : rec.providerAmount !== rec.cbsAmount
                              ? "text-on-warning-container"
                              : "text-ink"
                          }`}
                        >
                          {rec.providerAmount === null
                            ? "Missing"
                            : formatINR(rec.providerAmount)}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                              rec.status === "Unmatched" || rec.status === "Escalated"
                                ? "bg-error-container text-on-error-container"
                                : rec.status === "Mismatch"
                                ? "bg-warning-container text-on-warning-container"
                                : rec.status === "Assigned"
                                ? "bg-teal-container text-on-teal-container"
                                : "bg-success-container text-on-success-container"
                            }`}
                          >
                            {rec.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedUtr(rec.utr);
                            }}
                            className="text-[13px] font-semibold text-primary hover:underline"
                          >
                            {rec.status === "Matched" ? "View" : "Inspect"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Exception Detail Panel */}
          <aside className="xl:col-span-4 bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[17px] font-semibold text-ink">
                Exception Detail
              </h2>
              <span className="font-mono text-[12px] text-error">{activeRecord.utr}</span>
            </div>
            <div className="p-4 rounded-lg bg-surface-low border border-border flex flex-col gap-1.5">
              <p className="text-[12px] font-medium text-ink-muted">Discrepancy Summary</p>
              <p className="text-[13px] text-ink">{activeRecord.discrepancySummary}</p>
              {activeRecord.assignedOfficer && (
                <p className="font-mono text-[11px] text-primary mt-1">
                  Assigned to: {activeRecord.assignedOfficer}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => resolveReconRecord(activeRecord.utr, "Assigned")}
                className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold"
              >
                Assign to officer
              </button>
              <button
                type="button"
                onClick={() => resolveReconRecord(activeRecord.utr, "Escalated")}
                className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-surface-card text-ink border border-border hover:bg-surface-low text-[13px] font-semibold"
              >
                Escalate to provider
              </button>
            </div>
          </aside>
        </section>
      </main>
    </AppShell>
  );
}
