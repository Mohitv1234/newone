import React, { createContext, useContext, useState } from "react";
import {
  INITIAL_AI_CONVERSATION,
  INITIAL_APPROVALS,
  INITIAL_AUDIT_LOGS,
  INITIAL_DISPUTES,
  INITIAL_EMPLOYEES,
  INITIAL_IMPORT_BATCHES,
  INITIAL_INTEGRATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_RECON_RECORDS,
  INITIAL_RISK_ALERTS,
  INITIAL_RISK_RULES,
  INITIAL_SCHEDULED_PAYMENTS,
} from "../data/initialData";
import type {
  AiConversationTurn,
  ApprovalRequest,
  AuditLogEntry,
  DisputeCase,
  Employee,
  ImportBatch,
  IntegrationItem,
  NotificationItem,
  ReconRecord,
  RiskAlert,
  RiskRule,
  ScheduledPayment,
  ScreenId,
} from "../types";
import { formatCurrentIstTimestamp, formatINR, formatShortIstTime } from "../utils/formatters";

interface FinCoreContextValue {
  screen: ScreenId;
  navigate: (screen: ScreenId, entityId?: string) => void;
  isAuthenticated: boolean;
  currentUser: Employee;
  signInAsEmployee: (emailOrId: string) => boolean;
  signOutToMfa: () => void;

  selectedApprovalId: string;
  setSelectedApprovalId: (id: string) => void;
  selectedRiskId: string;
  setSelectedRiskId: (id: string) => void;
  selectedDisputeId: string;
  setSelectedDisputeId: (id: string) => void;

  approvals: ApprovalRequest[];
  pendingApprovalsCount: number;
  approveOrRejectRequest: (id: string, decision: "Approved" | "Rejected", notes: string) => { ok: boolean; error?: string };
  createPaymentRequest: (
    payload: {
      requestType: string;
      txReference: string;
      sourceAccount: string;
      beneficiaryAccountIfsc: string;
      amount: number;
      purpose: string;
      documentName: string;
    },
    asDraft: boolean
  ) => ApprovalRequest;

  riskAlerts: RiskAlert[];
  activeRiskCount: number;
  criticalRiskCount: number;
  resolveRiskAlert: (id: string, action: "Escalated" | "Resolved", notes: string) => void;

  riskRules: RiskRule[];
  toggleRiskRule: (id: string) => void;
  addRiskRule: (name: string, threshold: string, severity: "Critical" | "High" | "Medium") => void;

  reconRecords: ReconRecord[];
  openReconCount: number;
  importBatches: ImportBatch[];
  runAutoMatch: () => number;
  resolveReconRecord: (utr: string, action: "Assigned" | "Escalated") => void;
  addImportBatch: (provider: string, settlementDate: string, fileName: string, recordCount: number) => void;

  scheduledPayments: ScheduledPayment[];
  addScheduledPayment: (accountIfsc: string, amount: number, frequency: string, beneficiary?: string) => void;
  retryScheduledPayment: (id: string) => void;

  disputes: DisputeCase[];
  openDisputesCount: number;
  submitDisputeResolution: (id: string, outcomeType: string, notes: string) => void;

  employees: Employee[];
  addEmployee: (emp: Omit<Employee, "id" | "initials">) => void;
  updateEmployee: (id: string, updates: Partial<Employee>) => void;

  auditLogs: AuditLogEntry[];
  appendAuditLog: (actor: string, event: string, target: string, outcome: AuditLogEntry["outcome"]) => void;

  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;

  integrations: IntegrationItem[];
  syncIntegration: (id: string) => void;
  dualControlThreshold: string;
  idleSessionTimeout: string;
  saveSettings: (threshold: string, timeout: string) => void;

