import React, { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useFinCore } from "../context/FinCoreContext";

export function ImportTransactionsView() {
  const { importBatches, addImportBatch, navigate } = useFinCore();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [provider, setProvider] = useState("NPCI Settlement (UPI / IMPS)");
  const [settlementDate, setSettlementDate] = useState("26 Nov 2026");
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    const simulatedCount = Math.max(120, Math.round(file.size / 18) || 840);
    addImportBatch(provider, settlementDate, file.name, simulatedCount);
  };

  return (
    <AppShell
      breadcrumbParent="Reconciliation"
      breadcrumbCurrent="Import Transactions"
      pageTitle="Import Transactions"
      topbarRight={
        <button
          type="button"
          onClick={() => navigate("reconciliation")}
          className="text-[12px] font-semibold text-primary hover:underline px-2 py-1"
        >
          ← Back to Results
        </button>
      }
    >
      <main className="flex-1 p-4 sm:p-6 max-w-5xl w-full mx-auto flex flex-col gap-6">
        <section className="bg-surface-card border border-border rounded-xl p-6 sm:p-8 flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="imp-provider" className="text-[13px] font-semibold text-ink">
                Payment Provider
              </label>
              <select
                id="imp-provider"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-border bg-surface-card px-3.5 py-2 text-[13px] text-ink"
              >
                <option>NPCI Settlement (UPI / IMPS)</option>
                <option>Razorpay Corporate Gateway</option>
                <option>RBI RTGS / NEFT Clearing</option>
              </select>
            </div>
            <div>
              <label htmlFor="imp-date" className="text-[13px] font-semibold text-ink">
                Settlement Date
              </label>
              <input
                id="imp-date"
                type="text"
                value={settlementDate}
                onChange={(e) => setSettlementDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-border bg-surface-card px-3.5 py-2 font-mono text-[13px] text-ink"
              />
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
            className={`p-8 rounded-xl border border-dashed flex flex-col items-center justify-center gap-2 text-center transition-colors ${
              isDragging
                ? "border-primary bg-success-container/25"
                : "border-ink-subtle bg-surface-low"
            }`}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <Upload className="w-8 h-8 text-primary" aria-hidden="true" />
            <p className="text-[14px] font-semibold text-ink">
              Drop CSV or XLSX settlement file here
            </p>
            <p className="text-[13px] text-ink-muted">
              Or pull directly from connected Core Banking &amp; NPCI REST APIs
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold"
              >
                Select file
              </button>
              <button
                type="button"
                onClick={() =>
                  addImportBatch(
                    provider,
                    settlementDate,
                    `${provider.split(" ")[0]}_REST_API_Sync.json`,
                    1420
                  )
                }
                className="px-4 py-2 rounded-lg border border-border bg-surface-card text-ink hover:bg-surface-muted text-[13px] font-semibold"
              >
                Sync via API now
              </button>
            </div>
          </div>
        </section>

        <section className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
          <h2 className="font-headline text-[17px] font-semibold text-ink">
            Recent Import Batches
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-low border-y border-border">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Batch ID
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Source
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted text-right">
                    Records
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {importBatches.map((batch) => (
                  <tr key={batch.id}>
                    <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-ink">
                      {batch.id}
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-ink">{batch.source}</td>
                    <td className="px-4 py-3.5 text-right font-mono text-[13px] text-ink tabular-nums">
                      {batch.records.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-[12px] font-semibold bg-success-container text-on-success-container px-2.5 py-0.5 rounded-full">
                        {batch.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
