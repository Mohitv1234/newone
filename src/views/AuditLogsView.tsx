import React, { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useFinCore } from "../context/FinCoreContext";

export function AuditLogsView() {
  const { auditLogs, showToast } = useFinCore();
  const [query, setQuery] = useState("");
  const [outcomeFilter, setOutcomeFilter] = useState<string>("All");

  const filtered = useMemo(() => {
    return auditLogs.filter((entry) => {
      if (outcomeFilter !== "All" && entry.outcome !== outcomeFilter) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        entry.actor.toLowerCase().includes(q) ||
        entry.event.toLowerCase().includes(q) ||
        entry.target.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, query, outcomeFilter]);

  const exportCsv = () => {
    const header = "Timestamp,Actor,Event,Target,Outcome\n";
    const rows = filtered
      .map((r) => `"${r.timestamp}","${r.actor}","${r.event}","${r.target}","${r.outcome}"`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fincore_audit_logs.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported FinCore audit trail CSV");
  };

  return (
    <AppShell
      breadcrumbParent="Governance"
      breadcrumbCurrent="Audit Logs"
      pageTitle="Immutable Audit Logs"
      topbarRight={
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-card text-ink border border-border hover:bg-surface-low text-[13px] font-semibold whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      }
    >
      <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
        <section className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="font-headline text-[17px] font-semibold text-ink">
                System &amp; Financial Action Trail
              </h2>
              <span className="text-[12px] font-semibold bg-success-container text-on-success-container px-2.5 py-0.5 rounded-full">
                100% Tamper-Evident
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-low border border-border">
                <Search className="w-3.5 h-3.5 text-ink-subtle" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search actor, event, target..."
                  className="bg-transparent border-none p-0 text-[12px] text-ink placeholder:text-ink-subtle focus:outline-none w-44"
                />
              </div>

              <select
                value={outcomeFilter}
                onChange={(e) => setOutcomeFilter(e.target.value)}
                aria-label="Filter by outcome"
                className="rounded-lg border border-border bg-surface-card px-2.5 py-1.5 text-[12px] text-ink"
              >
                <option value="All">All Outcomes</option>
                <option value="Success">Success</option>
                <option value="Flagged">Flagged</option>
                <option value="Logged">Logged</option>
                <option value="Updated">Updated</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-low border-y border-border">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Timestamp (IST)
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Actor
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Event
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Target
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Outcome
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-3.5 font-mono text-[12px] text-ink tabular-nums">
                      {entry.timestamp}
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-ink">{entry.actor}</td>
                    <td className="px-4 py-3.5 text-[13px] text-ink">{entry.event}</td>
                    <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-ink">
                      {entry.target}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                          entry.outcome === "Flagged" || entry.outcome === "Rejected"
                            ? "bg-error-container text-on-error-container"
                            : entry.outcome === "Updated"
                            ? "bg-warning-container text-on-warning-container"
                            : "bg-success-container text-on-success-container"
                        }`}
                      >
                        {entry.outcome}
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
