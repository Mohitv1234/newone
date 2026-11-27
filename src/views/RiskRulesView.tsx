import React, { useState } from "react";
import { Plus, X } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useFinCore } from "../context/FinCoreContext";

export function RiskRulesView() {
  const { riskRules, toggleRiskRule, addRiskRule, navigate } = useFinCore();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [threshold, setThreshold] = useState("");
  const [severity, setSeverity] = useState<"Critical" | "High" | "Medium">("High");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !threshold.trim()) return;
    addRiskRule(name.trim(), threshold.trim(), severity);
    setName("");
    setThreshold("");
    setModalOpen(false);
  };

  return (
    <AppShell
      breadcrumbParent="Transaction Risk"
      breadcrumbCurrent="Rules Configuration"
      pageTitle="Risk Rules Configuration"
      topbarRight={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("risk")}
            className="text-[12px] font-semibold text-primary hover:underline px-2 py-1"
          >
            ← Back to Investigation
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add rule</span>
          </button>
        </div>
      }
    >
      <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto flex flex-col gap-6">
        <section className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-[17px] font-semibold text-ink">
                Active Monitoring Rules
              </h2>
              <p className="text-[13px] text-ink-muted">
                Threshold changes are logged and require Manager approval. Click a rule state to toggle.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-low border-y border-border">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Rule ID
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Rule Name
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Threshold
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Severity
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    State
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {riskRules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-surface-low transition-colors">
                    <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-ink">
                      {rule.id}
                    </td>
                    <td className="px-4 py-3.5 text-[14px] font-semibold text-ink">
                      {rule.name}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[13px] text-ink tabular-nums">
                      {rule.threshold}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                          rule.severity === "Critical"
                            ? "bg-error-container text-on-error-container"
                            : "bg-warning-container text-on-warning-container"
                        }`}
                      >
                        {rule.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleRiskRule(rule.id)}
                        className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full transition-colors ${
                          rule.enabled
                            ? "bg-success-container text-on-success-container hover:opacity-80"
                            : "bg-surface-muted text-ink-muted hover:text-ink"
                        }`}
                      >
                        {rule.enabled ? "Enabled" : "Paused"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleAdd}
            className="bg-surface-card border border-border rounded-xl max-w-md w-full p-6 flex flex-col gap-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-[17px] font-semibold text-ink">
                Add Monitoring Rule
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-ink-muted hover:bg-surface-low"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label htmlFor="rule-name" className="text-[12px] font-medium text-ink-muted">
                Rule Name
              </label>
              <input
                id="rule-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., High-Risk Cross-State IMPS Burst"
                className="mt-1 w-full rounded-lg border border-border bg-surface-card px-3 py-2 text-[13px] text-ink"
              />
            </div>
            <div>
              <label htmlFor="rule-thresh" className="text-[12px] font-medium text-ink-muted">
                Threshold Expression
              </label>
              <input
                id="rule-thresh"
                type="text"
                required
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                placeholder="e.g., > ₹2,50,000 / 10m"
                className="mt-1 w-full rounded-lg border border-border bg-surface-card px-3 py-2 font-mono text-[13px] text-ink"
              />
            </div>
            <div>
              <label htmlFor="rule-sev" className="text-[12px] font-medium text-ink-muted">
                Severity
              </label>
              <select
                id="rule-sev"
                value={severity}
                onChange={(e) =>
                  setSeverity(e.target.value as "Critical" | "High" | "Medium")
                }
                className="mt-1 w-full rounded-lg border border-border bg-surface-card px-3 py-2 text-[13px] text-ink"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-border text-[13px] font-semibold text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-[13px] font-semibold"
              >
                Save rule
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
