"use client";

import { useState } from "react";
import {
  Bot,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  History,
  Send,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type { AuditLogEntry, EvidenceScan } from "@/lib/types";
import { SeverityBadge } from "./StatusBadges";

interface ScannerProps {
  defaultRepo: string;
  scans: EvidenceScan[];
  onRefreshSnapshot: (snapshot: unknown) => void;
  onNotify: (msg: string) => void;
}

export function GitHubEvidenceScanner({
  defaultRepo,
  scans,
  onRefreshSnapshot,
  onNotify,
}: ScannerProps) {
  const [repoInput, setRepoInput] = useState(defaultRepo || "trycompai/comp");
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latestScan = scans[0] ?? null;

  async function handleScan(e: React.FormEvent) {
    e.preventDefault();
    setScanning(true);
    setError(null);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo: repoInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Scan failed");
      onRefreshSnapshot(data.snapshot);
      onNotify(`Completed live GitHub compliance scan for ${repoInput}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to scan repository."
      );
    } finally {
      setScanning(false);
    }
  }

  return (
    <div className="space-y-5">
      <section className="surface-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <GitBranch
                className="h-5 w-5 text-[var(--accent-brand)]"
                aria-hidden="true"
              />
              <span>Live GitHub Repository Evidence Collector</span>
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Inspects any public GitHub repository via GitHub REST API for SOC 2
              / ISO 27001 engineering controls (SECURITY.md, Dependabot, CI/CD,
              CODEOWNERS, license, and leaked .env hygiene).
            </p>
          </div>
        </div>

        <form
          onSubmit={handleScan}
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label htmlFor="github-repo-input" className="block text-sm font-medium">
              Public GitHub Repository (owner/repo or URL)
            </label>
            <input
              id="github-repo-input"
              type="text"
              required
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={repoInput}
              onChange={(e) => setRepoInput(e.target.value)}
              placeholder="trycompai/comp"
              className="mt-1.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-sm font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={scanning}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>{scanning ? "Scanning Repo..." : "Run Live Scan"}</span>
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <span>Quick presets:</span>
          {["trycompai/comp", "vercel/next.js", "supabase/supabase"].map(
            (preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setRepoInput(preset)}
                className="rounded-md border border-[var(--border-color)] bg-[var(--bg-page)] px-2 py-1 font-mono hover:bg-[var(--bg-subtle)]"
              >
                {preset}
              </button>
            )
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-700 dark:text-rose-300"
          >
            {error}
          </div>
        )}
      </section>

      {latestScan && (
        <section className="surface-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
            <div>
              <h3 className="font-mono text-base font-bold">
                {latestScan.repo_full_name}
              </h3>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                {latestScan.ai_summary}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-4 py-2 text-center">
              <div className="text-xs font-medium text-[var(--text-muted)]">
                Evidence Score
              </div>
              <div className="text-2xl font-bold text-[var(--accent-brand)]">
                {latestScan.overall_score}%
              </div>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {latestScan.checks.map((chk) => (
              <article
                key={chk.id}
                className="surface-subtle flex flex-col justify-between gap-2 p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {chk.passed ? (
                        <CheckCircle2
                          className="h-5 w-5 shrink-0 text-emerald-500"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="h-5 w-5 shrink-0 text-rose-500"
                          aria-hidden="true"
                        />
                      )}
                      <h4 className="text-sm font-semibold">{chk.check_name}</h4>
                    </div>
                    <SeverityBadge severity={chk.severity} />
                  </div>
                  <p className="mt-2 text-xs text-[var(--text-muted)]">
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {chk.control_code}
                    </span>{" "}
                    · {chk.details}
                  </p>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--border-color)] pt-2 text-xs">
                  <span className="text-[var(--text-muted)]">
                    {chk.passed ? "Verified" : `Fix: ${chk.recommendation}`}
                  </span>
                  {chk.evidence_url && (
                    <a
                      href={chk.evidence_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--accent-brand)] hover:underline"
                    >
                      <span>Proof</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export function CopilotAndAuditLog({
  auditLogs,
}: {
  auditLogs: AuditLogEntry[];
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm your VigilComp AI Auditor Copilot (powered by Gemini 4 Hydrogen Interactions API). Ask me how to remediate failing controls, prepare SOC 2 evidence, or answer enterprise security questionnaires.",
    },
  ]);
  const [question, setQuestion] = useState("");
  const [interactionId, setInteractionId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) return;

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setQuestion("");
    setSending(true);

    try {
      const res = await fetch("/api/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          previousInteractionId: interactionId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Copilot error");
      if (data.interactionId) setInteractionId(data.interactionId);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err instanceof Error
              ? `Error: ${err.message}`
              : "Could not reach copilot.",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Multi-turn AI Auditor Chat */}
      <section className="surface-card flex flex-col p-5 lg:col-span-7">
        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Bot
              className="h-5 w-5 text-[var(--accent-brand)]"
              aria-hidden="true"
            />
            <span>Multi-Turn AI Auditor Copilot</span>
          </h2>
          {interactionId && (
            <span className="rounded-full border border-[var(--border-color)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
              Stateful Session Active
            </span>
          )}
        </div>

        <div className="my-4 flex-1 space-y-3 overflow-y-auto max-h-[420px] pr-1">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-xl p-3.5 text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === "user"
                  ? "ml-8 bg-emerald-600 text-white"
                  : "mr-8 surface-subtle"
              }`}
            >
              {m.content}
            </div>
          ))}
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          {[
            "Which control should we fix first for SOC 2 Type II?",
            "How do we prove CC8.1 change management to an auditor?",
            "Draft a 3-sentence response for a customer asking about AI data privacy.",
          ].map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => setQuestion(prompt)}
              className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-2.5 py-1 text-xs text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={handleAsk} className="flex gap-2">
          <label htmlFor="copilot-question" className="sr-only">
            Ask the AI compliance copilot
          </label>
          <input
            id="copilot-question"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about controls, auditor evidence, or remediation..."
            className="flex-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={sending || !question.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{sending ? "Thinking..." : "Ask"}</span>
          </button>
        </form>
      </section>

      {/* Immutable Audit Trail */}
      <aside className="surface-card p-5 lg:col-span-5">
        <h2 className="flex items-center gap-2 border-b border-[var(--border-color)] pb-3 text-base font-semibold">
          <History
            className="h-5 w-5 text-[var(--accent-brand)]"
            aria-hidden="true"
          />
          <span>Continuous Audit Trail</span>
        </h2>

        <ul className="mt-4 space-y-3 max-h-[460px] overflow-y-auto pr-1">
          {auditLogs.map((log) => (
            <li
              key={log.id}
              className="surface-subtle p-3 text-xs leading-relaxed"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-[var(--accent-brand)]">
                  {log.action}
                </span>
                <span className="text-[var(--text-muted)]">
                  {new Date(log.created_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="mt-1 text-[var(--text-primary)]">{log.details}</p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Actor: {log.actor}
              </p>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
