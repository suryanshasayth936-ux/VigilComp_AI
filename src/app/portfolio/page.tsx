import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Code2,
  ExternalLink,
  GitBranch,
  Layers,
  Shield,
  Sparkles,
} from "lucide-react";

export default function PortfolioPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--border-color)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Code2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-sm font-bold">Suryansh Seth</span>
              <p className="text-xs text-[var(--text-muted)]">
                Full-Stack &amp; AI Engineer
              </p>
            </div>
          </div>

          <nav aria-label="Portfolio navigation" className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Launch VigilComp AI</span>
            </Link>
          </nav>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-8 sm:px-6"
      >
        <section className="surface-card p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Assignment 8 · AI-Powered Startup Replication Challenge</span>
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight">
            VigilComp AI — Autonomous Compliance &amp; Policy Readiness Copilot
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--text-muted)]">
            Built to replicate and reimagine the core engineering workflow of{" "}
            <strong className="text-[var(--text-primary)]">Comp AI</strong>, an
            AI-native GRC startup that raised a{" "}
            <strong className="text-[var(--text-primary)]">
              $34M Series A (Sept 2026)
            </strong>{" "}
            with an open-source core (
            <code className="font-mono">trycompai/comp</code>, AGPL-3.0).
            VigilComp AI helps early-stage engineering teams go from zero to
            SOC 2 / ISO 27001 / HIPAA / GDPR readiness in minutes using live
            GitHub repository evidence scans and Google Gemini 4 Hydrogen
            structured reasoning.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              <Shield className="h-4 w-4" aria-hidden="true" />
              <span>Open Live App</span>
            </Link>
            <a
              href="https://github.com/suryanshasayth936-ux/VigilComp_AI"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-semibold hover:bg-[var(--bg-subtle)]"
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
              <span>Source Code on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="https://github.com/trycompai/comp"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-semibold hover:bg-[var(--bg-subtle)]"
            >
              <GitBranch className="h-4 w-4" aria-hidden="true" />
              <span>Open-Source Reference (trycompai/comp)</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-2">
          <article className="surface-card p-6 space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Sparkles
                className="h-4 w-4 text-[var(--accent-brand)]"
                aria-hidden="true"
              />
              <span>Startup Research &amp; Business Model</span>
            </h2>
            <ul className="space-y-2 text-sm text-[var(--text-muted)]">
              <li>
                <strong className="text-[var(--text-primary)]">
                  Inspiration:
                </strong>{" "}
                Comp AI (trycomp.ai) — $34M Series A (Sept 2026) co-led by Roo
                Capital &amp; Grand Ventures ($37.5M total raised).
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">
                  Problem Solved:
                </strong>{" "}
                Enterprise B2B buyers block deals until startups pass SOC 2 /
                ISO 27001 / HIPAA audits — a manual process costing $20k–$50k+
                and months of engineering distraction.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">
                  Open-Source Ecosystem:
                </strong>{" "}
                Built around open-core GRC (AGPL-3.0{" "}
                <code className="font-mono">trycompai/comp</code>, Probo,
                Openlane) where community edition is self-hostable and managed
                cloud + continuous agentic testing monetizes via SaaS.
              </li>
            </ul>
          </article>

          <article className="surface-card p-6 space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Layers
                className="h-4 w-4 text-[var(--accent-brand)]"
                aria-hidden="true"
              />
              <span>Architecture &amp; AI Implementation</span>
            </h2>
            <ul className="space-y-2 text-sm text-[var(--text-muted)]">
              <li>
                <strong className="text-[var(--text-primary)]">
                  Frontend &amp; API:
                </strong>{" "}
                Next.js App Router (TypeScript) + Tailwind CSS + accessible
                semantic HTML (<code className="font-mono">&lt;dialog&gt;</code>
                , container-responsive tables).
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">
                  AI Engine:
                </strong>{" "}
                Google <code className="font-mono">@google/genai</code>{" "}
                Interactions API (<code className="font-mono">gemini-4-hydrogen</code>)
                with Zod-validated JSON Schema structured outputs + stateful{" "}
                <code className="font-mono">previous_interaction_id</code>{" "}
                auditor chat.
              </li>
              <li>
                <strong className="text-[var(--text-primary)]">
                  Database &amp; Evidence:
                </strong>{" "}
                Supabase PostgreSQL with RLS + real-time GitHub REST API
                security scanner (<code className="font-mono">SECURITY.md</code>
                , Dependabot, CI/CD, CODEOWNERS, secret hygiene).
              </li>
            </ul>
          </article>
        </section>
      </main>
    </div>
  );
}
