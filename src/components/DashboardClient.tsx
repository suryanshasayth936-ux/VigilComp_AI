"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  Bot,
  CheckCircle2,
  Database,
  FileText,
  GitBranch,
  Shield,
  Sparkles,
  User,
} from "lucide-react";
import type {
  ComplianceFramework,
  ControlStatus,
  WorkspaceSnapshot,
} from "@/lib/types";
import { AssessmentModal } from "./AssessmentModal";
import { PolicyStudio } from "./PolicyStudio";
import {
  CopilotAndAuditLog,
  GitHubEvidenceScanner,
} from "./ScannerAndCopilot";
import { ControlStatusBadge, SeverityBadge } from "./StatusBadges";

type ActiveTab = "controls" | "scanner" | "policies" | "copilot";

export function DashboardClient({
  initialSnapshot,
}: {
  initialSnapshot: WorkspaceSnapshot;
}) {
  const [snapshot, setSnapshot] = useState<WorkspaceSnapshot>(initialSnapshot);
  const [activeTab, setActiveTab] = useState<ActiveTab>("controls");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [assessModalOpen, setAssessModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [updatingControlId, setUpdatingControlId] = useState<string | null>(
    null
  );

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 5000);
  }

  function refreshFromUnknown(next: unknown) {
    if (next && typeof next === "object" && "workspace" in next) {
      setSnapshot(next as WorkspaceSnapshot);
    }
  }

  async function handleRunAssessment(payload: {
    companyName: string;
    industry: string;
    targetFramework: ComplianceFramework;
    cloudStack: string;
    githubRepo: string;
    architectureNotes: string;
  }) {
    const res = await fetch("/api/assess", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Assessment failed");
    setSnapshot(data.snapshot);
    setActiveTab("controls");
    notify(
      data.usedFallback
        ? "Updated workspace in offline preview mode (set GEMINI_API_KEY for live Gemini 4 Hydrogen)."
        : `Gemini 4 Hydrogen completed ${payload.targetFramework} gap assessment!`
    );
  }

  async function handleStatusChange(controlId: string, status: ControlStatus) {
    setUpdatingControlId(controlId);
    try {
      const res = await fetch(`/api/controls/${controlId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setSnapshot(data.snapshot);
      notify("Control readiness updated.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not update control.");
    } finally {
      setUpdatingControlId(null);
    }
  }

  const { workspace, controls, policies, scans, auditLogs } = snapshot;
  const compliantCount = controls.filter((c) => c.status === "compliant").length;
  const atRiskCount = controls.filter(
    (c) => c.status === "at_risk" || c.status === "failing"
  ).length;
  const approvedPolicies = policies.filter((p) => p.status === "approved").length;
  const latestScanScore = scans[0]?.overall_score ?? 0;

  const filteredControls =
    statusFilter === "all"
      ? controls
      : controls.filter((c) => c.status === statusFilter);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation */}
      <header className="border-b border-[var(--border-color)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight">
                  VigilComp AI
                </span>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  Inspired by Comp AI
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Autonomous Compliance, Evidence & Policy Copilot
              </p>
            </div>
          </div>

          <nav aria-label="Primary" className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-1 text-xs font-medium"
              title="Database persistence mode"
            >
              <Database className="h-3.5 w-3.5 text-[var(--accent-brand)]" aria-hidden="true" />
              <span>
                {snapshot.storageMode === "supabase"
                  ? "Supabase Postgres"
                  : "Sandbox Store"}
              </span>
            </span>

            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-1 text-xs font-medium"
              title="Gemini API connection status"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-brand)]" aria-hidden="true" />
              <span>
                {snapshot.geminiConfigured
                  ? "Gemini 4 Hydrogen"
                  : "Preview Mode"}
              </span>
            </span>

            <Link
              href="/portfolio"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Developer Portfolio</span>
            </Link>

            <button
              type="button"
              onClick={() => setAssessModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New AI Gap Audit</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Live Status Toast */}
      <div aria-live="polite" className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {toast && (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-200">
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs underline"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* Main Content */}
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6"
      >
        {/* Workspace Hero & KPI Summary */}
        <section className="surface-card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight">
                  {workspace.company_name}
                </h1>
                <span className="rounded-md border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-semibold">
                  {workspace.target_framework}
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  {workspace.industry}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                Stack: <span className="font-medium text-[var(--text-primary)]">{workspace.cloud_stack}</span>
              </p>
            </div>

            <div className="min-w-[200px]">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Audit Readiness Score</span>
                <span className="font-mono text-base text-[var(--accent-brand)]">
                  {workspace.readiness_score}%
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${workspace.readiness_score}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="surface-subtle p-4">
              <div className="flex items-center justify-between text-xs font-medium text-[var(--text-muted)]">
                <span>Controls Passing</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
              </div>
              <div className="mt-2 text-2xl font-bold">
                {compliantCount} / {controls.length}
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {atRiskCount} controls require action
              </p>
            </div>

            <div className="surface-subtle p-4">
              <div className="flex items-center justify-between text-xs font-medium text-[var(--text-muted)]">
                <span>GitHub Evidence</span>
                <GitBranch className="h-4 w-4 text-sky-500" aria-hidden="true" />
              </div>
              <div className="mt-2 text-2xl font-bold">{latestScanScore}%</div>
              <p className="mt-0.5 truncate font-mono text-xs text-[var(--text-muted)]">
                {scans[0]?.repo_full_name || "No repo scanned"}
              </p>
            </div>

            <div className="surface-subtle p-4">
              <div className="flex items-center justify-between text-xs font-medium text-[var(--text-muted)]">
                <span>Policy Coverage</span>
                <FileText className="h-4 w-4 text-amber-500" aria-hidden="true" />
              </div>
              <div className="mt-2 text-2xl font-bold">
                {approvedPolicies} / {policies.length}
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Approved auditor-ready docs
              </p>
            </div>

            <div className="surface-subtle p-4">
              <div className="flex items-center justify-between text-xs font-medium text-[var(--text-muted)]">
                <span>Audit Trail Events</span>
                <Activity className="h-4 w-4 text-purple-500" aria-hidden="true" />
              </div>
              <div className="mt-2 text-2xl font-bold">{auditLogs.length}</div>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Continuous evidence log
              </p>
            </div>
          </div>
        </section>

        {/* Workspace Tab Navigation */}
        <div
          role="tablist"
          aria-label="Compliance workspace sections"
          className="flex flex-wrap gap-2 border-b border-[var(--border-color)] pb-3"
        >
          {(
            [
              { id: "controls", label: "Controls & Gap Matrix", Icon: Shield },
              { id: "scanner", label: "GitHub Evidence Scanner", Icon: GitBranch },
              { id: "policies", label: "AI Policy Studio", Icon: FileText },
              { id: "copilot", label: "Auditor Copilot & Logs", Icon: Bot },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Controls & Gap Table */}
        {activeTab === "controls" && (
          <section className="surface-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">
                  Framework Controls & Remediation Plan
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Update status as your team completes remediation steps — your
                  readiness score updates live.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="control-status-filter"
                  className="text-xs font-medium text-[var(--text-muted)]"
                >
                  Filter:
                </label>
                <select
                  id="control-status-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-medium"
                >
                  <option value="all">All Controls ({controls.length})</option>
                  <option value="compliant">Compliant</option>
                  <option value="in_progress">In Progress</option>
                  <option value="at_risk">At Risk</option>
                  <option value="failing">Failing</option>
                </select>
              </div>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="controls-table-caption"
              className="table-wrapper rounded-xl border border-[var(--border-color)]"
            >
              <table className="controls-table text-sm">
                <caption id="controls-table-caption" className="sr-only">
                  Compliance framework controls, risk severity, remediation
                  steps, and current status
                </caption>
                <thead>
                  <tr className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    <th scope="col">Control</th>
                    <th scope="col">Requirement & AI Remediation</th>
                    <th scope="col">Severity</th>
                    <th scope="col">Status</th>
                    <th scope="col">Update</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredControls.map((ctrl) => (
                    <tr key={ctrl.id}>
                      <th scope="row" className="font-normal">
                        <div className="font-mono text-xs font-bold text-[var(--accent-brand)]">
                          {ctrl.control_code}
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                          {ctrl.domain}
                        </div>
                        <div className="mt-1 text-[11px] text-[var(--text-muted)]">
                          Owner: {ctrl.owner}
                        </div>
                      </th>
                      <td>
                        <div className="font-semibold">{ctrl.title}</div>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                          {ctrl.description}
                        </p>
                        {ctrl.remediation_steps.length > 0 && (
                          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs">
                            {ctrl.remediation_steps.map((step, i) => (
                              <li key={i}>{step}</li>
                            ))}
                          </ul>
                        )}
                        <p className="mt-2 text-[11px] text-[var(--text-muted)]">
                          <strong>Auditor Evidence:</strong>{" "}
                          {ctrl.required_evidence}
                        </p>
                      </td>
                      <td>
                        <SeverityBadge severity={ctrl.severity} />
                      </td>
                      <td>
                        <ControlStatusBadge status={ctrl.status} />
                      </td>
                      <td>
                        <label
                          htmlFor={`status-${ctrl.id}`}
                          className="sr-only"
                        >
                          Change status for {ctrl.control_code}
                        </label>
                        <select
                          id={`status-${ctrl.id}`}
                          disabled={updatingControlId === ctrl.id}
                          value={ctrl.status}
                          onChange={(e) =>
                            handleStatusChange(
                              ctrl.id,
                              e.target.value as ControlStatus
                            )
                          }
                          className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-2.5 py-1.5 text-xs font-medium"
                        >
                          <option value="compliant">Compliant</option>
                          <option value="in_progress">In Progress</option>
                          <option value="at_risk">At Risk</option>
                          <option value="failing">Failing</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab 2: Live GitHub Evidence Scanner */}
        {activeTab === "scanner" && (
          <GitHubEvidenceScanner
            defaultRepo={workspace.github_repo}
            scans={scans}
            onRefreshSnapshot={refreshFromUnknown}
            onNotify={notify}
          />
        )}

        {/* Tab 3: AI Policy Studio */}
        {activeTab === "policies" && (
          <PolicyStudio
            policies={policies}
            defaultFramework={workspace.target_framework}
            onRefreshSnapshot={refreshFromUnknown}
            onNotify={notify}
          />
        )}

        {/* Tab 4: Multi-turn Copilot & Audit Log */}
        {activeTab === "copilot" && (
          <CopilotAndAuditLog auditLogs={auditLogs} />
        )}
      </main>

      <footer className="border-t border-[var(--border-color)] bg-[var(--bg-surface)] py-4 text-center text-xs text-[var(--text-muted)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
          <span>
            VigilComp AI — Inspired by{" "}
            <a
              href="https://trycomp.ai"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              Comp AI
            </a>{" "}
            ($34M Series A, Sept 2026) &amp;{" "}
            <a
              href="https://github.com/trycompai/comp"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              trycompai/comp
            </a>{" "}
            (AGPL-3.0)
          </span>
          <Link href="/portfolio" className="font-semibold text-[var(--accent-brand)] hover:underline">
            View Developer Portfolio &amp; Research →
          </Link>
        </div>
      </footer>

      <AssessmentModal
        open={assessModalOpen}
        workspace={workspace}
        onClose={() => setAssessModalOpen(false)}
        onSubmit={handleRunAssessment}
      />
    </div>
  );
}
