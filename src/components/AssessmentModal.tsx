"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, X } from "lucide-react";
import type { ComplianceFramework, Workspace } from "@/lib/types";

interface AssessmentModalProps {
  open: boolean;
  workspace: Workspace;
  onClose: () => void;
  onSubmit: (payload: {
    companyName: string;
    industry: string;
    targetFramework: ComplianceFramework;
    cloudStack: string;
    githubRepo: string;
    architectureNotes: string;
  }) => Promise<void>;
}

const FRAMEWORKS: ComplianceFramework[] = [
  "SOC 2 Type II",
  "ISO 27001",
  "HIPAA",
  "GDPR",
];

export function AssessmentModal({
  open,
  workspace,
  onClose,
  onSubmit,
}: AssessmentModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [companyName, setCompanyName] = useState(workspace.company_name);
  const [industry, setIndustry] = useState(workspace.industry);
  const [targetFramework, setTargetFramework] = useState<ComplianceFramework>(
    workspace.target_framework
  );
  const [cloudStack, setCloudStack] = useState(workspace.cloud_stack);
  const [githubRepo, setGithubRepo] = useState(workspace.github_repo);
  const [architectureNotes, setArchitectureNotes] = useState(
    workspace.architecture_notes
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setCompanyName(workspace.company_name);
      setIndustry(workspace.industry);
      setTargetFramework(workspace.target_framework);
      setCloudStack(workspace.cloud_stack);
      setGithubRepo(workspace.github_repo);
      setArchitectureNotes(workspace.architecture_notes);
      setError(null);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, workspace]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        companyName,
        industry,
        targetFramework,
        cloudStack,
        githubRepo,
        architectureNotes,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to run AI assessment."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="assess-dialog-title"
      onClose={onClose}
      className="backdrop:bg-slate-950/70"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-color)] pb-4">
          <div>
            <h1
              id="assess-dialog-title"
              className="flex items-center gap-2 text-lg font-bold"
            >
              <Sparkles
                className="h-5 w-5 text-[var(--accent-brand)]"
                aria-hidden="true"
              />
              <span>Run Gemini AI Compliance Gap Audit</span>
            </h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Describe your startup stack to generate framework-mapped controls,
              risk severity, and a tailored starter policy.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assessment dialog"
            className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="assess-company"
                className="block text-sm font-medium"
              >
                Company / Project Name
              </label>
              <input
                id="assess-company"
                name="companyName"
                type="text"
                required
                minLength={2}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="assess-industry"
                className="block text-sm font-medium"
              >
                Industry / Vertical
              </label>
              <input
                id="assess-industry"
                name="industry"
                type="text"
                required
                minLength={2}
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">
              Target Compliance Framework
            </legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {FRAMEWORKS.map((fw) => (
                <label
                  key={fw}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                    targetFramework === fw
                      ? "border-[var(--accent-brand)] bg-emerald-500/10"
                      : "border-[var(--border-color)] bg-[var(--bg-page)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="targetFramework"
                    value={fw}
                    checked={targetFramework === fw}
                    onChange={() => setTargetFramework(fw)}
                  />
                  <span>{fw}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="assess-stack"
                className="block text-sm font-medium"
              >
                Cloud & Tech Stack
              </label>
              <input
                id="assess-stack"
                name="cloudStack"
                type="text"
                required
                value={cloudStack}
                onChange={(e) => setCloudStack(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="assess-repo"
                className="block text-sm font-medium"
              >
                GitHub Repository (owner/repo)
              </label>
              <input
                id="assess-repo"
                name="githubRepo"
                type="text"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={githubRepo}
                onChange={(e) => setGithubRepo(e.target.value)}
                placeholder="trycompai/comp"
                className="mt-1.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="assess-notes"
              className="block text-sm font-medium"
            >
              Architecture & Security Posture Notes
            </label>
            <p id="assess-notes-help" className="text-xs text-[var(--text-muted)]">
              Include auth setup, database encryption, CI/CD, and customer data types.
            </p>
            <textarea
              id="assess-notes"
              name="architectureNotes"
              rows={4}
              required
              minLength={10}
              aria-describedby="assess-notes-help"
              value={architectureNotes}
              onChange={(e) => setArchitectureNotes(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-700 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-[var(--border-color)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-medium hover:bg-[var(--bg-subtle)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>
                {submitting ? "Auditing with Gemini..." : "Generate Gap Audit"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
