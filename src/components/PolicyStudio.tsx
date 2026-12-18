"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileText, Plus, Save, Sparkles, X } from "lucide-react";
import type {
  ComplianceFramework,
  PolicyDocument,
  PolicyStatus,
} from "@/lib/types";
import { PolicyStatusBadge } from "./StatusBadges";

interface PolicyStudioProps {
  policies: PolicyDocument[];
  defaultFramework: ComplianceFramework;
  onRefreshSnapshot: (snapshot: unknown) => void;
  onNotify: (msg: string) => void;
}

export function PolicyStudio({
  policies,
  defaultFramework,
  onRefreshSnapshot,
  onNotify,
}: PolicyStudioProps) {
  const [selectedId, setSelectedId] = useState<string>(policies[0]?.id ?? "");
  const selectedPolicy =
    policies.find((p) => p.id === selectedId) ?? policies[0] ?? null;

  const newModalRef = useRef<HTMLDialogElement>(null);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newFramework, setNewFramework] =
    useState<ComplianceFramework>(defaultFramework);
  const [newPrompt, setNewPrompt] = useState(
    "Include clear ownership, RBAC/MFA controls, encryption standards, and annual review cadence."
  );
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const dialog = newModalRef.current;
    if (!dialog) return;
    if (newModalOpen && !dialog.open) dialog.showModal();
    if (!newModalOpen && dialog.open) dialog.close();
  }, [newModalOpen]);

  async function handleCreatePolicy(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/policies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          policyTitle: newTitle,
          framework: newFramework,
          instruction: newPrompt,
          status: "draft",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate policy");
      onRefreshSnapshot(data.snapshot);
      if (data.policyId) setSelectedId(data.policyId);
      setNewModalOpen(false);
      setNewTitle("");
      onNotify(`Generated "${newTitle}" with Gemini AI.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Policy creation failed.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <aside className="surface-card p-4 lg:col-span-4">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
          <h2 className="text-base font-semibold">Security Policies</h2>
          <button
            type="button"
            onClick={() => {
              setNewFramework(defaultFramework);
              setNewModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New AI Policy</span>
          </button>
        </div>

        <ul className="mt-3 space-y-2">
          {policies.map((pol) => {
            const active = pol.id === selectedPolicy?.id;
            return (
              <li key={pol.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(pol.id)}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    active
                      ? "border-[var(--accent-brand)] bg-emerald-500/10"
                      : "border-[var(--border-color)] bg-[var(--bg-page)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-semibold">
                      <FileText
                        className="h-4 w-4 shrink-0 text-[var(--accent-brand)]"
                        aria-hidden="true"
                      />
                      <span className="line-clamp-1">{pol.title}</span>
                    </span>
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      v{pol.version}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-xs text-[var(--text-muted)]">
                      {pol.framework}
                    </span>
                    <PolicyStatusBadge status={pol.status} />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <section className="surface-card p-5 lg:col-span-8">
        {selectedPolicy ? (
          <PolicyEditorPane
            key={`${selectedPolicy.id}:${selectedPolicy.updated_at}`}
            policy={selectedPolicy}
            onRefreshSnapshot={onRefreshSnapshot}
            onNotify={onNotify}
          />
        ) : (
          <p className="text-sm text-[var(--text-muted)]">
            Select or create a policy to begin.
          </p>
        )}
      </section>

      <dialog
        ref={newModalRef}
        aria-labelledby="new-policy-dialog-title"
        onClose={() => setNewModalOpen(false)}
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4 border-b border-[var(--border-color)] pb-3">
            <h1
              id="new-policy-dialog-title"
              className="flex items-center gap-2 text-lg font-bold"
            >
              <Sparkles
                className="h-5 w-5 text-[var(--accent-brand)]"
                aria-hidden="true"
              />
              <span>Draft New Policy with Gemini</span>
            </h1>
            <button
              type="button"
              onClick={() => setNewModalOpen(false)}
              aria-label="Close new policy dialog"
              className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleCreatePolicy} className="mt-4 space-y-4">
            <div>
              <label htmlFor="new-pol-title" className="block text-sm font-medium">
                Policy Title
              </label>
              <input
                id="new-pol-title"
                type="text"
                required
                placeholder="e.g., Acceptable Use & Endpoint Security Policy"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="new-pol-framework"
                className="block text-sm font-medium"
              >
                Framework
              </label>
              <select
                id="new-pol-framework"
                value={newFramework}
                onChange={(e) =>
                  setNewFramework(e.target.value as ComplianceFramework)
                }
                className="mt-1.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              >
                <option value="SOC 2 Type II">SOC 2 Type II</option>
                <option value="ISO 27001">ISO 27001</option>
                <option value="HIPAA">HIPAA</option>
                <option value="GDPR">GDPR</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="new-pol-prompt"
                className="block text-sm font-medium"
              >
                Requirements &amp; Context
              </label>
              <textarea
                id="new-pol-prompt"
                rows={3}
                required
                value={newPrompt}
                onChange={(e) => setNewPrompt(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
              >
                {creating ? "Generating..." : "Generate Policy"}
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
}

function PolicyEditorPane({
  policy,
  onRefreshSnapshot,
  onNotify,
}: {
  policy: PolicyDocument;
  onRefreshSnapshot: (snapshot: unknown) => void;
  onNotify: (msg: string) => void;
}) {
  const [draftTitle, setDraftTitle] = useState(policy.title);
  const [draftMarkdown, setDraftMarkdown] = useState(policy.content_markdown);
  const [draftStatus, setDraftStatus] = useState<PolicyStatus>(policy.status);
  const [aiInstruction, setAiInstruction] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSaveManual() {
    setBusy(true);
    try {
      const res = await fetch("/api/policies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          policyId: policy.id,
          policyTitle: draftTitle,
          framework: policy.framework,
          instruction: "Manual editor save",
          existingMarkdown: draftMarkdown,
          status: draftStatus,
          manualSaveOnly: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      onRefreshSnapshot(data.snapshot);
      onNotify(`Saved "${draftTitle}"`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to save policy.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAiRefine(e: React.FormEvent) {
    e.preventDefault();
    if (aiInstruction.trim().length < 3) return;
    setBusy(true);
    try {
      const res = await fetch("/api/policies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          policyId: policy.id,
          policyTitle: draftTitle,
          framework: policy.framework,
          instruction: aiInstruction,
          existingMarkdown: draftMarkdown,
          status: draftStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI refine failed");
      onRefreshSnapshot(data.snapshot);
      setAiInstruction("");
      onNotify(data.changeSummary || "Policy refined with Gemini AI.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "AI policy edit failed.");
    } finally {
      setBusy(false);
    }
  }

  function handleDownloadMarkdown() {
    const blob = new Blob([draftMarkdown], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${draftTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <div className="min-w-[200px] flex-1">
          <label htmlFor="policy-title-input" className="sr-only">
            Policy Title
          </label>
          <input
            id="policy-title-input"
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1 text-lg font-bold hover:border-[var(--border-color)] focus:border-[var(--accent-brand)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="policy-status-select" className="sr-only">
            Approval Status
          </label>
          <select
            id="policy-status-select"
            value={draftStatus}
            onChange={(e) => setDraftStatus(e.target.value as PolicyStatus)}
            className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-2.5 py-1.5 text-xs font-semibold"
          >
            <option value="draft">Draft</option>
            <option value="in_review">In Review</option>
            <option value="approved">Approved</option>
          </select>

          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export .MD</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={handleSaveManual}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save</span>
          </button>
        </div>
      </div>

      <form
        onSubmit={handleAiRefine}
        className="surface-subtle flex flex-col gap-2 p-3 sm:flex-row sm:items-center"
      >
        <label htmlFor="ai-policy-refine" className="sr-only">
          Natural language instruction to refine policy
        </label>
        <input
          id="ai-policy-refine"
          type="text"
          value={aiInstruction}
          onChange={(e) => setAiInstruction(e.target.value)}
          placeholder='Ask Gemini to edit: e.g. "Add a 24-hour SEV-1 breach SLA and Supabase RLS clause"'
          className="flex-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={busy || aiInstruction.trim().length < 3}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>{busy ? "Refining..." : "Refine with AI"}</span>
        </button>
      </form>

      <div>
        <label
          htmlFor="policy-markdown-editor"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]"
        >
          Auditor-Ready Policy Markdown
        </label>
        <textarea
          id="policy-markdown-editor"
          rows={16}
          value={draftMarkdown}
          onChange={(e) => setDraftMarkdown(e.target.value)}
          className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] p-4 font-mono text-xs leading-relaxed"
        />
      </div>
    </div>
  );
}
