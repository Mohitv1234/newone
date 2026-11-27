import React, { useRef, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useFinCore } from "../context/FinCoreContext";
import { formatINR, parseINRInput } from "../utils/formatters";

export function ScheduledPaymentsView() {
  const { scheduledPayments, addScheduledPayment, retryScheduledPayment } = useFinCore();
  const [beneficiaryName, setBeneficiaryName] = useState("");
  const [accountIfsc, setAccountIfsc] = useState("50200048192011 • HDFC0001923");
  const [amountInput, setAmountInput] = useState("₹1,50,000.00");
  const [frequency, setFrequency] = useState("Monthly");
  const formInputRef = useRef<HTMLInputElement | null>(null);

  const retryDueCount = scheduledPayments.filter((p) => p.status === "Retry due").length + 2;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseINRInput(amountInput);
    if (!accountIfsc.trim() || parsed <= 0) return;
    addScheduledPayment(accountIfsc.trim(), parsed, frequency, beneficiaryName);
    setBeneficiaryName("");
  };

  return (
    <AppShell
      breadcrumbParent="FinCore"
      breadcrumbCurrent="Scheduled Payments"
      pageTitle="Scheduled Payments"
      topbarRight={
        <div className="flex items-center gap-2">
          <span className="hidden xl:inline-flex items-center px-2.5 py-1 rounded-full bg-teal-container text-on-teal-container text-[12px] font-semibold">
            Idempotency Guard Active
          </span>
          <button
            type="button"
            onClick={() => formInputRef.current?.focus()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Schedule payment</span>
          </button>
        </div>
      }
    >
      <main className="flex-1 p-4 sm:p-6 flex flex-col gap-6 max-w-7xl w-full mx-auto">
        {/* 4 KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
          <article className="h-full bg-surface-card border border-border rounded-xl p-5 flex flex-col justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-muted">Due Today</span>
            <p className="font-headline text-[26px] font-bold text-ink tabular-nums">
              ₹1,84,50,000
            </p>
            <span className="font-mono text-[12px] text-ink-muted tabular-nums">
              {82 + scheduledPayments.length} instructions
            </span>
          </article>

          <article className="h-full bg-surface-card border border-border rounded-xl p-5 flex flex-col justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-muted">Executed (7d)</span>
            <p className="font-headline text-[26px] font-bold text-on-success-container tabular-nums">
              {541 + scheduledPayments.filter((p) => p.status === "Executed").length}
            </p>
            <span className="text-[12px] font-semibold text-on-success-container bg-success-container px-2.5 py-0.5 rounded-full self-start tabular-nums">
              99.4% success
            </span>
          </article>

          <article className="h-full bg-surface-card border border-border rounded-xl p-5 flex flex-col justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-muted">Upcoming (30d)</span>
            <p className="font-headline text-[26px] font-bold text-ink tabular-nums">
              1,240
            </p>
            <span className="font-mono text-[12px] text-ink-muted tabular-nums">
              Weekly &amp; monthly
            </span>
          </article>

          <article className="h-full bg-surface-card border border-border rounded-xl p-5 flex flex-col justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-muted">Failed / Retry</span>
            <p className="font-headline text-[26px] font-bold text-error tabular-nums">
              {retryDueCount}
            </p>
            <span className="text-[12px] font-semibold text-on-error-container bg-error-container px-2.5 py-0.5 rounded-full self-start tabular-nums">
              Duplicate safe
            </span>
          </article>
        </section>

        {/* Upcoming Schedule Table + Quick Create Form */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
            <h2 className="font-headline text-[17px] font-semibold text-ink">
              Upcoming Payment Instructions
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-low border-y border-border">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                      ID
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                      Beneficiary
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                      Frequency
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted text-right">
                      Amount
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
                  {scheduledPayments.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-ink">
                        {item.id}
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-ink">
                        {item.beneficiary}
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-ink-muted">
                        {item.frequency}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-[13px] font-medium text-ink tabular-nums">
                        {formatINR(item.amount)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                            item.status === "Retry due"
                              ? "bg-error-container text-on-error-container"
                              : "bg-success-container text-on-success-container"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {item.status === "Retry due" ? (
                          <button
                            type="button"
                            onClick={() => retryScheduledPayment(item.id)}
                            className="inline-flex items-center gap-1 text-[12px] font-semibold text-primary hover:underline"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Retry safely</span>
                          </button>
                        ) : (
                          <span className="font-mono text-[11px] text-ink-muted">
                            {item.nextRun.split(",")[0]}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="xl:col-span-4 bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
            <h2 className="font-headline text-[17px] font-semibold text-ink">
              New Recurring Schedule
            </h2>
            <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="sched-name"
                  className="text-[12px] font-medium text-ink-muted"
                >
                  Beneficiary Name
                </label>
                <input
                  id="sched-name"
                  ref={formInputRef}
                  type="text"
                  value={beneficiaryName}
                  onChange={(e) => setBeneficiaryName(e.target.value)}
                  placeholder="e.g., Kaveri Agro Exports"
                  className="mt-1 w-full rounded-lg border border-border bg-surface-card px-3 py-1.5 text-[13px] text-ink focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="sched-beneficiary"
                  className="text-[12px] font-medium text-ink-muted"
                >
                  Beneficiary Account / IFSC
                </label>
                <input
                  id="sched-beneficiary"
                  type="text"
                  value={accountIfsc}
                  onChange={(e) => setAccountIfsc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-surface-card px-3 py-1.5 font-mono text-[12px] text-ink focus:border-primary focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="sched-amount"
                    className="text-[12px] font-medium text-ink-muted"
                  >
                    Amount (INR)
                  </label>
                  <input
                    id="sched-amount"
                    type="text"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-border bg-surface-card px-3 py-1.5 font-mono text-[12px] text-ink tabular-nums focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sched-freq"
                    className="text-[12px] font-medium text-ink-muted"
                  >
                    Frequency
                  </label>
                  <select
                    id="sched-freq"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-border bg-surface-card px-3 py-1.5 text-[13px] text-ink focus:border-primary focus:outline-none"
                  >
                    <option>Monthly</option>
                    <option>Weekly</option>
                    <option>Once</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="mt-2 w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold"
              >
                Save &amp; submit
              </button>
            </form>
          </aside>
        </section>
      </main>
    </AppShell>
  );
}
