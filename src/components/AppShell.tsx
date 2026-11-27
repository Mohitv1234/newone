import React, { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  Bot,
  CalendarClock,
  Gavel,
  HelpCircle,
  Landmark,
  LayoutDashboard,
  Lock,
  Menu,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  UserCog,
  X,
} from "lucide-react";
import { useFinCore } from "../context/FinCoreContext";
import type { ScreenId } from "../types";
import { formatINR } from "../utils/formatters";

interface AppShellProps {
  breadcrumbParent: string;
  breadcrumbCurrent: string;
  pageTitle: string;
  topbarRight?: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({
  breadcrumbParent,
  breadcrumbCurrent,
  pageTitle,
  topbarRight,
  children,
}: AppShellProps) {
  const {
    screen,
    navigate,
    currentUser,
    employees,
    signInAsEmployee,
    signOutToMfa,
    pendingApprovalsCount,
    activeRiskCount,
    openReconCount,
    openDisputesCount,
    unreadNotificationsCount,
    approvals,
    riskAlerts,
    reconRecords,
    disputes,
    toastMessage,
  } = useFinCore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const navItems: Array<{
    id: ScreenId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    matchScreens: ScreenId[];
    badge?: number;
    badgeTone?: "emerald" | "error" | "muted";
  }> = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      matchScreens: ["overview", "notifications"],
    },
    {
      id: "approvals",
      label: "Approvals & Requests",
      icon: ShieldCheck,
      matchScreens: ["approvals", "approval-details", "create-request"],
      badge: pendingApprovalsCount,
      badgeTone: "emerald",
    },
    {
      id: "risk",
      label: "Transaction Risk",
      icon: ShieldAlert,
      matchScreens: ["risk", "risk-rules"],
      badge: activeRiskCount,
      badgeTone: "error",
    },
    {
      id: "reconciliation",
      label: "Reconciliation",
      icon: ArrowLeftRight,
      matchScreens: ["reconciliation", "import-transactions"],
      badge: openReconCount,
      badgeTone: "muted",
    },
    {
      id: "scheduled-payments",
      label: "Scheduled Payments",
      icon: CalendarClock,
      matchScreens: ["scheduled-payments"],
    },
    {
      id: "disputes",
      label: "Dispute Management",
      icon: Gavel,
      matchScreens: ["disputes"],
      badge: openDisputesCount,
      badgeTone: "muted",
    },
    {
      id: "ai-assistant",
      label: "AI Banking Assistant",
      icon: Bot,
      matchScreens: ["ai-assistant"],
    },
    {
      id: "audit-logs",
      label: "Reports & Analytics",
      icon: BarChart3,
      matchScreens: ["audit-logs"],
    },
    {
      id: "users",
      label: "User Management",
      icon: UserCog,
      matchScreens: ["users"],
    },
    {
      id: "settings",
      label: "Settings",
      icon: Settings,
      matchScreens: ["settings"],
    },
  ];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{
      id: string;
      title: string;
      subtitle: string;
      screen: ScreenId;
      entityId?: string;
    }> = [];

    for (const a of approvals) {
      if (
        a.id.toLowerCase().includes(q) ||
        a.beneficiaryName.toLowerCase().includes(q) ||
        a.beneficiaryAccountIfsc.toLowerCase().includes(q) ||
        a.txReference.toLowerCase().includes(q)
      ) {
        results.push({
          id: a.id,
          title: `${a.id} · ${a.beneficiaryName}`,
          subtitle: `${a.rail} · ${formatINR(a.amount)} · ${a.status}`,
          screen: "approval-details",
          entityId: a.id,
        });
      }
    }

    for (const r of riskAlerts) {
      if (
        r.id.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.accountCode.toLowerCase().includes(q)
      ) {
        results.push({
          id: r.id,
          title: `${r.id} · ${r.customerName}`,
          subtitle: `${r.severity} Risk · ${formatINR(r.exposureAmount)}`,
          screen: "risk",
          entityId: r.id,
        });
      }
    }

    for (const rec of reconRecords) {
      if (rec.utr.toLowerCase().includes(q) || rec.provider.toLowerCase().includes(q)) {
        results.push({
          id: rec.utr,
          title: `${rec.utr} · ${rec.provider}`,
          subtitle: `CBS ${formatINR(rec.cbsAmount)} · ${rec.status}`,
          screen: "reconciliation",
        });
      }
    }

    for (const d of disputes) {
      if (
        d.id.toLowerCase().includes(q) ||
        d.customerName.toLowerCase().includes(q) ||
        d.originalTxnId.toLowerCase().includes(q)
      ) {
        results.push({
          id: d.id,
          title: `${d.id} · ${d.customerName}`,
          subtitle: `${d.category} · ${formatINR(d.amount)}`,
          screen: "disputes",
          entityId: d.id,
        });
      }
    }

    return results.slice(0, 6);
  }, [searchQuery, approvals, riskAlerts, reconRecords, disputes]);

  const SidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-6 p-4">
        <button
          type="button"
          onClick={() => {
            navigate("overview");
            setMobileMenuOpen(false);
          }}
          className="flex items-center gap-2.5 px-2 py-1 text-left rounded-md hover:bg-sidebar-active/60 transition-colors"
        >
          <div className="w-9 h-9 rounded-md bg-emerald text-on-emerald flex items-center justify-center shrink-0">
            <Landmark className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-headline text-[17px] font-semibold text-on-sidebar leading-none tracking-tight">
              FINCORE
            </p>
            <p className="text-[12px] font-medium text-sidebar-muted mt-1">Enterprise Ops</p>
          </div>
        </button>

        <nav aria-label="Primary navigation" className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.matchScreens.includes(screen);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  navigate(item.id);
                  setMobileMenuOpen(false);
                }}
                aria-current={isActive ? "page" : undefined}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-left transition-colors duration-100 whitespace-nowrap ${
                  isActive
                    ? "bg-sidebar-active text-on-sidebar ring-1 ring-emerald/35"
                    : "text-sidebar-muted hover:bg-sidebar-active hover:text-on-sidebar"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? "text-emerald" : "text-sidebar-muted"
                    }`}
                  />
                  <span className="text-[13px] font-semibold truncate">{item.label}</span>
                </span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span
                    className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums shrink-0 ${
                      item.badgeTone === "emerald"
                        ? "bg-emerald text-on-emerald"
                        : item.badgeTone === "error"
                        ? "bg-error text-white"
                        : "bg-sidebar-active text-on-sidebar border border-white/10"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-sidebar-active">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-on-sidebar truncate">Sahyadri Co-op Bank</p>
            <p className="font-mono text-[11px] text-sidebar-muted">CBS-SYNC · LIVE</p>
          </div>
          <button
            type="button"
            onClick={signOutToMfa}
            title="Lock workstation & switch employee"
            className="p-1.5 rounded-md text-sidebar-muted hover:bg-sidebar-active hover:text-on-sidebar transition-colors"
            aria-label="Lock workstation and open MFA login"
          >
            <Lock className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-surface text-ink">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 min-h-screen bg-sidebar text-on-sidebar sticky top-0 h-screen overflow-y-auto">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] bg-sidebar text-on-sidebar min-h-screen z-10 flex flex-col">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-3 right-3 p-1.5 rounded text-sidebar-muted hover:text-on-sidebar"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Persistent White Topbar */}
        <header className="sticky top-0 z-20 h-16 bg-surface-card border-b border-border px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-border text-ink-muted hover:bg-surface-low"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12px] font-medium text-ink-muted">
                <span className="truncate">{breadcrumbParent}</span>
                <span aria-hidden="true">/</span>
                <span className="text-ink truncate">{breadcrumbCurrent}</span>
              </nav>
              <h1 className="font-headline text-[17px] font-semibold text-ink truncate leading-tight">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {topbarRight}

            {/* Global Search */}
            <div className="relative hidden md:block">
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-low border border-border w-56 lg:w-64 focus-within:border-primary">
                <Search className="w-4 h-4 text-ink-subtle shrink-0" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                  aria-label="Global search"
                  placeholder="Search TXN, IFSC, or case..."
                  className="w-full bg-transparent border-none p-0 text-[13px] text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-0"
                />
              </div>

              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute right-0 mt-1.5 w-80 bg-surface-card border border-border rounded-xl shadow-lg py-1.5 z-40">
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-2 text-[12px] text-ink-muted">
                      No matching requests, alerts, UTRs, or cases.
                    </p>
                  ) : (
                    searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onMouseDown={() => {
                          navigate(res.screen, res.entityId);
                          setSearchQuery("");
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-surface-low transition-colors flex flex-col gap-0.5"
                      >
                        <span className="text-[13px] font-semibold text-ink truncate">
                          {res.title}
                        </span>
                        <span className="font-mono text-[11px] text-ink-muted truncate">
                          {res.subtitle}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Notifications Bell */}
            <button
              type="button"
              onClick={() => navigate("notifications")}
              aria-label="Notifications"
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg bg-surface-card border border-border text-ink-muted hover:bg-surface-low transition-colors"
            >
              <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error" />
              )}
            </button>

            {/* Help & Documentation */}
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Help and documentation"
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg bg-surface-card border border-border text-ink-muted hover:bg-surface-low transition-colors"
            >
              <HelpCircle className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>

            {/* User Profile + Role Switcher */}
            <div className="relative pl-2 sm:pl-3 border-l border-border">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="flex items-center gap-2.5 text-left rounded-lg hover:bg-surface-low px-1.5 py-1 transition-colors"
                aria-expanded={profileMenuOpen}
              >
                <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                  <span className="text-[13px] font-semibold">{currentUser.initials}</span>
                </div>
                <div className="hidden sm:block">
                  <p className="text-[13px] font-semibold text-ink leading-tight whitespace-nowrap">
                    {currentUser.name}
                  </p>
                  <p className="text-[12px] font-medium text-ink-muted leading-tight whitespace-nowrap">
                    {currentUser.role}
                  </p>
                </div>
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-surface-card border border-border rounded-xl shadow-lg p-2 z-40">
                  <div className="px-2.5 py-2 border-b border-border mb-1.5">
                    <p className="text-[12px] font-semibold text-ink">
                      Switch Active Operator (RBAC)
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      Test Maker–Checker separation across roles
                    </p>
                  </div>
                  <div className="max-h-56 overflow-y-auto flex flex-col gap-0.5">
                    {employees.slice(0, 6).map((emp) => (
                      <button
                        key={emp.id}
                        type="button"
                        onClick={() => {
                          signInAsEmployee(emp.id);
                          setProfileMenuOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[12px] flex items-center justify-between transition-colors ${
                          emp.id === currentUser.id
                            ? "bg-success-container/60 text-on-success-container font-semibold"
                            : "text-ink hover:bg-surface-low"
                        }`}
                      >
                        <span>{emp.name}</span>
                        <span className="text-[11px] text-ink-muted">{emp.role}</span>
                      </button>
                    ))}
                  </div>
                  <div className="pt-1.5 mt-1.5 border-t border-border">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        signOutToMfa();
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold text-error hover:bg-error-container/40 transition-colors"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Lock Workstation (MFA Login)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Workspace Body */}
        {children}
      </div>

      {/* Help Modal */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-surface-card border border-border rounded-xl max-w-lg w-full p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[18px] font-semibold text-ink">
                FinCore Operations Guide &amp; Dual-Control Policy
              </h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="p-1 rounded-lg text-ink-muted hover:bg-surface-low"
                aria-label="Close help"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3 text-[13px] text-ink-muted leading-relaxed">
              <p>
                <strong className="text-ink">Maker–Checker Dual Control:</strong> Payment requests
                created by a Maker (such as Aarav Kulkarni) require authorization from a distinct
                Checker or Bank Manager before release to Core Banking.
              </p>
              <p>
                <strong className="text-ink">AI Banking Assistant Guardrail:</strong> The Gemini
                coordinator agent operates strictly read-only. It can query queues, risk flags, and
                reconciliation gaps, but cannot release funds or override holds.
              </p>
              <p>
                <strong className="text-ink">Audit Compliance:</strong> Every approval, rejection,
                risk escalation, rule change, and CSV import is recorded in Reports &amp; Analytics
                under Immutable Audit Logs.
              </p>
            </div>
            <div className="flex justify-end pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Non-intrusive Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-sidebar text-on-sidebar border border-emerald/40 rounded-lg px-4 py-3 shadow-lg flex items-center gap-2.5 text-[13px] font-medium"
        >
          <ShieldCheck className="w-4 h-4 text-emerald shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
