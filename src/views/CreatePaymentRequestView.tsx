import React, { useRef, useState } from "react";
import { CloudUpload, Send } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useFinCore } from "../context/FinCoreContext";
import { parseINRInput } from "../utils/formatters";

export function CreatePaymentRequestView() {
  const { createPaymentRequest, navigate } = useFinCore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [requestType, setRequestType] = useState("RTGS Corporate Settlement");
  const [txReference, setTxReference] = useState("RTGS-IN-20261126-8854");
  const [sourceAccount, setSourceAccount] = useState("SAHYADRI-CA-00481920");
  const [beneficiaryAccountIfsc, setBeneficiaryAccountIfsc] = useState(
    "50200048192011 • HDFC0001923"
  );
  const [amountInput, setAmountInput] = useState("₹5,00,000.00");
  const [purpose, setPurpose] = useState("Trade Invoice Settlement (#INV-9940)");
  const [documentName, setDocumentName] = useState("Kaveri_Agro_Invoice_9940.pdf");
  const [error, setError] = useState<string | null>(null);

  const submitForm = (asDraft: boolean) => {
    setError(null);
    const parsedAmount = parseINRInput(amountInput);
    if (!txReference.trim() || !sourceAccount.trim() || !beneficiaryAccountIfsc.trim() || !purpose.trim()) {
      setError("Please fill in all required payment instruction fields.");
      return;
    }
    if (parsedAmount <= 0) {
      setError("Enter a valid INR transfer amount greater than zero.");
      return;
    }
    const created = createPaymentRequest(
      {
        requestType,
        txReference,
        sourceAccount,
        beneficiaryAccountIfsc,
        amount: parsedAmount,
        purpose,
        documentName,
      },
      asDraft
    );
    navigate(asDraft ? "approvals" : "approval-details", created.id);
  };

  return (
    <AppShell
      breadcrumbParent="Approvals & Requests"
      breadcrumbCurrent="New Request"
      pageTitle="Create Payment Request"
    >
      <main className="flex-1 p-4 sm:p-6 max-w-4xl w-full mx-auto">
        <form
          className="bg-surface-card border border-border rounded-xl p-6 sm:p-8 flex flex-col gap-6"
          onSubmit={(e) => {
            e.preventDefault();
            submitForm(false);
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-border">
            <div>
              <h2 className="font-headline text-[20px] font-semibold text-ink">
                Payment Instruction
              </h2>
              <p className="text-[13px] text-ink-muted">
                Requests above ₹1,00,000 require Checker authorization before CBS release.
              </p>
            </div>
            <span className="text-[12px] font-semibold bg-teal-container text-on-teal-container px-2.5 py-1 rounded-full">
              Draft
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="req-type" className="text-[13px] font-semibold text-ink">
                Request Type *
              </label>
              <select
                id="req-type"
                value={requestType}
                onChange={(e) => setRequestType(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-border bg-surface-card px-3.5 py-2 text-[13px] text-ink focus:border-primary focus:outline-none"
              >
                <option>RTGS Corporate Settlement</option>
                <option>NEFT Vendor Payout</option>
                <option>IMPS Urgent Transfer</option>
              </select>
            </div>

            <div>
              <label htmlFor="req-ref" className="text-[13px] font-semibold text-ink">
                Transaction Reference *
              </label>
              <input
                id="req-ref"
                type="text"
                value={txReference}
                onChange={(e) => setTxReference(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-border bg-surface-card px-3.5 py-2 font-mono text-[13px] text-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="req-src" className="text-[13px] font-semibold text-ink">
                Source Account *
              </label>
              <input
                id="req-src"
                type="text"
                value={sourceAccount}
                onChange={(e) => setSourceAccount(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-border bg-surface-card px-3.5 py-2 font-mono text-[13px] text-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="req-ben" className="text-[13px] font-semibold text-ink">
                Beneficiary Account &amp; IFSC *
              </label>
              <input
                id="req-ben"
                type="text"
                value={beneficiaryAccountIfsc}
                onChange={(e) => setBeneficiaryAccountIfsc(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-border bg-surface-card px-3.5 py-2 font-mono text-[13px] text-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="req-amt" className="text-[13px] font-semibold text-ink">
                Amount (INR) *
              </label>
              <input
                id="req-amt"
                type="text"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-border bg-surface-card px-3.5 py-2 font-mono text-[13px] text-ink tabular-nums focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="req-purpose" className="text-[13px] font-semibold text-ink">
                Purpose *
              </label>
              <input
                id="req-purpose"
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-border bg-surface-card px-3.5 py-2 text-[13px] text-ink focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Supporting Document Upload */}
          <div
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
            }}
            className="p-6 rounded-xl border border-dashed border-ink-subtle bg-surface-low flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer hover:border-primary transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setDocumentName(file.name);
              }}
            />
            <CloudUpload className="w-6 h-6 text-primary" aria-hidden="true" />
            <p className="text-[13px] font-semibold text-ink">
              Upload supporting invoice or mandate (PDF, JPG, PNG)
            </p>
            <p className="text-[12px] text-ink-muted">Attached: {documentName}</p>
          </div>

          {error && (
            <p className="text-[12px] font-medium text-on-error-container bg-error-container px-3 py-2 rounded-lg">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-border">
            <button
              type="button"
              onClick={() => navigate("approvals")}
              className="px-4 py-2 rounded-lg bg-surface-card text-ink border border-border hover:bg-surface-low text-[13px] font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => submitForm(true)}
              className="px-4 py-2 rounded-lg bg-surface-muted text-ink hover:bg-surface-high text-[13px] font-semibold"
            >
              Save draft
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Submit for approval</span>
            </button>
          </div>
        </form>
      </main>
    </AppShell>
  );
}
