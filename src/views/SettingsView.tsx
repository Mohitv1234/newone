import React, { useState } from "react";
import { RefreshCw, Save, ShieldCheck } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useFinCore } from "../context/FinCoreContext";

export function SettingsView() {
  const {
    integrations,
    syncIntegration,
    dualControlThreshold,
    idleSessionTimeout,
    saveSettings,
  } = useFinCore();

  const [thresholdInput, setThresholdInput] = useState(dualControlThreshold);
  const [timeoutInput, setTimeoutInput] = useState(idleSessionTimeout);
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    saveSettings(thresholdInput.trim() || dualControlThreshold, timeoutInput.trim() || idleSessionTimeout);
  };

  const handleSync = (id: string) => {
    setSyncingId(id);
    window.setTimeout(() => {
      syncIntegration(id);
      setSyncingId(null);
    }, 300);
  };

  return (
    <AppShell
      breadcrumbParent="Administration"
      breadcrumbCurrent="Bank & Integration Settings"
      pageTitle="Bank & Integration Settings"
      topbarRight={
        <button
          type="button"
          onClick={() => handleSave()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>Save configuration</span>
        </button>
      }
    >
      <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left 7 cols: Connected Banking Integrations */}
        <section className="xl:col-span-7 bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-[17px] font-semibold text-ink">
                Core &amp; External Integrations
              </h2>
              <p className="text-[13px] text-ink-muted">
                Live adapter endpoints, SFTP settlement webhooks, and governed AI gateway status.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {integrations.map((item) => {
              const badgeClass =
                item.badge === "Connected"
                  ? "bg-success-container text-on-success-container"
                  : item.badge === "Governed"
                  ? "bg-teal-container text-on-teal-container"
                  : "bg-error-container text-on-error-container";

              return (
                <div
                  key={item.id}
                  className="p-4 rounded-lg bg-surface-low border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-ink truncate">
                      {item.name}
                    </p>
                    <p className="font-mono text-[12px] text-ink-muted truncate mt-0.5">
                      {item.endpoint}
                    </p>
                    <p className="font-mono text-[11px] text-ink-subtle mt-1">
                      Last verified: {item.lastSynced}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${badgeClass}`}
                    >
                      {item.badge}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSync(item.id)}
                      disabled={syncingId === item.id}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-surface-card text-[12px] font-semibold text-ink hover:bg-surface-muted transition-colors disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${syncingId === item.id ? "animate-spin" : ""}`}
                        aria-hidden="true"
                      />
                      <span>Test</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right 5 cols: Bank Thresholds & Security */}
        <form
          onSubmit={handleSave}
          className="xl:col-span-5 bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 className="font-headline text-[17px] font-semibold text-ink">
              Operational &amp; Security Policy
            </h2>
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <label
                htmlFor="cfg-threshold"
                className="text-[12px] font-medium text-ink-muted"
              >
                Maker–Checker Dual-Control Threshold
              </label>
              <input
                id="cfg-threshold"
                type="text"
                value={thresholdInput}
                onChange={(e) => setThresholdInput(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-surface-card px-3 py-2 font-mono text-[13px] font-medium text-ink tabular-nums"
              />
              <p className="text-[11px] text-ink-muted mt-1">
                Transactions at or above this limit mandate two-person authorization.
              </p>
            </div>

            <div>
              <label
                htmlFor="cfg-session"
                className="text-[12px] font-medium text-ink-muted"
              >
                Idle Session Timeout
              </label>
              <input
                id="cfg-session"
                type="text"
                value={timeoutInput}
                onChange={(e) => setTimeoutInput(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-surface-card px-3 py-2 text-[13px] text-ink"
              />
              <p className="text-[11px] text-ink-muted mt-1">
                Operators must re-verify 6-digit MFA token after session lock.
              </p>
            </div>

            <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-ink-muted">
                Tenant: Sahyadri Co-op Bank
              </span>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container transition-colors"
              >
                Apply policy
              </button>
            </div>
          </div>
        </form>
      </main>
    </AppShell>
  );
}
