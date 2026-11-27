import React, { useState } from "react";
import {
  ArrowLeftRight,
  CalendarClock,
  CreditCard,
  Gavel,
  Plus,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useFinCore } from "../context/FinCoreContext";
import { VOLUME_CHART_DAYS } from "../data/initialData";
import { formatINR } from "../utils/formatters";

export function DashboardView() {
  const {
    navigate,
    approvals,
    pendingApprovalsCount,
    riskAlerts,
    activeRiskCount,
    criticalRiskCount,
    openReconCount,
    scheduledPayments,
    openDisputesCount,
    disputes,
  } = useFinCore();

  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [railFilter, setRailFilter] = useState<"all" | "rtgs" | "imps">("all");

  const topApproval = approvals.find((a) => a.status === "Pending") || approvals[0];
  const topRisk = riskAlerts.find((r) => r.status === "Hold Active") || riskAlerts[0];
  const topScheduled =
    scheduledPayments.find((s) => s.status === "Executed") || scheduledPayments[0];
  const topDispute = disputes[0];

  const highValuePendingCount = approvals.filter(
    (a) => a.status === "Pending" && a.amount >= 500000
  ).length + 1;

  return (
    <AppShell
      breadcrumbParent="FinCore"
      breadcrumbCurrent="Overview"
      pageTitle="Operations Overview"
      topbarRight={
        <span className="hidden xl:inline-flex items-center px-2.5 py-1 rounded-full bg-success-container text-on-success-container text-[12px] font-semibold whitespace-nowrap">
          PROD-CORE-SYNC
        </span>
      }
    >
      <main className="flex-1 p-4 sm:p-6 flex flex-col gap-6 max-w-7xl w-full mx-auto">
        {/* 6 Core KPI Cards */}
        <section
          aria-label="Banking operations summary"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-stretch"
        >
          <button
            type="button"
            onClick={() => navigate("approvals")}
            className="text-left h-full bg-surface-card border border-border rounded-xl p-4 flex flex-col justify-between gap-2 hover:border-primary transition-colors"
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="text-[12px] font-medium text-ink-muted">Transactions</span>
              <CreditCard className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            </div>
            <p className="font-headline text-[20px] font-semibold text-ink tabular-nums">
              12,480
            </p>
            <span className="text-[12px] font-semibold text-on-success-container bg-success-container px-2.5 py-0.5 rounded-full self-start tabular-nums">
              ₹48.6 Cr today
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("approvals")}
            className="text-left h-full bg-surface-card border border-border rounded-xl p-4 flex flex-col justify-between gap-2 hover:border-primary transition-colors"
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="text-[12px] font-medium text-ink-muted">Approvals</span>
              <ShieldCheck className="w-4 h-4 text-warning shrink-0" aria-hidden="true" />
            </div>
            <p className="font-headline text-[20px] font-semibold text-ink tabular-nums">
              {pendingApprovalsCount}
            </p>
            <span className="text-[12px] font-semibold text-on-warning-container bg-warning-container px-2.5 py-0.5 rounded-full self-start tabular-nums">
              {highValuePendingCount} high-value
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("risk")}
            className="text-left h-full bg-surface-card border border-border rounded-xl p-4 flex flex-col justify-between gap-2 hover:border-primary transition-colors"
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="text-[12px] font-medium text-ink-muted">Risk Alerts</span>
              <ShieldAlert className="w-4 h-4 text-error shrink-0" aria-hidden="true" />
            </div>
            <p className="font-headline text-[20px] font-semibold text-ink tabular-nums">
              {activeRiskCount}
            </p>
            <span className="text-[12px] font-semibold text-on-error-container bg-error-container px-2.5 py-0.5 rounded-full self-start tabular-nums">
              {criticalRiskCount} critical
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("reconciliation")}
            className="text-left h-full bg-surface-card border border-border rounded-xl p-4 flex flex-col justify-between gap-2 hover:border-primary transition-colors"
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="text-[12px] font-medium text-ink-muted">Exceptions</span>
              <ArrowLeftRight className="w-4 h-4 text-teal shrink-0" aria-hidden="true" />
            </div>
            <p className="font-headline text-[20px] font-semibold text-ink tabular-nums">
              {openReconCount}
            </p>
            <span className="text-[12px] font-semibold text-on-teal-container bg-teal-container px-2.5 py-0.5 rounded-full self-start tabular-nums">
              98.6% matched
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("scheduled-payments")}
            className="text-left h-full bg-surface-card border border-border rounded-xl p-4 flex flex-col justify-between gap-2 hover:border-primary transition-colors"
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="text-[12px] font-medium text-ink-muted">Scheduled</span>
              <CalendarClock className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            </div>
            <p className="font-headline text-[20px] font-semibold text-ink tabular-nums">
              {82 + scheduledPayments.length}
            </p>
            <span className="text-[12px] font-semibold text-ink-muted bg-surface-muted px-2.5 py-0.5 rounded-full self-start tabular-nums">
              ₹1.84 Cr today
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("disputes")}
            className="text-left h-full bg-surface-card border border-border rounded-xl p-4 flex flex-col justify-between gap-2 hover:border-primary transition-colors"
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="text-[12px] font-medium text-ink-muted">Open Disputes</span>
              <Gavel className="w-4 h-4 text-warning shrink-0" aria-hidden="true" />
            </div>
            <p className="font-headline text-[20px] font-semibold text-ink tabular-nums">
              {openDisputesCount}
            </p>
            <span className="text-[12px] font-semibold text-on-warning-container bg-warning-container px-2.5 py-0.5 rounded-full self-start tabular-nums">
              3 SLA due
            </span>
          </button>
        </section>

        {/* Row 2: Transaction Activity Chart + Priority Alerts */}
        <section
          aria-label="Operational activity and priority alerts"
          className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch"
        >
          {/* Left 8 cols: Transaction & Approval Activity Chart */}
          <div className="xl:col-span-8 bg-surface-card border border-border rounded-xl p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-[17px] font-semibold text-ink">
                  Transaction &amp; Approval Volume
                </h2>
                <p className="text-[13px] text-ink-muted">
                  RTGS, NEFT, and IMPS settlement volume across the last 7 days
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRailFilter(railFilter === "rtgs" ? "all" : "rtgs")}
                  className={`text-[12px] font-semibold px-2.5 py-1 rounded-full transition-opacity ${
                    railFilter === "imps"
                      ? "bg-surface-muted text-ink-muted opacity-60"
                      : "text-on-success-container bg-success-container"
                  }`}
                >
                  RTGS / NEFT
                </button>
                <button
                  type="button"
                  onClick={() => setRailFilter(railFilter === "imps" ? "all" : "imps")}
                  className={`text-[12px] font-semibold px-2.5 py-1 rounded-full transition-opacity ${
                    railFilter === "rtgs"
                      ? "bg-surface-muted text-ink-muted opacity-60"
                      : "text-on-teal-container bg-teal-container"
                  }`}
                >
                  IMPS / UPI
                </button>
              </div>
            </div>

            <div className="w-full relative">
              <svg
                viewBox="0 0 700 220"
                className="w-full h-56"
                role="img"
                aria-label="7-day transaction volume chart"
              >
                <line x1="48" y1="20" x2="680" y2="20" stroke="#E5E7EB" strokeWidth="1" />
                <line x1="48" y1="65" x2="680" y2="65" stroke="#E5E7EB" strokeWidth="1" />
                <line x1="48" y1="110" x2="680" y2="110" stroke="#E5E7EB" strokeWidth="1" />
                <line x1="48" y1="155" x2="680" y2="155" stroke="#E5E7EB" strokeWidth="1" />
                <line x1="48" y1="190" x2="680" y2="190" stroke="#D1D5DB" strokeWidth="1" />

                <text x="40" y="24" textAnchor="end" fill="#6B7280" fontFamily="JetBrains Mono, monospace" fontSize="11">
                  ₹60Cr
                </text>
                <text x="40" y="69" textAnchor="end" fill="#6B7280" fontFamily="JetBrains Mono, monospace" fontSize="11">
                  ₹45Cr
                </text>
                <text x="40" y="114" textAnchor="end" fill="#6B7280" fontFamily="JetBrains Mono, monospace" fontSize="11">
                  ₹30Cr
                </text>
                <text x="40" y="159" textAnchor="end" fill="#6B7280" fontFamily="JetBrains Mono, monospace" fontSize="11">
                  ₹15Cr
                </text>
                <text x="40" y="194" textAnchor="end" fill="#6B7280" fontFamily="JetBrains Mono, monospace" fontSize="11">
                  ₹0
                </text>

                {VOLUME_CHART_DAYS.map((day, idx) => {
                  const baseX = 76 + idx * 90;
                  const maxH = 170;
                  const rtgsH = Math.round((day.rtgsNeftCr / 60) * maxH);
                  const impsH = Math.round((day.impsUpiCr / 60) * maxH);
                  const isHovered = hoveredDay === day.label;
                  return (
                    <g
                      key={day.label}
                      onMouseEnter={() => setHoveredDay(day.label)}
                      onMouseLeave={() => setHoveredDay(null)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={baseX - 8}
                        y={16}
                        width={68}
                        height={180}
                        rx={6}
                        fill={isHovered ? "#F3F4F6" : "transparent"}
                      />
                      {railFilter !== "imps" && (
                        <rect
                          x={baseX}
                          y={190 - rtgsH}
                          width={24}
                          height={rtgsH}
                          rx={4}
                          fill={day.isToday ? "#10B981" : "#047857"}
                        />
                      )}
                      {railFilter !== "rtgs" && (
                        <rect
                          x={baseX + 28}
                          y={190 - impsH}
                          width={24}
                          height={impsH}
                          rx={4}
                          fill="#0D9488"
                        />
                      )}
                      <text
                        x={baseX + 26}
                        y="210"
                        textAnchor="middle"
                        fill={day.isToday ? "#111827" : "#4B5563"}
                        fontWeight={day.isToday ? "600" : "400"}
                        fontSize="12"
                      >
                        {day.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {hoveredDay && (
                <div className="mt-1 flex items-center justify-between px-3 py-1.5 rounded-lg bg-surface-low border border-border text-[12px]">
                  <span className="font-semibold text-ink">{hoveredDay} Settlement</span>
                  <span className="font-mono text-ink-muted tabular-nums">
                    {(() => {
                      const d = VOLUME_CHART_DAYS.find((x) => x.label === hoveredDay);
                      return d
                        ? `RTGS/NEFT: ₹${d.rtgsNeftCr} Cr · IMPS/UPI: ₹${d.impsUpiCr} Cr`
                        : "";
                    })()}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right 4 cols: Live Operational Alerts */}
          <div className="xl:col-span-4 bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[17px] font-semibold text-ink">
                Priority Alerts
              </h2>
              <button
                type="button"
                onClick={() => navigate("notifications")}
                className="text-[13px] font-semibold text-primary hover:underline"
              >
                View all
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => navigate("risk", topRisk.id)}
                className="text-left p-3.5 rounded-lg bg-error-container/40 border border-error-container flex flex-col gap-1 hover:bg-error-container/60 transition-colors"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[12px] font-semibold text-on-error-container">
                    {topRisk.severity} Risk · {topRisk.id}
                  </span>
                  <span className="font-mono text-[12px] text-ink-muted">4m ago</span>
                </div>
                <p className="text-[13px] text-ink">
                  Rapid split-transfer velocity ({formatINR(topRisk.exposureAmount, false)}) flagged on A/C {topRisk.accountCode}.
                </p>
              </button>

              <button
                type="button"
                onClick={() => navigate("approval-details", topApproval.id)}
                className="text-left p-3.5 rounded-lg bg-warning-container/40 border border-warning-container flex flex-col gap-1 hover:bg-warning-container/60 transition-colors"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[12px] font-semibold text-on-warning-container">
                    Maker–Checker · {topApproval.id}
                  </span>
                  <span className="font-mono text-[12px] text-ink-muted">12m ago</span>
                </div>
                <p className="text-[13px] text-ink">
                  {formatINR(topApproval.amount, false)} {topApproval.rail} vendor settlement awaiting Checker sign-off.
                </p>
              </button>

              <button
                type="button"
                onClick={() => navigate("reconciliation")}
                className="text-left p-3.5 rounded-lg bg-teal-container/40 border border-teal-container flex flex-col gap-1 hover:bg-teal-container/60 transition-colors"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[12px] font-semibold text-on-teal-container">
                    Reconciliation · JOB-1126
                  </span>
                  <span className="font-mono text-[12px] text-ink-muted">28m ago</span>
                </div>
                <p className="text-[13px] text-ink">
                  {openReconCount} NPCI settlement mismatches isolated for officer review.
                </p>
              </button>
            </div>
          </div>
        </section>

        {/* Row 3: Recent Operational Activity Table */}
        <section
          aria-label="Recent operational activity"
          className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-[17px] font-semibold text-ink">
                Recent Operational Activity
              </h2>
              <p className="text-[13px] text-ink-muted">
                Latest approvals, risk reviews, and automated batch executions
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("create-request")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container transition-colors text-[13px] font-semibold whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Create request</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-low border-y border-border">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Reference
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Module
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Initiator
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
                <tr className="hover:bg-surface-low transition-colors">
                  <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-ink">
                    {topApproval.id}
                  </td>
                  <td className="px-4 py-3.5 text-[13px] text-ink">
                    Maker–Checker {topApproval.rail}
                  </td>
                  <td className="px-4 py-3.5 text-[13px] text-ink-muted">
                    {topApproval.makerName} (Maker)
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-[13px] font-medium text-ink tabular-nums">
                    {formatINR(topApproval.amount)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-[12px] font-semibold text-on-warning-container bg-warning-container px-2.5 py-0.5 rounded-full">
                      {topApproval.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => navigate("approval-details", topApproval.id)}
                      className="text-[13px] font-semibold text-primary hover:underline"
                    >
                      Review
                    </button>
                  </td>
                </tr>

                <tr className="hover:bg-surface-low transition-colors">
                  <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-ink">
                    {topRisk.id}
                  </td>
                  <td className="px-4 py-3.5 text-[13px] text-ink">Transaction Risk</td>
                  <td className="px-4 py-3.5 text-[13px] text-ink-muted">
                    Risk Engine (Rule #04)
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-[13px] font-medium text-ink tabular-nums">
                    {formatINR(topRisk.exposureAmount)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-[12px] font-semibold text-on-error-container bg-error-container px-2.5 py-0.5 rounded-full">
                      {topRisk.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => navigate("risk", topRisk.id)}
                      className="text-[13px] font-semibold text-primary hover:underline"
                    >
                      Investigate
                    </button>
                  </td>
                </tr>

                <tr className="hover:bg-surface-low transition-colors">
                  <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-ink">
                    {topScheduled.id}
                  </td>
                  <td className="px-4 py-3.5 text-[13px] text-ink">Scheduled Payout</td>
                  <td className="px-4 py-3.5 text-[13px] text-ink-muted">
                    {topScheduled.beneficiary}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-[13px] font-medium text-ink tabular-nums">
                    {formatINR(topScheduled.amount)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-[12px] font-semibold text-on-success-container bg-success-container px-2.5 py-0.5 rounded-full">
                      {topScheduled.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => navigate("scheduled-payments")}
                      className="text-[13px] font-semibold text-primary hover:underline"
                    >
                      View
                    </button>
                  </td>
                </tr>

                <tr className="hover:bg-surface-low transition-colors">
                  <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-ink">
                    {topDispute.id}
                  </td>
                  <td className="px-4 py-3.5 text-[13px] text-ink">Dispute Case</td>
                  <td className="px-4 py-3.5 text-[13px] text-ink-muted">
                    {topDispute.assignedOfficer} (Dispute)
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-[13px] font-medium text-ink tabular-nums">
                    {formatINR(topDispute.amount)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-[12px] font-semibold text-on-teal-container bg-teal-container px-2.5 py-0.5 rounded-full">
                      Assigned
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => navigate("disputes", topDispute.id)}
                      className="text-[13px] font-semibold text-primary hover:underline"
                    >
                      Open
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
