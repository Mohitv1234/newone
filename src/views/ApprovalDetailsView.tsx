import React, { useState } from "react";
import {
  CheckCircle2,
  Clock,
  FileText,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useFinCore } from "../context/FinCoreContext";
import { formatINR } from "../utils/formatters";

export function ApprovalDetailsView() {
  const {
    approvals,
    selectedApprovalId,
    currentUser,
    approveOrRejectRequest,
    navigate,
  } = useFinCore();

  const request =
    approvals.find((a) => a.id === selectedApprovalId) || approvals[0];

  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewDocOpen, setPreviewDocOpen] = useState(false);

  const isSameAsMaker = request.makerId === currentUser.id;
  const isFinalized =
    request.status === "Approved" || request.status === "Rejected";

  const handleDecision = (decision: "Approved" | "Rejected") => {
    setErrorMsg(null);
    const res = approveOrRejectRequest(request.id, decision, notes);
    if (!res.ok) {
      setErrorMsg(res.error || "Unable to complete action.");
    } else {
      setNotes("");
    }
  };

  return (
    <AppShell
      breadcrumbParent="Approvals & Requests"
      breadcrumbCurrent={request.id}
      pageTitle="Approval Details"
      topbarRight={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("approvals")}
            className="text-[12px] font-semibold text-primary hover:underline px-2 py-1"
          >
            ← Back to Queue
          </button>
          <span className="hidden xl:inline-flex items-center px-2.5 py-1 rounded-full bg-success-container text-on-success-container text-[12px] font-semibold">
            PROD-CORE-SYNC
          </span>
        </div>
      }
    >
      <main className="flex-1 p-4 sm:p-6 flex flex-col gap-6 max-w-7xl w-full mx-auto">
        {/* Request Summary Header Banner */}
        <section className="bg-surface-card border border-border rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[13px] font-medium text-ink">
                {request.id}
              </span>
              <span
                className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                  request.status === "Approved"
                    ? "bg-success-container text-on-success-container"
                    : request.status === "Rejected"
                    ? "bg-error-container text-on-error-container"
                    : "bg-warning-container text-on-warning-container"
                }`}
              >
                {request.status === "Pending" ? "Pending Checker" : request.status}
              </span>
              <span className="text-[12px] font-semibold text-on-teal-container bg-teal-container px-2.5 py-0.5 rounded-full">
                {request.priority} Value {request.rail}
              </span>
            </div>
            <h2 className="font-headline text-[20px] font-semibold text-ink">
              Vendor Settlement — {request.beneficiaryName}
            </h2>
            <p className="text-[13px] text-ink-muted">
              Submitted by {request.makerName} (Maker · Emp #{request.makerId}) on{" "}
              {request.submittedAt}
            </p>
          </div>

          <div className="flex flex-col items-end gap-1">
            <span className="text-[12px] font-medium text-ink-muted">Transfer Amount</span>
            <p className="font-mono text-[30px] sm:text-[34px] font-bold tracking-[-0.5px] text-ink tabular-nums">
              {formatINR(request.amount)}
            </p>
          </div>
        </section>

        {/* Maker-Checker Separation Notice */}
        <div
          className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
            isSameAsMaker
              ? "bg-error-container/50 border-error-container text-on-error-container"
              : "bg-teal-container/50 border-teal-container text-on-teal-container"
          }`}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
            <p className="text-[13px]">
              {isSameAsMaker
                ? `Dual-Control Guard: Active operator (${currentUser.name}) is the Maker of ${request.id}. Switch operator in the top right to authorize.`
                : `Maker–Checker separation enforced: Checker (${currentUser.name}) is distinct from Maker (${request.makerName}).`}
            </p>
          </div>
          <span className="font-mono text-[12px] font-semibold">
            {isSameAsMaker ? "DUAL-CONTROL HOLD" : "DUAL-CONTROL PASS"}
          </span>
        </div>

        {/* Split Details (8 cols left + 4 cols right) */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 8 cols */}
          <div className="xl:col-span-8 flex flex-col gap-6">
            <div className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
              <h3 className="font-headline text-[17px] font-semibold text-ink">
                Payment Instruction Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-border">
                <div>
                  <p className="text-[12px] font-medium text-ink-muted">Source Account</p>
                  <p className="font-mono text-[13px] font-medium text-ink mt-1">
                    {request.sourceAccount}
                  </p>
                </div>
                <div>
                  <p className="text-[12px] font-medium text-ink-muted">
                    Beneficiary Account &amp; IFSC
                  </p>
                  <p className="font-mono text-[13px] font-medium text-ink mt-1">
                    {request.beneficiaryAccountIfsc}
                  </p>
                </div>
                <div>
                  <p className="text-[12px] font-medium text-ink-muted">
                    Transaction Reference
                  </p>
                  <p className="font-mono text-[13px] font-medium text-ink mt-1">
                    {request.txReference}
                  </p>
                </div>
                <div>
                  <p className="text-[12px] font-medium text-ink-muted">Purpose Code</p>
                  <p className="text-[13px] text-ink mt-1">{request.purpose}</p>
                </div>
              </div>
            </div>

            {/* Risk Engine Assessment */}
            <div className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-headline text-[17px] font-semibold text-ink">
                  Risk Engine Pre-Check
                </h3>
                <span className="text-[12px] font-semibold text-on-success-container bg-success-container px-2.5 py-0.5 rounded-full tabular-nums">
                  Score: {request.riskScore} / 100 ({request.riskLabel})
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-3 rounded-lg bg-surface-low border border-border">
                  <p className="text-[12px] font-medium text-ink-muted">Sanctions &amp; AML</p>
                  <p className="text-[13px] font-semibold text-on-success-container mt-1">
                    {request.sanctionsStatus}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-surface-low border border-border">
                  <p className="text-[12px] font-medium text-ink-muted">
                    Beneficiary History
                  </p>
                  <p className="text-[13px] font-semibold text-ink mt-1">
                    {request.beneficiaryHistory}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-surface-low border border-border">
                  <p className="text-[12px] font-medium text-ink-muted">
                    Daily Limit Check
                  </p>
                  <p className="text-[13px] font-semibold text-ink mt-1">
                    {request.dailyLimitNote}
                  </p>
                </div>
              </div>
            </div>

            {/* Supporting Documents */}
            <div className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-3">
              <h3 className="font-headline text-[17px] font-semibold text-ink">
                Supporting Documents
              </h3>
              <div className="flex items-center justify-between p-3 rounded-lg bg-surface-low border border-border">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-[13px] font-semibold text-ink">
                      {request.documentName}
                    </p>
                    <p className="font-mono text-[12px] text-ink-muted">
                      {request.documentSize} · Verified by Maker
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewDocOpen(true)}
                  className="text-[13px] font-semibold text-primary hover:underline"
                >
                  Preview
                </button>
              </div>
            </div>
          </div>

          {/* Right 4 cols: Checker Decision & Timeline */}
          <div className="xl:col-span-4 flex flex-col gap-6">
            <div className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
              <h3 className="font-headline text-[17px] font-semibold text-ink">
                Checker Decision
              </h3>

              {isFinalized ? (
                <div className="p-3.5 rounded-lg bg-surface-low border border-border flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-ink">
                    Decision Recorded: {request.status}
                  </span>
                  <p className="text-[12px] text-ink-muted">
                    By {request.checkerName || currentUser.name}
                  </p>
                  {request.checkerNotes && (
                    <p className="text-[12px] text-ink italic mt-1">
                      “{request.checkerNotes}”
                    </p>
                  )}
                </div>
              ) : (
                <>
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="checker-notes"
                      className="text-[12px] font-medium text-ink-muted"
                    >
                      Review Comments (Required for audit trail)
                    </label>
                    <textarea
                      id="checker-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Verify invoice and approve RTGS release..."
                      className="w-full rounded-lg border border-border bg-surface-card p-2.5 text-[13px] text-ink focus:border-primary focus:outline-none"
                    />
                  </div>
                  {errorMsg && (
                    <p className="text-[12px] font-medium text-on-error-container bg-error-container px-3 py-2 rounded-lg">
                      {errorMsg}
                    </p>
                  )}
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleDecision("Approved")}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container transition-colors text-[13px] font-semibold"
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision("Rejected")}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-error-container text-on-error-container hover:bg-error hover:text-white transition-colors text-[13px] font-semibold"
                    >
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Reject</span>
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
              <h3 className="font-headline text-[17px] font-semibold text-ink">
                Approval Timeline
              </h3>
              <ol className="flex flex-col gap-3">
                {request.timeline.map((step, index) => (
                  <li key={index} className="flex items-center gap-2.5">
                    {step.state === "completed" ? (
                      <CheckCircle2
                        className="w-4 h-4 text-success shrink-0"
                        aria-hidden="true"
                      />
                    ) : step.state === "rejected" ? (
                      <XCircle
                        className="w-4 h-4 text-error shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Clock
                        className="w-4 h-4 text-warning shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <p className="text-[13px] font-semibold text-ink">{step.label}</p>
                      <p className="font-mono text-[12px] text-ink-muted">
                        {step.timestamp}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      </main>

      {/* Document Preview Modal */}
      {previewDocOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-surface-card border border-border rounded-xl max-w-lg w-full p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                <h4 className="font-headline text-[16px] font-semibold text-ink">
                  {request.documentName}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDocOpen(false)}
                className="p-1 rounded-lg text-ink-muted hover:bg-surface-low"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 rounded-lg bg-surface-low border border-border font-mono text-[12px] text-ink-muted flex flex-col gap-2">
              <p className="text-ink font-semibold">SAHYADRI CO-OP BANK — MANDATE VERIFICATION</p>
              <p>Reference: {request.txReference}</p>
              <p>Beneficiary: {request.beneficiaryName}</p>
              <p>Account &amp; IFSC: {request.beneficiaryAccountIfsc}</p>
              <p>Invoice / Purpose: {request.purpose}</p>
              <p>Amount: {formatINR(request.amount)}</p>
              <p className="text-success">Checksum Verified · Maker SHA-256 Signed</p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewDocOpen(false)}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-[13px] font-semibold"
              >
                Close preview
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
