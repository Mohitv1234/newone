import React, { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useFinCore } from "../context/FinCoreContext";
import { formatINR } from "../utils/formatters";

export function PendingApprovalsView() {
  const { approvals, pendingApprovalsCount, navigate } = useFinCore();
  const [filterMode, setFilterMode] = useState<"all" | "high" | "decided">("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return approvals.filter((req) => {
      if (filterMode === "high" && (req.amount <= 100000 || req.status !== "Pending")) {
        return false;
      }
      if (filterMode === "decided" && req.status === "Pending") {
        return false;
      }
      if (filterMode === "all" && req.status === "Draft") {
        return false;
      }
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        req.id.toLowerCase().includes(q) ||
        req.beneficiaryName.toLowerCase().includes(q) ||
        req.makerName.toLowerCase().includes(q)
      );
    });
  }, [approvals, filterMode, query]);

  return (
    <AppShell
      breadcrumbParent="Approvals & Requests"
      breadcrumbCurrent="Pending Queue"
      pageTitle="Pending Approvals Queue"
      topbarRight={
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex text-[12px] font-semibold bg-warning-container text-on-warning-container px-2.5 py-1 rounded-full whitespace-nowrap">
            {pendingApprovalsCount} Awaiting Checker
          </span>
          <button
            type="button"
            onClick={() => navigate("create-request")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container transition-colors text-[13px] font-semibold whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Create request</span>
          </button>
        </div>
      }
    >
      <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto flex flex-col gap-6">
        <section className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-headline text-[17px] font-semibold text-ink">
              Checker Work Queue
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-low border border-border">
                <Search className="w-3.5 h-3.5 text-ink-subtle" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter by ID or beneficiary..."
                  className="bg-transparent border-none p-0 text-[12px] text-ink placeholder:text-ink-subtle focus:outline-none w-44"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-surface-muted rounded-lg">
                <button
                  type="button"
                  onClick={() => setFilterMode("all")}
                  className={`px-3 py-1 rounded-md text-[12px] font-semibold transition-colors whitespace-nowrap ${
                    filterMode === "all"
                      ? "bg-surface-card text-ink shadow-xs"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  All Priorities
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode("high")}
                  className={`px-3 py-1 rounded-md text-[12px] font-semibold transition-colors whitespace-nowrap ${
                    filterMode === "high"
                      ? "bg-error-container text-on-error-container shadow-xs"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  High Value (&gt; ₹1L)
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode("decided")}
                  className={`px-3 py-1 rounded-md text-[12px] font-semibold transition-colors whitespace-nowrap ${
                    filterMode === "decided"
                      ? "bg-surface-card text-ink shadow-xs"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  Completed
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-low border-y border-border">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Request ID
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Beneficiary &amp; Type
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Maker
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted text-right">
                    Amount
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Priority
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
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-[13px] text-ink-muted">
                      No payment requests match the current filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((req) => (
                    <tr key={req.id} className="hover:bg-surface-low transition-colors">
                      <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-ink">
                        {req.id}
                      </td>
                      <td className="px-4 py-3.5 text-[14px] font-semibold text-ink">
                        {req.beneficiaryName} ({req.rail})
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-ink-muted">{req.makerName}</td>
                      <td className="px-4 py-3.5 text-right font-mono text-[13px] font-medium text-ink tabular-nums">
                        {formatINR(req.amount)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                            req.priority === "High"
                              ? "bg-error-container text-on-error-container"
                              : req.priority === "Medium"
                              ? "bg-warning-container text-on-warning-container"
                              : "bg-surface-muted text-ink-muted"
                          }`}
                        >
                          {req.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                            req.status === "Approved"
                              ? "bg-success-container text-on-success-container"
                              : req.status === "Rejected"
                              ? "bg-error-container text-on-error-container"
                              : "bg-warning-container text-on-warning-container"
                          }`}
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => navigate("approval-details", req.id)}
                          className="text-[13px] font-semibold text-primary hover:underline"
                        >
                          {req.status === "Pending" ? "Review" : "View"}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
