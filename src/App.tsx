/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FinCoreProvider, useFinCore } from "./context/FinCoreContext";
import { AiAssistantView } from "./views/AiAssistantView";
import { ApprovalDetailsView } from "./views/ApprovalDetailsView";
import { AuditLogsView } from "./views/AuditLogsView";
import { CreatePaymentRequestView } from "./views/CreatePaymentRequestView";
import { DashboardView } from "./views/DashboardView";
import { DisputeDetailsView } from "./views/DisputeDetailsView";
import { ImportTransactionsView } from "./views/ImportTransactionsView";
import { LoginMfaView } from "./views/LoginMfaView";
import { NotificationsView } from "./views/NotificationsView";
import { PendingApprovalsView } from "./views/PendingApprovalsView";
import { ReconciliationView } from "./views/ReconciliationView";
import { RiskInvestigationView } from "./views/RiskInvestigationView";
import { RiskRulesView } from "./views/RiskRulesView";
import { ScheduledPaymentsView } from "./views/ScheduledPaymentsView";
import { SettingsView } from "./views/SettingsView";
import { UserManagementView } from "./views/UserManagementView";

function FinCoreRouter() {
  const { screen, isAuthenticated } = useFinCore();

  if (!isAuthenticated || screen === "login") {
    return <LoginMfaView />;
  }

  switch (screen) {
    case "overview":
      return <DashboardView />;
    case "approvals":
      return <PendingApprovalsView />;
    case "approval-details":
      return <ApprovalDetailsView />;
    case "create-request":
      return <CreatePaymentRequestView />;
    case "risk":
      return <RiskInvestigationView />;
    case "risk-rules":
      return <RiskRulesView />;
    case "reconciliation":
      return <ReconciliationView />;
    case "import-transactions":
      return <ImportTransactionsView />;
    case "scheduled-payments":
      return <ScheduledPaymentsView />;
    case "disputes":
      return <DisputeDetailsView />;
    case "ai-assistant":
      return <AiAssistantView />;
    case "audit-logs":
      return <AuditLogsView />;
    case "users":
      return <UserManagementView />;
    case "settings":
      return <SettingsView />;
    case "notifications":
      return <NotificationsView />;
    default:
      return <DashboardView />;
  }
}

export default function App() {
  return (
    <FinCoreProvider>
      <FinCoreRouter />
    </FinCoreProvider>
  );
}
