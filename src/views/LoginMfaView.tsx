import React, { useRef, useState } from "react";
import { Landmark, Lock, LogIn, ShieldCheck } from "lucide-react";
import { useFinCore } from "../context/FinCoreContext";

export function LoginMfaView() {
  const { signInAsEmployee, employees } = useFinCore();
  const [email, setEmail] = useState("rohan.verma@sahyadribank.in");
  const [password, setPassword] = useState("••••••••••••");
  const [digits, setDigits] = useState(["4", "8", "2", "9", "1", "6"]);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const handleDigitChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password.trim()) {
      setError("Employee ID/email and password are required.");
      return;
    }
    if (digits.some((d) => d === "")) {
      setError("Please enter all 6 digits of your authenticator MFA token.");
      return;
    }
    const ok = signInAsEmployee(email);
    if (!ok) {
      setError("Account is suspended. Contact Bank Administrator.");
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface">
      {/* Left Brand & Institutional Trust Panel (#111827) */}
      <section className="hidden lg:flex lg:col-span-5 bg-sidebar text-on-sidebar p-8 flex-col justify-between min-h-screen">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-md bg-emerald text-on-emerald flex items-center justify-center shrink-0">
            <Landmark className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-headline text-[17px] font-semibold text-on-sidebar leading-none">
              FINCORE
            </p>
            <p className="text-[12px] font-medium text-sidebar-muted mt-1">
              Intelligent Banking Operations
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6 max-w-md">
          <h1 className="font-headline text-[34px] leading-[42px] tracking-[-0.5px] font-bold text-on-sidebar [text-wrap:balance]">
            Governed operations for modern banking teams.
          </h1>
          <p className="text-[14px] leading-[22px] text-sidebar-muted">
            Centralize Maker–Checker approvals, real-time transaction risk, automated
            reconciliation, and audit-ready dispute resolution alongside your core banking system.
          </p>

          <div className="flex flex-col gap-2.5 pt-4 border-t border-sidebar-active">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald shrink-0" aria-hidden="true" />
              <span className="text-[13px] text-on-sidebar">
                Role-based access &amp; strict Maker–Checker separation
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-emerald shrink-0" aria-hidden="true" />
              <span className="text-[13px] text-on-sidebar">
                2FA / MFA enforced for all financial operations
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-sidebar-muted">
          <span className="font-mono text-[12px]">Sahyadri Co-op Bank • Core Sync v2.4</span>
          <span className="text-[12px] font-semibold">RBI Audit Ready</span>
        </div>
      </section>

      {/* Right Authentication Card */}
      <main className="lg:col-span-7 flex items-center justify-center p-6 sm:p-8 min-h-screen bg-surface">
        <div className="w-full max-w-md bg-surface-card border border-border rounded-[14px] p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-on-teal-container bg-teal-container px-2.5 py-1 rounded-full">
                Employee Portal
              </span>
              <span className="font-mono text-[12px] text-ink-muted">PROD-IN-01</span>
            </div>
            <h2 className="font-headline text-[26px] font-bold tracking-[-0.25px] text-ink mt-1">
              Sign in to FinCore
            </h2>
            <p className="text-[13px] text-ink-muted">
              Enter your bank employee credentials and MFA token.
            </p>
          </div>

          {/* Quick Demo Employee Switcher */}
          <div className="flex flex-wrap gap-1.5">
            {employees.slice(0, 4).map((emp) => (
              <button
                key={emp.id}
                type="button"
                onClick={() => setEmail(emp.email)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                  email.toLowerCase() === emp.email.toLowerCase()
                    ? "bg-success-container text-on-success-container border-success/30"
                    : "bg-surface-low text-ink-muted border-border hover:text-ink"
                }`}
              >
                {emp.name} ({emp.role})
              </button>
            ))}
          </div>

          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-1">
              <label htmlFor="emp-id" className="text-[13px] font-semibold text-ink">
                Employee ID or Bank Email
              </label>
              <input
                id="emp-id"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface-card px-3.5 py-2 text-[14px] text-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label htmlFor="emp-pass" className="text-[13px] font-semibold text-ink">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setForgotNotice(true)}
                  className="text-[12px] font-medium text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <input
                id="emp-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface-card px-3.5 py-2 text-[14px] text-ink focus:border-primary focus:outline-none"
              />
            </div>

            {forgotNotice && (
              <p className="text-[12px] text-on-teal-container bg-teal-container/60 border border-teal-container rounded-lg px-3 py-2">
                Password resets require branch IT verification and hardware MFA token re-issuance.
              </p>
            )}

            {/* MFA Verification Step */}
            <div className="p-4 rounded-xl bg-surface-low border border-border flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-ink">MFA Verification Code</span>
                <span className="text-[12px] font-semibold text-on-success-container bg-success-container px-2.5 py-0.5 rounded-full">
                  Authenticator App
                </span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {digits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    aria-label={`Digit ${idx + 1}`}
                    className="text-center rounded-lg border border-border bg-surface-card py-2 font-mono text-[13px] font-medium text-ink focus:border-primary focus:outline-none"
                  />
                ))}
              </div>
            </div>

            {error && (
              <p className="text-[12px] font-medium text-on-error-container bg-error-container px-3 py-2 rounded-lg">
                {error}
              </p>
            )}

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="rounded border-ink-subtle text-primary focus:ring-primary"
                />
                <span className="text-[13px] text-ink-muted">
                  Remember trusted workstation (8h)
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container transition-colors text-[13px] font-semibold"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Verify &amp; sign in</span>
            </button>
          </form>

          <p className="font-mono text-[12px] text-ink-muted text-center">
            All login attempts are logged for audit compliance.
          </p>
        </div>
      </main>
    </div>
  );
}
