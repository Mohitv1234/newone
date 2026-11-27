import React, { useState } from "react";
import { CheckCircle2, FileText, X } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useFinCore } from "../context/FinCoreContext";
import { formatINR } from "../utils/formatters";

export function DisputeDetailsView() {
  const {
    disputes,
    selectedDisputeId,
    setSelectedDisputeId,
    submitDisputeResolution,
  } = useFinCore();

  const activeCase =
    disputes.find((d) => d.id === selectedDisputeId) || disputes[0];
  const [outcomeType, setOutcomeType] = useState("Full Refund (Credit Reversal)");
  const [notes, setNotes] = useState("");
  const [evidenceOpen, setEvidenceOpen] = useState(false);

  const handleSubmit = () => {
    submitDisputeResolution(activeCase.id, outcomeType, notes);
    setNotes("");
  };

  return (
    <AppShell
      breadcrumbParent="Dispute Management"
      breadcrumbCurrent={activeCase.id}
      pageTitle="Dispute Case Details"
      topbarRight={
        <span className="hidden xl:inline-flex items-center px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container text-[12px] font-semibold">
          {activeCase.tatRemaining}
        </span>
      }
    >
      <main className="flex-1 p-4 sm:p-6 flex flex-col gap-6 max-w-7xl w-full mx-auto">
        {/* Case Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {disputes.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedDisputeId(d.id)}
              className={`px-3 py-1.5 rounded-lg border text-[12px] font-medium transition-colors flex items-center gap-2 ${
                d.id === activeCase.id
                  ? "bg-sidebar text-on-sidebar border-sidebar"
                  : "bg-surface-card text-ink border-border hover:bg-surface-low"
              }`}
            >
              <span className="font-mono">{d.id}</span>
              <span>· {d.customerName}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  d.status === "Under Investigation"
                    ? "bg-teal-container text-on-teal-container"
                    : d.status === "Rejected"
                    ? "bg-error-container text-on-error-container"
                    : "bg-success-container text-on-success-container"
                }`}
              >
                {d.status}
              </span>
            </button>
          ))}
        </div>

        {/* Case Header */}
        <section className="bg-surface-card border border-border rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[13px] font-medium text-ink">
                {activeCase.id}
              </span>
              <span
                className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                  activeCase.status === "Under Investigation"
                    ? "text-on-teal-container bg-teal-container"
                    : activeCase.status === "Rejected"
                    ? "text-on-error-container bg-error-container"
                    : "text-on-success-container bg-success-container"
                }`}
              >
                {activeCase.status}
              </span>
              <span className="text-[12px] font-semibold text-ink-muted bg-surface-muted px-2.5 py-0.5 rounded-full">
                {activeCase.category}
              </span>
            </div>
            <h2 className="font-headline text-[20px] font-semibold text-ink">
              Customer: {activeCase.customerName} (Cust ID {activeCase.customerId})
            </h2>
            <p className="text-[13px] text-ink-muted">{activeCase.description}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-[12px] font-medium text-ink-muted">
              Disputed Amount
            </span>
            <p className="font-mono text-[30px] sm:text-[34px] font-bold tracking-[-0.5px] text-ink tabular-nums">
              {formatINR(activeCase.amount)}
            </p>
          </div>
        </section>

        {/* Split Grid */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 flex flex-col gap-6">
            <div className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
              <h3 className="font-headline text-[17px] font-semibold text-ink">
                Transaction &amp; Evidence
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-border">
                <div>
                  <p className="text-[12px] font-medium text-ink-muted">Original TXN ID</p>
                  <p className="font-mono text-[13px] font-medium text-ink mt-1">
                    {activeCase.originalTxnId}
                  </p>
                </div>
                <div>
                  <p className="text-[12px] font-medium text-ink-muted">
                    NPCI Recon Status
                  </p>
                  <p className="text-[13px] font-semibold text-on-warning-container mt-1">
                    {activeCase.npciStatus}
                  </p>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-surface-low border border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-[13px] font-semibold text-ink">
                      {activeCase.evidenceName}
                    </p>
                    <p className="font-mono text-[12px] text-ink-muted">
                      {activeCase.evidenceSource}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEvidenceOpen(true)}
                  className="text-[13px] font-semibold text-primary hover:underline"
                >
                  View
                </button>
              </div>
            </div>

            <div className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
              <h3 className="font-headline text-[17px] font-semibold text-ink">
                Case Timeline
              </h3>
              <ol className="flex flex-col gap-3">
                {activeCase.timeline.map((t, i) => (
                  <li key={i} className="flex items-center gap-2.5">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        t.state === "rejected" ? "text-error" : "text-success"
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[13px] font-semibold text-ink">{t.label}</p>
                      <p className="font-mono text-[12px] text-ink-muted">{t.timestamp}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Resolution Panel */}
          <aside className="xl:col-span-4 bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
            <h3 className="font-headline text-[17px] font-semibold text-ink">
              Resolution Decision
            </h3>

            {activeCase.status !== "Under Investigation" ? (
              <div className="p-3.5 rounded-lg bg-surface-low border border-border flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-ink">
                  Outcome: {activeCase.outcomeType || activeCase.status}
                </span>
                {activeCase.resolutionNotes && (
                  <p className="text-[12px] text-ink-muted">{activeCase.resolutionNotes}</p>
                )}
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="disp-outcome"
                    className="text-[12px] font-medium text-ink-muted"
                  >
                    Outcome Type
                  </label>
                  <select
                    id="disp-outcome"
                    value={outcomeType}
                    onChange={(e) => setOutcomeType(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface-card px-3 py-2 text-[13px] text-ink"
                  >
                    <option>Full Refund (Credit Reversal)</option>
                    <option>Chargeback Raised with NPCI</option>
                    <option>Reject Claim</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="disp-notes"
                    className="text-[12px] font-medium text-ink-muted"
                  >
                    Investigation Notes
                  </label>
                  <textarea
                    id="disp-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Confirmed NPCI timeout; eligible for T+1 auto-reversal..."
                    className="w-full rounded-lg border border-border bg-surface-card p-2.5 text-[13px] text-ink"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Submit resolution</span>
                </button>
              </>
            )}
          </aside>
        </section>
      </main>

      {evidenceOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-surface-card border border-border rounded-xl max-w-lg w-full p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h4 className="font-headline text-[16px] font-semibold text-ink">
                {activeCase.evidenceName}
              </h4>
              <button
                type="button"
                onClick={() => setEvidenceOpen(false)}
                className="p-1 rounded-lg text-ink-muted hover:bg-surface-low"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 rounded-lg bg-surface-low border border-border font-mono text-[12px] text-ink-muted flex flex-col gap-2">
              <p className="text-ink font-semibold">NPCI DISPUTE EVIDENCE PACKET</p>
              <p>Dispute ID: {activeCase.id}</p>
              <p>Original TXN: {activeCase.originalTxnId}</p>
              <p>Customer: {activeCase.customerName} ({activeCase.customerId})</p>
              <p>Disputed Debit: {formatINR(activeCase.amount)}</p>
              <p>Status: {activeCase.npciStatus}</p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setEvidenceOpen(false)}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-[13px] font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
