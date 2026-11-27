import React, { useState } from "react";
import { Bot, CheckCircle2, Loader2, Send, ShieldCheck, X } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useFinCore } from "../context/FinCoreContext";
import type { AiHighlight, ScreenId } from "../types";

const QUICK_PROMPTS = [
  "Show pending high-value approvals",
  "Explain today's high-risk transactions",
  "Find unmatched reconciliation records",
];

export function AiAssistantView() {
  const {
    aiConversation,
    addAiTurn,
    currentUser,
    approvals,
    riskAlerts,
    reconRecords,
    disputes,
    scheduledPayments,
    navigate,
  } = useFinCore();

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [manageAgentsOpen, setManageAgentsOpen] = useState(false);
  const [selectedTurnId, setSelectedTurnId] = useState<string>(
    aiConversation[aiConversation.length - 1]?.id || "TURN-1"
  );

  const activeTraceTurn =
    aiConversation.find((t) => t.id === selectedTurnId) ||
    aiConversation[aiConversation.length - 1];

  const categoryToScreen = (cat: AiHighlight["category"], id: string): { screen: ScreenId; entityId?: string } => {
    if (cat === "approval") return { screen: "approval-details", entityId: id };
    if (cat === "risk") return { screen: "risk", entityId: id };
    if (cat === "recon") return { screen: "reconciliation" };
    if (cat === "dispute") return { screen: "disputes", entityId: id };
    return { screen: "scheduled-payments" };
  };

  const askAssistant = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || loading) return;

    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/assistant/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: clean,
          actor: { name: currentUser.name, role: currentUser.role },
          context: {
            approvals: approvals.map((a) => ({
              id: a.id,
              beneficiaryName: a.beneficiaryName,
              rail: a.rail,
              amount: a.amount,
              status: a.status,
              priority: a.priority,
              riskScore: a.riskScore,
              makerName: a.makerName,
            })),
            riskAlerts: riskAlerts.map((r) => ({
              id: r.id,
              title: r.title,
              severity: r.severity,
              score: r.score,
              status: r.status,
              customerName: r.customerName,
              exposureAmount: r.exposureAmount,
            })),
            reconciliationExceptions: reconRecords.map((rec) => ({
              utr: rec.utr,
              provider: rec.provider,
              cbsAmount: rec.cbsAmount,
              providerAmount: rec.providerAmount,
              status: rec.status,
              summary: rec.discrepancySummary,
            })),
            disputes: disputes.map((d) => ({
              id: d.id,
              customerName: d.customerName,
              category: d.category,
              amount: d.amount,
              status: d.status,
              tatRemaining: d.tatRemaining,
            })),
            scheduledPayments: scheduledPayments.map((s) => ({
              id: s.id,
              beneficiary: s.beneficiary,
              amount: s.amount,
              status: s.status,
            })),
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errTurnId = `TURN-${Date.now()}`;
        addAiTurn({
          id: errTurnId,
          prompt: clean,
          execId: `ERR-${Date.now().toString().slice(-4)}`,
          latencyLabel: "Request failed",
          summary: "",
          highlights: [],
          trace: [
            {
              agentName: "1. Coordinator Agent",
              toolCall: `Error: ${data.error || "Gemini AI service returned an error."}`,
            },
          ],
          error: data.error || "Unable to complete AI Banking Assistant request.",
        });
        setSelectedTurnId(errTurnId);
      } else {
        const turnId = `TURN-${Date.now()}`;
        addAiTurn({
          id: turnId,
          prompt: clean,
          execId: data.execId,
          latencyLabel: `Latency: ${(data.latencyMs / 1000).toFixed(2)}s • Audit logged`,
          summary: data.summary,
          highlights: data.highlights || [],
          trace: data.trace || [],
        });
        setSelectedTurnId(turnId);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error reaching backend.";
      const errTurnId = `TURN-${Date.now()}`;
      addAiTurn({
        id: errTurnId,
        prompt: clean,
        execId: `ERR-${Date.now().toString().slice(-4)}`,
        latencyLabel: "Network failure",
        summary: "",
        highlights: [],
        trace: [],
        error: msg,
      });
      setSelectedTurnId(errTurnId);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      breadcrumbParent="FinCore"
      breadcrumbCurrent="AI Banking Assistant"
      pageTitle="AI Banking Assistant"
      topbarRight={
        <span className="hidden xl:inline-flex items-center px-2.5 py-1 rounded-full bg-teal-container text-on-teal-container text-[12px] font-semibold">
          Read-Only Agent Guardrail
        </span>
      }
    >
      <main className="flex-1 p-4 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 max-w-7xl w-full mx-auto items-start">
        {/* Left 8 cols: Conversational Workspace */}
        <section className="xl:col-span-8 bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => askAssistant(q)}
                className="px-3 py-1.5 rounded-full bg-surface-muted text-ink hover:bg-surface-high text-[12px] font-medium transition-colors disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-5">
            {aiConversation.map((turn) => (
              <div
                key={turn.id}
                onClick={() => setSelectedTurnId(turn.id)}
                className="flex flex-col gap-4 cursor-pointer"
              >
                {/* User Prompt */}
                <div className="flex justify-end">
                  <div className="max-w-xl rounded-xl bg-sidebar text-on-sidebar p-4">
                    <p className="text-[14px] leading-[22px]">{turn.prompt}</p>
                  </div>
                </div>

                {/* Assistant Structured Response */}
                <div className="flex flex-col gap-4 p-4 rounded-xl bg-surface-low border border-border">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Bot className="w-5 h-5 text-primary" aria-hidden="true" />
                      <span className="text-[14px] font-semibold text-ink">
                        Coordinator Agent Summary
                      </span>
                    </div>
                    <span className="font-mono text-[12px] text-ink-muted">
                      {turn.execId}
                    </span>
                  </div>

                  {turn.error ? (
                    <div className="p-3 rounded-lg bg-error-container text-on-error-container text-[13px]">
                      {turn.error}
                    </div>
                  ) : (
                    <>
                      <p className="text-[14px] leading-[22px] text-ink">{turn.summary}</p>

                      {turn.highlights.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {turn.highlights.map((card) => {
                            const dest = categoryToScreen(card.category, card.id);
                            return (
                              <div
                                key={card.id}
                                className={`p-4 rounded-lg bg-surface-card border flex flex-col gap-1 ${
                                  card.badgeTone === "error"
                                    ? "border-error-container"
                                    : "border-border"
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-[13px] font-medium text-ink">
                                    {card.id}
                                  </span>
                                  <span
                                    className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                                      card.badgeTone === "error"
                                        ? "text-on-error-container bg-error-container"
                                        : card.badgeTone === "warning"
                                        ? "text-on-warning-container bg-warning-container"
                                        : card.badgeTone === "success"
                                        ? "text-on-success-container bg-success-container"
                                        : "text-on-teal-container bg-teal-container"
                                    }`}
                                  >
                                    {card.badge}
                                  </span>
                                </div>
                                <p className="text-[14px] font-semibold text-ink">
                                  {card.title}
                                </p>
                                <p className="text-[13px] text-ink-muted">{card.subtitle}</p>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(dest.screen, dest.entityId);
                                  }}
                                  className="text-left text-[13px] font-semibold text-primary hover:underline mt-1"
                                >
                                  Open {card.id} Details →
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}

                  <p className="font-mono text-[12px] text-ink-muted">
                    Guardrail: Agents cannot approve or release funds. Authorized human sign-off required.
                  </p>
                </div>
              </div>
            ))}

            {loading && (
              <div className="p-4 rounded-xl bg-surface-low border border-border flex items-center gap-3 text-[13px] text-ink-muted">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span>Coordinator Agent querying Approval, Risk, and Recon tools...</span>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askAssistant(input);
            }}
            className="flex items-center gap-2 pt-3 border-t border-border"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Ask FinCore AI Assistant"
              placeholder="Ask about approvals, risk alerts, reconciliation exceptions, or disputes..."
              className="flex-1 rounded-lg border border-border bg-surface-card px-4 py-2 text-[13px] text-ink focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container transition-colors text-[13px] font-semibold disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Ask</span>
            </button>
          </form>
        </section>

        {/* Right 4 cols: Agent Execution Orchestration Trace */}
        <aside className="xl:col-span-4 bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[17px] font-semibold text-ink">
              Agent Execution Trace
            </h2>
            <button
              type="button"
              onClick={() => setManageAgentsOpen(true)}
              className="text-[12px] font-semibold text-primary hover:underline"
            >
              Manage agents →
            </button>
          </div>
          <ol className="flex flex-col gap-2.5">
            {(activeTraceTurn?.trace || []).map((step, idx) => (
              <li
                key={idx}
                className="p-3 rounded-lg bg-surface-low border border-border flex items-center gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-ink truncate">
                    {step.agentName}
                  </p>
                  <p className="text-[12px] text-ink-muted break-words">{step.toolCall}</p>
                </div>
              </li>
            ))}
            <li className="p-3 rounded-lg bg-success-container/40 border border-success-container flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
              <div>
                <p className="text-[13px] font-semibold text-ink">
                  {(activeTraceTurn?.trace?.length || 3) + 1}. Synthesized &amp; Logged
                </p>
                <p className="font-mono text-[12px] text-ink-muted">
                  {activeTraceTurn?.latencyLabel || "Audit logged"}
                </p>
              </div>
            </li>
          </ol>
        </aside>
      </main>

      {manageAgentsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-surface-card border border-border rounded-xl max-w-lg w-full p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-[17px] font-semibold text-ink">
                AI Agent Guardrails &amp; Read-Only Scopes
              </h3>
              <button
                type="button"
                onClick={() => setManageAgentsOpen(false)}
                className="p-1 rounded-lg text-ink-muted hover:bg-surface-low"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-2.5 text-[13px]">
              {[
                { name: "Coordinator Agent (Gemini 4 Hydrogen)", scope: "Intent routing + RBAC scope validation" },
                { name: "Approval Agent", scope: "Read-only access to Maker–Checker queues" },
                { name: "Risk Agent", scope: "Read-only access to Rule #04/#11 alerts & transfers" },
                { name: "Reconciliation & Dispute Agent", scope: "Read-only UTR matching & RBI TAT tracking" },
              ].map((ag) => (
                <div
                  key={ag.name}
                  className="p-3 rounded-lg bg-surface-low border border-border flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-ink">{ag.name}</p>
                    <p className="text-[12px] text-ink-muted">{ag.scope}</p>
                  </div>
                  <span className="text-[11px] font-semibold bg-teal-container text-on-teal-container px-2 py-0.5 rounded-full shrink-0">
                    Read-Only
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setManageAgentsOpen(false)}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-[13px] font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
