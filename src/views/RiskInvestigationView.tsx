import React, { useState } from "react";
import { AlertOctagon, CheckCircle2 } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useFinCore } from "../context/FinCoreContext";
import { formatINR } from "../utils/formatters";

export function RiskInvestigationView() {
  const {
    riskAlerts,
    selectedRiskId,
    setSelectedRiskId,
    resolveRiskAlert,
    navigate,
  } = useFinCore();

  const alert = riskAlerts.find((r) => r.id === selectedRiskId) || riskAlerts[0];
  const [notes, setNotes] = useState("");

  const handleResolution = (action: "Escalated" | "Resolved") => {
    resolveRiskAlert(alert.id, action, notes);
    setNotes("");
  };

  return (
    <AppShell
      breadcrumbParent="Transaction Risk"
      breadcrumbCurrent={alert.id}
      pageTitle="Risk Investigation"
      topbarRight={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("risk-rules")}
            className="text-[12px] font-semibold text-primary hover:underline px-2 py-1"
          >
            Risk Rules →
          </button>
          <span className="hidden xl:inline-flex items-center px-2.5 py-1 rounded-full bg-success-container text-on-success-container text-[12px] font-semibold">
            PROD-CORE-SYNC
          </span>
        </div>
      }
    >
      <main className="flex-1 p-4 sm:p-6 flex flex-col gap-6 max-w-7xl w-full mx-auto">
        {/* Active Alert Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {riskAlerts.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedRiskId(item.id)}
              className={`px-3 py-1.5 rounded-lg border text-[12px] font-medium transition-colors flex items-center gap-2 ${
                item.id === alert.id
                  ? "bg-sidebar text-on-sidebar border-sidebar"
                  : "bg-surface-card text-ink border-border hover:bg-surface-low"
              }`}
            >
              <span className="font-mono">{item.id}</span>
              <span>· {item.customerName}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  item.status === "Resolved"
                    ? "bg-success-container text-on-success-container"
                    : item.status === "Escalated"
                    ? "bg-error-container text-on-error-container"
                    : "bg-warning-container text-on-warning-container"
                }`}
              >
                {item.status}
              </span>
            </button>
          ))}
        </div>

        {/* Alert Header Card */}
        <section className="bg-surface-card border border-error-container rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[13px] font-medium text-ink">
                {alert.id}
              </span>
              <span className="text-[12px] font-semibold text-on-error-container bg-error-container px-2.5 py-0.5 rounded-full tabular-nums">
                {alert.severity} · Score {alert.score}/100
              </span>
              <span
                className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                  alert.status === "Resolved"
                    ? "bg-success-container text-on-success-container"
                    : alert.status === "Escalated"
                    ? "bg-error-container text-on-error-container"
                    : "bg-warning-container text-on-warning-container"
                }`}
              >
                {alert.status}
              </span>
            </div>
            <h2 className="font-headline text-[20px] font-semibold text-ink">
              {alert.title}
            </h2>
            <p className="text-[13px] text-ink-muted">
              Customer: {alert.customerName} · A/C {alert.accountCode} · Flagged{" "}
              {alert.flaggedAt}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-[12px] font-medium text-ink-muted">
              Flagged Exposure
            </span>
            <p className="font-mono text-[30px] sm:text-[34px] font-bold tracking-[-0.5px] text-error tabular-nums">
              {formatINR(alert.exposureAmount)}
            </p>
          </div>
        </section>

        {/* Investigation Grid */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 8 cols */}
          <div className="xl:col-span-8 flex flex-col gap-6">
            <div className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-headline text-[17px] font-semibold text-ink">
                  Triggered Risk Rules
                </h3>
                <button
                  type="button"
                  onClick={() => navigate("risk-rules")}
                  className="text-[13px] font-semibold text-primary hover:underline"
                >
                  Configure rules →
                </button>
              </div>
              <div className="flex flex-col gap-2.5">
                {alert.triggers.map((trig) => (
                  <div
                    key={trig.ruleId}
                    className={`p-4 rounded-lg border flex items-center justify-between gap-4 ${
                      trig.tone === "error"
                        ? "bg-error-container/30 border-error-container"
                        : "bg-warning-container/30 border-warning-container"
                    }`}
                  >
                    <div>
                      <p className="text-[14px] font-semibold text-ink">
                        {trig.title}
                      </p>
                      <p className="text-[13px] text-ink-muted">{trig.detail}</p>
                    </div>
                    <span
                      className={`font-mono text-[13px] font-medium tabular-nums shrink-0 ${
                        trig.tone === "error" ? "text-error" : "text-warning"
                      }`}
                    >
                      +{trig.points} pts
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
              <h3 className="font-headline text-[17px] font-semibold text-ink">
                Recent Customer Transfers
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-low border-y border-border">
                    <tr>
                      <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                        TXN ID
                      </th>
                      <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                        Time
                      </th>
                      <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                        Beneficiary IFSC
                      </th>
                      <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted text-right">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {alert.recentTransfers.map((tx) => (
                      <tr key={tx.txnId}>
                        <td className="px-4 py-2.5 font-mono text-[13px] font-medium text-ink">
                          {tx.txnId}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[12px] text-ink-muted tabular-nums">
                          {tx.time}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[12px] text-ink">
                          {tx.beneficiaryIfsc}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-[13px] font-medium text-ink tabular-nums">
                          {formatINR(tx.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right 4 cols: Analyst Resolution */}
          <div className="xl:col-span-4 bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
            <h3 className="font-headline text-[17px] font-semibold text-ink">
              Analyst Resolution
            </h3>
            {alert.status !== "Hold Active" ? (
              <div className="p-3.5 rounded-lg bg-surface-low border border-border flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-ink">
                  Case Status: {alert.status}
                </span>
                {alert.resolutionNotes && (
                  <p className="text-[12px] text-ink-muted">{alert.resolutionNotes}</p>
                )}
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="risk-notes"
                    className="text-[12px] font-medium text-ink-muted"
                  >
                    Investigation Findings
                  </label>
                  <textarea
                    id="risk-notes"
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Document customer callback verification or STR escalation rationale..."
                    className="w-full rounded-lg border border-border bg-surface-card p-2.5 text-[13px] text-ink focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleResolution("Escalated")}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-error text-white hover:opacity-90 transition-opacity text-[13px] font-semibold"
                  >
                    <AlertOctagon className="w-4 h-4" aria-hidden="true" />
                    <span>Escalate to Compliance</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResolution("Resolved")}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container transition-colors text-[13px] font-semibold"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Mark legitimate &amp; resolve</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
