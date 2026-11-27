export type ScreenId =
  | "login"
  | "overview"
  | "approvals"
  | "approval-details"
  | "create-request"
  | "risk"
  | "risk-rules"
  | "reconciliation"
  | "import-transactions"
  | "scheduled-payments"
  | "disputes"
  | "ai-assistant"
  | "audit-logs"
  | "users"
  | "settings"
  | "notifications";

export type EnterpriseRole =
  | "Bank Administrator"
  | "Bank Manager"
  | "Maker"
  | "Checker"
  | "Risk Analyst"
  | "Reconciliation Officer"
  | "Payment Officer"
  | "Dispute Officer"
  | "Auditor";

export interface Employee {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: EnterpriseRole;
  mfaEnforced: boolean;
  status: "Active" | "Suspended";
}

export interface TimelineEntry {
  label: string;
  timestamp: string;
  state: "completed" | "pending" | "rejected";
}

export interface ApprovalRequest {
  id: string;
  beneficiaryName: string;
  rail: "RTGS" | "NEFT" | "IMPS";
  requestType: string;
  sourceAccount: string;
  beneficiaryAccountIfsc: string;
  txReference: string;
  purpose: string;
  amount: number;
  makerName: string;
  makerId: string;
  submittedAt: string;
  priority: "High" | "Medium" | "Low";
  status: "Pending" | "Approved" | "Rejected" | "Draft";
  riskScore: number;
  riskLabel: "Low" | "Medium" | "High";
  sanctionsStatus: string;
  beneficiaryHistory: string;
  dailyLimitNote: string;
  documentName: string;
  documentSize: string;
  checkerNotes?: string;
  checkerName?: string;
  timeline: TimelineEntry[];
}

export interface RiskRuleTrigger {
  ruleId: string;
  title: string;
  detail: string;
  points: number;
  tone: "error" | "warning";
}

export interface CustomerTransfer {
  txnId: string;
  time: string;
  beneficiaryIfsc: string;
  amount: number;
}

export interface RiskAlert {
  id: string;
  title: string;
  severity: "Critical" | "High" | "Medium";
  score: number;
  status: "Hold Active" | "Escalated" | "Resolved";
  customerName: string;
  accountCode: string;
  flaggedAt: string;
  exposureAmount: number;
  triggers: RiskRuleTrigger[];
  recentTransfers: CustomerTransfer[];
  resolutionNotes?: string;
}

export interface RiskRule {
  id: string;
  name: string;
  threshold: string;
  severity: "Critical" | "High" | "Medium";
  enabled: boolean;
}

export interface ReconRecord {
  utr: string;
  provider: string;
  cbsAmount: number;
  providerAmount: number | null;
  status: "Unmatched" | "Mismatch" | "Matched" | "Assigned" | "Escalated";
  discrepancySummary: string;
  assignedOfficer?: string;
}

export interface ImportBatch {
  id: string;
  source: string;
  provider: string;
  settlementDate: string;
  records: number;
  status: "Completed" | "Processing";
}

export interface ScheduledPayment {
  id: string;
  beneficiary: string;
  accountIfsc: string;
  frequency: string;
  nextRun: string;
  amount: number;
  status: "Scheduled" | "Executed" | "Retry due" | "Paused";
}

export interface DisputeCase {
  id: string;
  customerName: string;
  customerId: string;
  category: string;
  description: string;
  registeredAt: string;
  tatRemaining: string;
  amount: number;
  status: "Under Investigation" | "Resolved" | "Chargeback Raised" | "Rejected";
  originalTxnId: string;
  npciStatus: string;
  evidenceName: string;
  evidenceSource: string;
  assignedOfficer: string;
  outcomeType?: string;
  resolutionNotes?: string;
  timeline: TimelineEntry[];
}

export interface NotificationItem {
  id: string;
  category: "risk" | "approval" | "recon" | "dispute" | "system";
  title: string;
  description: string;
  timeAgo: string;
  unread: boolean;
  targetScreen: ScreenId;
  targetId?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  event: string;
  target: string;
  outcome: "Flagged" | "Success" | "Logged" | "Rejected" | "Updated";
}

export interface IntegrationItem {
  id: string;
  name: string;
  endpoint: string;
  badge: "Connected" | "Governed" | "Degraded";
  lastSynced: string;
}

export interface AiHighlight {
  id: string;
  category: "approval" | "risk" | "recon" | "dispute" | "scheduled";
  title: string;
  subtitle: string;
  badge: string;
  badgeTone: "warning" | "error" | "success" | "teal";
}

export interface AiTraceStep {
  agentName: string;
  toolCall: string;
}

export interface AiConversationTurn {
  id: string;
  prompt: string;
  execId: string;
  latencyLabel: string;
  summary: string;
  highlights: AiHighlight[];
  trace: AiTraceStep[];
  error?: string;
}
