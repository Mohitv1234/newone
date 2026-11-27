import React, { useMemo, useState } from "react";
import { UserPlus, X } from "lucide-react";
import { AppShell } from "../components/AppShell";
import { useFinCore } from "../context/FinCoreContext";
import { ENTERPRISE_ROLES } from "../data/initialData";
import type { Employee, EnterpriseRole } from "../types";

function roleBadgeClass(role: EnterpriseRole) {
  if (role === "Maker") return "bg-teal-container text-on-teal-container";
  if (role === "Checker") return "bg-success-container text-on-success-container";
  if (role === "Bank Administrator" || role === "Bank Manager")
    return "bg-primary/10 text-primary";
  return "bg-surface-muted text-ink";
}

export function UserManagementView() {
  const { employees, addEmployee, updateEmployee } = useFinCore();
  const [roleFilter, setRoleFilter] = useState<EnterpriseRole | "All">("All");

  // Add Employee modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<EnterpriseRole>("Maker");
  const [newMfa, setNewMfa] = useState(true);

  // Edit Employee modal state
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [editRole, setEditRole] = useState<EnterpriseRole>("Maker");
  const [editMfa, setEditMfa] = useState(true);
  const [editStatus, setEditStatus] = useState<"Active" | "Suspended">("Active");

  const filteredEmployees = useMemo(() => {
    if (roleFilter === "All") return employees;
    return employees.filter((e) => e.role === roleFilter);
  }, [employees, roleFilter]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    addEmployee({
      name: newName.trim(),
      email: newEmail.trim().toLowerCase(),
      role: newRole,
      mfaEnforced: newMfa,
      status: "Active",
    });
    setNewName("");
    setNewEmail("");
    setNewRole("Maker");
    setNewMfa(true);
    setAddModalOpen(false);
  };

  const openEditModal = (emp: Employee) => {
    setEditingEmployee(emp);
    setEditRole(emp.role);
    setEditMfa(emp.mfaEnforced);
    setEditStatus(emp.status);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmployee) return;
    updateEmployee(editingEmployee.id, {
      role: editRole,
      mfaEnforced: editMfa,
      status: editStatus,
    });
    setEditingEmployee(null);
  };

  return (
    <AppShell
      breadcrumbParent="Administration"
      breadcrumbCurrent="User & Role Management"
      pageTitle="User & Role Management"
      topbarRight={
        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors"
        >
          <UserPlus className="w-4 h-4" aria-hidden="true" />
          <span>Add employee</span>
        </button>
      }
    >
      <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto flex flex-col gap-6">
        {/* Role Overview Filter Bar */}
        <section className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="font-headline text-[14px] font-semibold text-ink">
              Active Enterprise Roles ({ENTERPRISE_ROLES.length})
            </h2>
            {roleFilter !== "All" && (
              <button
                type="button"
                onClick={() => setRoleFilter("All")}
                className="text-[12px] font-semibold text-primary hover:underline"
              >
                Show all employees ({employees.length})
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {ENTERPRISE_ROLES.map((role) => {
              const isSelected = roleFilter === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRoleFilter(isSelected ? "All" : role)}
                  className={`text-[12px] font-semibold px-3 py-1 rounded-full transition-all ${roleBadgeClass(
                    role
                  )} ${
                    isSelected
                      ? "ring-2 ring-primary ring-offset-1"
                      : "hover:opacity-85"
                  }`}
                >
                  {role}
                </button>
              );
            })}
          </div>
        </section>

        {/* Employee Directory Table */}
        <section className="bg-surface-card border border-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="font-headline text-[17px] font-semibold text-ink">
                Employee Directory
              </h2>
              <p className="text-[13px] text-ink-muted">
                Showing {filteredEmployees.length} of {employees.length} RBAC-provisioned operators
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-low border-y border-border">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Emp ID
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Employee
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Assigned Role
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    MFA
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-[12px] font-medium text-ink-muted">
                    Status
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 text-[12px] font-medium text-ink-muted text-right"
                  >
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-surface-low transition-colors">
                    <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-ink tabular-nums">
                      {emp.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[12px] font-semibold shrink-0">
                          {emp.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-ink truncate">
                            {emp.name}
                          </p>
                          <p className="font-mono text-[11px] text-ink-muted truncate">
                            {emp.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap ${roleBadgeClass(
                          emp.role
                        )}`}
                      >
                        {emp.role}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`font-mono text-[12px] font-medium ${
                          emp.mfaEnforced ? "text-on-success-container" : "text-warning"
                        }`}
                      >
                        {emp.mfaEnforced ? "Enforced" : "Optional"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                          emp.status === "Active"
                            ? "bg-success-container text-on-success-container"
                            : "bg-error-container text-on-error-container"
                        }`}
                      >
                        {emp.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openEditModal(emp)}
                        className="text-[13px] font-semibold text-primary hover:underline"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Add Employee Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleAddSubmit}
            className="bg-surface-card border border-border rounded-xl max-w-md w-full p-6 flex flex-col gap-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-[17px] font-semibold text-ink">
                Provision Bank Employee
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1 rounded-lg text-ink-muted hover:bg-surface-low"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label htmlFor="emp-name" className="text-[12px] font-medium text-ink-muted">
                Full Name
              </label>
              <input
                id="emp-name"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Tanvi Joshi"
                className="mt-1 w-full rounded-lg border border-border bg-surface-card px-3 py-2 text-[13px] text-ink"
              />
            </div>

            <div>
              <label htmlFor="emp-email" className="text-[12px] font-medium text-ink-muted">
                Corporate Email
              </label>
              <input
                id="emp-email"
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="tanvi.joshi@sahyadribank.in"
                className="mt-1 w-full rounded-lg border border-border bg-surface-card px-3 py-2 font-mono text-[13px] text-ink"
              />
            </div>

            <div>
              <label htmlFor="emp-role" className="text-[12px] font-medium text-ink-muted">
                Assigned Enterprise Role
              </label>
              <select
                id="emp-role"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as EnterpriseRole)}
                className="mt-1 w-full rounded-lg border border-border bg-surface-card px-3 py-2 text-[13px] text-ink"
              >
                {ENTERPRISE_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 text-[13px] text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={newMfa}
                onChange={(e) => setNewMfa(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary"
              />
              <span>Enforce hardware / TOTP MFA on every login</span>
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-border text-[13px] font-semibold text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container"
              >
                Provision employee
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Employee Modal */}
      {editingEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleEditSubmit}
            className="bg-surface-card border border-border rounded-xl max-w-md w-full p-6 flex flex-col gap-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-headline text-[17px] font-semibold text-ink">
                  Edit RBAC Profile
                </h3>
                <p className="font-mono text-[12px] text-ink-muted">
                  {editingEmployee.id} · {editingEmployee.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingEmployee(null)}
                className="p-1 rounded-lg text-ink-muted hover:bg-surface-low"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label htmlFor="edit-role" className="text-[12px] font-medium text-ink-muted">
                Assigned Role
              </label>
              <select
                id="edit-role"
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as EnterpriseRole)}
                className="mt-1 w-full rounded-lg border border-border bg-surface-card px-3 py-2 text-[13px] text-ink"
              >
                {ENTERPRISE_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="edit-status" className="text-[12px] font-medium text-ink-muted">
                Account Status
              </label>
              <select
                id="edit-status"
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as "Active" | "Suspended")}
                className="mt-1 w-full rounded-lg border border-border bg-surface-card px-3 py-2 text-[13px] text-ink"
              >
                <option value="Active">Active</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-[13px] text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={editMfa}
                onChange={(e) => setEditMfa(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary"
              />
              <span>MFA Enforced</span>
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setEditingEmployee(null)}
                className="px-4 py-2 rounded-lg border border-border text-[13px] font-semibold text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container"
              >
                Save changes
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