  aiConversation: AiConversationTurn[];
  addAiTurn: (turn: AiConversationTurn) => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const FinCoreContext = createContext<FinCoreContextValue | null>(null);

export function FinCoreProvider({ children }: { children: React.ReactNode }) {
  const [screen, setScreen] = useState<ScreenId>("overview");
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [currentUser, setCurrentUser] = useState<Employee>(INITIAL_EMPLOYEES[0]);

  const [selectedApprovalId, setSelectedApprovalId] = useState<string>("REQ-5510");
  const [selectedRiskId, setSelectedRiskId] = useState<string>("RSK-9042");
  const [selectedDisputeId, setSelectedDisputeId] = useState<string>("DSP-2041");

  const [approvals, setApprovals] = useState<ApprovalRequest[]>(INITIAL_APPROVALS);
  const [riskAlerts, setRiskAlerts] = useState<RiskAlert[]>(INITIAL_RISK_ALERTS);
  const [riskRules, setRiskRules] = useState<RiskRule[]>(INITIAL_RISK_RULES);
  const [reconRecords, setReconRecords] = useState<ReconRecord[]>(INITIAL_RECON_RECORDS);
  const [importBatches, setImportBatches] = useState<ImportBatch[]>(INITIAL_IMPORT_BATCHES);
  const [scheduledPayments, setScheduledPayments] = useState<ScheduledPayment[]>(INITIAL_SCHEDULED_PAYMENTS);
  const [disputes, setDisputes] = useState<DisputeCase[]>(INITIAL_DISPUTES);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>(INITIAL_INTEGRATIONS);
  const [dualControlThreshold, setDualControlThreshold] = useState<string>("₹1,00,000.00");
  const [idleSessionTimeout, setIdleSessionTimeout] = useState<string>("15 minutes (MFA required)");
  const [aiConversation, setAiConversation] = useState<AiConversationTurn[]>(INITIAL_AI_CONVERSATION);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const appendAuditLog = (
    actor: string,
    event: string,
    target: string,
    outcome: AuditLogEntry["outcome"]
  ) => {
    setAuditLogs((prev) => [
      {
        id: `AUD-${100 + prev.length + 1}`,
        timestamp: formatCurrentIstTimestamp(),
        actor,
        event,
        target,
        outcome,
      },
      ...prev,
    ]);
  };

  const pushNotification = (
    category: NotificationItem["category"],
    title: string,
    description: string,
    targetScreen: ScreenId,
    targetId?: string
  ) => {
    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        category,
        title,
        description,
        timeAgo: "Just now",
        unread: true,
        targetScreen,
        targetId,
      },
      ...prev,
    ]);
  };

  const navigate = (nextScreen: ScreenId, entityId?: string) => {
    if (nextScreen === "approval-details" && entityId) {
      setSelectedApprovalId(entityId);
    } else if (nextScreen === "risk" && entityId) {
      setSelectedRiskId(entityId);
    } else if (nextScreen === "disputes" && entityId) {
      setSelectedDisputeId(entityId);
    }
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const signInAsEmployee = (emailOrId: string): boolean => {
    const q = emailOrId.trim().toLowerCase();
    const matched =
      employees.find(
        (e) => e.email.toLowerCase() === q || e.id.toLowerCase() === q
      ) || employees[0];
    if (matched.status !== "Active") {
      return false;
    }
    setCurrentUser(matched);
    setIsAuthenticated(true);
    setScreen("overview");
    appendAuditLog(
      `${matched.name} (${matched.role})`,
      "MFA Verified Sign-In",
      matched.id,
      "Success"
    );
    showToast(`Signed in as ${matched.name} (${matched.role})`);
    return true;
  };

  const signOutToMfa = () => {
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      "Session Locked / Sign-Out",
      currentUser.id,
      "Logged"
    );
    setIsAuthenticated(false);
    setScreen("login");
  };

  const approveOrRejectRequest = (
    id: string,
    decision: "Approved" | "Rejected",
    notes: string
  ): { ok: boolean; error?: string } => {
    const req = approvals.find((item) => item.id === id);
    if (!req) return { ok: false, error: "Request not found." };
    if (req.makerId === currentUser.id) {
      return {
        ok: false,
        error: `Dual-control violation: ${currentUser.name} is the Maker of ${id} and cannot act as Checker. Switch to Meera Chavan (Checker) or Rohan Verma (Bank Manager).`,
      };
    }

    const cleanNotes =
      notes.trim() ||
      (decision === "Approved"
        ? "Verified invoice & dual-control checks; released to CBS."
        : "Rejected by Checker pending revised documentation.");

    setApprovals((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: decision,
              checkerNotes: cleanNotes,
              checkerName: currentUser.name,
              timeline: [
                ...item.timeline.filter((t) => t.state !== "pending"),
                {
                  label: `${decision} by ${currentUser.name} (${currentUser.role})`,
                  timestamp: formatShortIstTime(),
                  state: decision === "Approved" ? "completed" : "rejected",
                },
              ],
            }
          : item
      )
    );

    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      `${decision} ${req.rail} Request`,
      req.id,
      decision === "Approved" ? "Success" : "Rejected"
    );
    pushNotification(
      "approval",
      `${req.id} ${decision}`,
      `${formatINR(req.amount)} for ${req.beneficiaryName} was ${decision.toLowerCase()} by ${currentUser.name}.`,
      "approval-details",
      req.id
    );
    showToast(`${req.id} marked ${decision}`);
    return { ok: true };
  };

  const createPaymentRequest = (
    payload: {
      requestType: string;
      txReference: string;
      sourceAccount: string;
      beneficiaryAccountIfsc: string;
      amount: number;
      purpose: string;
      documentName: string;
    },
    asDraft: boolean
  ): ApprovalRequest => {
    const rail: ApprovalRequest["rail"] = payload.requestType.startsWith("RTGS")
      ? "RTGS"
      : payload.requestType.startsWith("NEFT")
      ? "NEFT"
      : "IMPS";
    const nextNum = 5511 + approvals.length;
    const id = `REQ-${nextNum}`;
    const priority: ApprovalRequest["priority"] =
      payload.amount >= 500000 ? "High" : payload.amount >= 100000 ? "Medium" : "Low";
    const newReq: ApprovalRequest = {
      id,
      beneficiaryName: payload.purpose.split("(")[0].trim() || "Corporate Beneficiary",
      rail,
      requestType: payload.requestType,
      sourceAccount: payload.sourceAccount,
      beneficiaryAccountIfsc: payload.beneficiaryAccountIfsc,
      txReference: payload.txReference,
      purpose: payload.purpose,
      amount: payload.amount,
      makerName: currentUser.name,
      makerId: currentUser.id,
      submittedAt: formatShortIstTime(),
      priority,
      status: asDraft ? "Draft" : "Pending",
      riskScore: payload.amount >= 500000 ? 22 : 12,
      riskLabel: "Low",
      sanctionsStatus: "Cleared",
      beneficiaryHistory: "Verified trade partner",
      dailyLimitNote: payload.amount >= 100000 ? "Dual-control required" : "Standard queue",
      documentName: payload.documentName || "Supporting_Mandate.pdf",
      documentSize: "380 KB",
      timeline: [
        {
          label: `${asDraft ? "Draft saved" : "Created"} by ${currentUser.name}`,
          timestamp: formatShortIstTime(),
          state: "completed",
        },
        ...(asDraft
          ? []
          : [
              {
                label: "Risk Engine pre-check passed",
                timestamp: formatShortIstTime(),
                state: "completed" as const,
              },
              {
                label: "Assigned to Checker",
                timestamp: "Awaiting authorization",
                state: "pending" as const,
              },
            ]),
      ],
    };

    setApprovals((prev) => [newReq, ...prev]);
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      asDraft ? `Saved Draft ${rail} Request` : `Created ${rail} Request`,
      id,
      "Success"
    );
    if (!asDraft) {
      pushNotification(
        "approval",
        `New Approval Request: ${id}`,
        `${formatINR(payload.amount)} ${rail} request submitted by ${currentUser.name}.`,
        "approval-details",
        id
      );
    }
    showToast(asDraft ? `Draft ${id} saved` : `Submitted ${id} for Checker approval`);
    return newReq;
  };

  const resolveRiskAlert = (id: string, action: "Escalated" | "Resolved", notes: string) => {
    setRiskAlerts((prev) =>
      prev.map((alert) =>
        alert.id === id
          ? {
              ...alert,
              status: action,
              resolutionNotes:
                notes.trim() ||
                (action === "Escalated"
                  ? "Escalated to Compliance STR team with velocity evidence."
                  : "Verified callback with corporate signatory; marked legitimate."),
            }
          : alert
      )
    );
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      action === "Escalated" ? "Escalated Risk Alert to Compliance" : "Resolved Risk Alert",
      id,
      action === "Escalated" ? "Flagged" : "Success"
    );
    showToast(`${id} ${action === "Escalated" ? "escalated to Compliance" : "marked legitimate & resolved"}`);
  };

  const toggleRiskRule = (id: string) => {
    const target = riskRules.find((r) => r.id === id);
    if (!target) return;
    setRiskRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      `${target.enabled ? "Paused" : "Enabled"} Risk Rule`,
      id,
      "Updated"
    );
    showToast(`${id} ${target.enabled ? "paused" : "enabled"}`);
  };

  const addRiskRule = (
    name: string,
    threshold: string,
    severity: "Critical" | "High" | "Medium"
  ) => {
    const nextId = `RUL-${(18 + riskRules.length).toString().padStart(2, "0")}`;
    setRiskRules((prev) => [...prev, { id: nextId, name, threshold, severity, enabled: true }]);
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      `Added Risk Rule (${name})`,
      nextId,
      "Success"
    );
    showToast(`Rule ${nextId} added and activated`);
  };

  const runAutoMatch = (): number => {
    let matchedCount = 0;
    setReconRecords((prev) =>
      prev.map((rec) => {
        if (rec.status === "Mismatch" && rec.cbsAmount - (rec.providerAmount ?? 0) < 5000) {
          matchedCount += 1;
          return {
            ...rec,
            providerAmount: rec.cbsAmount,
            status: "Matched",
            discrepancySummary: "Auto-matched within configured ₹2,000 gateway fee tolerance.",
          };
        }
        return rec;
      })
    );
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      "Executed Reconciliation Auto-Match",
      "JOB-2026-1126",
      "Success"
    );
    showToast(
      matchedCount > 0
        ? `Auto-match resolved ${matchedCount} tolerance item(s)`
        : "Auto-match scan complete — remaining exceptions require manual officer review"
    );
    return matchedCount;
  };

  const resolveReconRecord = (utr: string, action: "Assigned" | "Escalated") => {
    setReconRecords((prev) =>
      prev.map((rec) =>
        rec.utr === utr
          ? {
              ...rec,
              status: action,
              assignedOfficer: action === "Assigned" ? "Siddharth Rao" : rec.assignedOfficer,
            }
          : rec
      )
    );
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      action === "Assigned" ? "Assigned Recon Exception" : "Escalated Exception to Provider",
      utr,
      "Updated"
    );
    showToast(`${utr} ${action === "Assigned" ? "assigned to Siddharth Rao" : "escalated to provider"}`);
  };

  const addImportBatch = (
    provider: string,
    settlementDate: string,
    fileName: string,
    recordCount: number
  ) => {
    const id = `IMP-2026-${882 + importBatches.length}`;
    setImportBatches((prev) => [
      {
        id,
        source: fileName,
        provider,
        settlementDate,
        records: recordCount,
        status: "Completed",
      },
      ...prev,
    ]);
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      `Imported Settlement File (${recordCount} rows)`,
      id,
      "Success"
    );
    pushNotification(
      "recon",
      `Import Batch Completed: ${id}`,
      `${fileName} ingested (${recordCount.toLocaleString("en-IN")} records) via ${provider}.`,
      "reconciliation"
    );
    showToast(`Imported ${fileName} (${recordCount.toLocaleString("en-IN")} records)`);
  };

  const addScheduledPayment = (
    accountIfsc: string,
    amount: number,
    frequency: string,
    beneficiary?: string
  ) => {
    const id = `SCH-${3319 + scheduledPayments.length}`;
    setScheduledPayments((prev) => [
      {
        id,
        beneficiary: beneficiary?.trim() || "Corporate Vendor Mandate",
        accountIfsc,
        frequency: frequency === "Monthly" ? "Monthly (1st)" : frequency === "Weekly" ? "Weekly (Fri)" : "Once",
        nextRun: "27 Nov 2026, 09:00 IST",
        amount,
        status: "Scheduled",
      },
      ...prev,
    ]);
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      `Created Scheduled Payment (${frequency})`,
      id,
      "Success"
    );
    showToast(`Scheduled payment ${id} saved`);
  };

  const retryScheduledPayment = (id: string) => {
    setScheduledPayments((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "Executed" } : p))
    );
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      "Retried Scheduled Payment (Idempotency Safe)",
      id,
      "Success"
    );
    showToast(`${id} executed safely`);
  };

  const submitDisputeResolution = (id: string, outcomeType: string, notes: string) => {
    const nextStatus: DisputeCase["status"] = outcomeType.includes("Reject")
      ? "Rejected"
      : outcomeType.includes("Chargeback")
      ? "Chargeback Raised"
      : "Resolved";

    setDisputes((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              status: nextStatus,
              outcomeType,
              resolutionNotes:
                notes.trim() || "Confirmed NPCI timeout; processed per RBI T+1 mandate.",
              timeline: [
                ...d.timeline,
                {
                  label: `${outcomeType} by ${currentUser.name}`,
                  timestamp: formatShortIstTime(),
                  state: nextStatus === "Rejected" ? "rejected" : "completed",
                },
              ],
            }
          : d
      )
    );
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      `Dispute ${outcomeType}`,
      id,
      nextStatus === "Rejected" ? "Rejected" : "Success"
    );
    showToast(`${id} updated: ${outcomeType}`);
  };

  const addEmployee = (emp: Omit<Employee, "id" | "initials">) => {
    const id = `FC-${1090 + employees.length}`;
    const initials = emp.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join("");
    setEmployees((prev) => [...prev, { ...emp, id, initials: initials || "EM" }]);
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      `Provisioned Employee (${emp.role})`,
      id,
      "Success"
    );
    showToast(`Employee ${emp.name} (${id}) added`);
  };

  const updateEmployee = (id: string, updates: Partial<Employee>) => {
    setEmployees((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
    );
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      "Updated Employee RBAC Profile",
      id,
      "Updated"
    );
    showToast(`Updated profile for ${id}`);
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast("All notifications marked as read");
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  };

  const syncIntegration = (id: string) => {
    setIntegrations((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, lastSynced: "Just now", badge: "Connected" } : item
      )
    );
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      "Verified Integration Health Sync",
      id,
      "Success"
    );
    showToast(`Health check passed for ${id}`);
  };

  const saveSettings = (threshold: string, timeout: string) => {
    setDualControlThreshold(threshold);
    setIdleSessionTimeout(timeout);
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      "Updated Bank Security Policy",
      "POLICY-CFG",
      "Updated"
    );
    showToast("Bank & integration configuration saved");
  };

  const addAiTurn = (turn: AiConversationTurn) => {
    setAiConversation((prev) => [...prev, turn]);
    appendAuditLog(
      `${currentUser.name} (${currentUser.role})`,
      "AI Assistant Query",
      turn.execId,
      "Logged"
    );
  };

  const pendingApprovalsCount = approvals.filter((a) => a.status === "Pending").length + 9;
  const activeRiskCount = riskAlerts.filter((r) => r.status === "Hold Active").length + 2;
  const criticalRiskCount = riskAlerts.filter(
    (r) => r.status === "Hold Active" && r.severity === "Critical"
  ).length;
  const openReconCount =
    reconRecords.filter((r) => r.status === "Unmatched" || r.status === "Mismatch").length + 3;
  const openDisputesCount =
    disputes.filter((d) => d.status === "Under Investigation").length + 5;
  const unreadNotificationsCount = notifications.filter((n) => n.unread).length;

  return (
    <FinCoreContext.Provider
      value={{
        screen,
        navigate,
        isAuthenticated,
        currentUser,
        signInAsEmployee,
        signOutToMfa,
        selectedApprovalId,
        setSelectedApprovalId,
        selectedRiskId,
        setSelectedRiskId,
        selectedDisputeId,
        setSelectedDisputeId,
        approvals,
        pendingApprovalsCount,
        approveOrRejectRequest,
        createPaymentRequest,
        riskAlerts,
        activeRiskCount,
        criticalRiskCount,
        resolveRiskAlert,
        riskRules,
        toggleRiskRule,
        addRiskRule,
        reconRecords,
        openReconCount,
        importBatches,
        runAutoMatch,
        resolveReconRecord,
        addImportBatch,
        scheduledPayments,
        addScheduledPayment,
        retryScheduledPayment,
        disputes,
        openDisputesCount,
        submitDisputeResolution,
        employees,
        addEmployee,
        updateEmployee,
        auditLogs,
        appendAuditLog,
        notifications,
        unreadNotificationsCount,
        markAllNotificationsRead,
        markNotificationRead,
        integrations,
        syncIntegration,
        dualControlThreshold,
        idleSessionTimeout,
        saveSettings,
        aiConversation,
        addAiTurn,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </FinCoreContext.Provider>
  );
}

export function useFinCore() {
  const ctx = useContext(FinCoreContext);
  if (!ctx) throw new Error("useFinCore must be used inside FinCoreProvider");
  return ctx;
}
