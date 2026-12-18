# VigilComp AI — Autonomous Compliance & Policy Readiness Copilot

> **Assignment 8: AI-Powered Startup Replication Challenge**
> Inspired by **Comp AI** ($34M Series A, September 2026) and its open-source ecosystem (`trycompai/comp`, AGPL-3.0).

---

## 1. Product Overview

**VigilComp AI** is an AI-native Governance, Risk, and Compliance (GRC) copilot that helps early-stage engineering startups go from zero to **SOC 2 Type II, ISO 27001, HIPAA, and GDPR** audit readiness in minutes instead of months.

Instead of drowning engineers in spreadsheets and generic PDF templates, VigilComp AI:
- Runs a **Gemini 4 Hydrogen Gap Assessment** tailored to a startup's exact cloud stack and architecture.
- Inspects live **GitHub repositories** via the GitHub REST API to verify real security controls (`SECURITY.md`, Dependabot, CI/CD pipelines, `CODEOWNERS`, license compliance, and `.env` secret hygiene).
- Provides an interactive **AI Policy Studio** where teams draft, version, export, and refine auditor-ready policies using natural-language prompts.
- Includes a **Stateful Multi-Turn Auditor Copilot** backed by the Gemini Interactions API (`previous_interaction_id`) and a continuous audit trail persisted in **Supabase PostgreSQL**.

---

## 2. Problem Statement

B2B startups routinely get blocked from closing enterprise contracts because buyers demand **SOC 2 Type II**, **ISO 27001**, **HIPAA**, or **GDPR** compliance before procurement sign-off. Traditional compliance workflows suffer from three bottlenecks:
1. **High Cost:** Legacy platforms and external consultants cost \$20,000–\$50,000+ per year.
2. **Engineering Distraction:** Developers spend weeks manually screenshotting GitHub settings, writing security policies from scratch, and mapping controls.
3. **Point-in-Time Drift:** Static spreadsheets go stale the moment a repository or cloud configuration changes.

---

## 3. Startup Inspiration & Funding Reference

- **Startup:** **Comp AI** ([trycomp.ai](https://trycomp.ai))
- **Funding Milestone (Within Last 6 Months):** Raised a **\$34 million Series A** in **September 2026**, co-led by **Roo Capital** and **Grand Ventures** (bringing total funding to ~\$37.5M following an earlier \$2.6M pre-seed backed by OSS Capital and Grand Ventures).
- **Target Audience:** Fast-growing B2B SaaS, AI, and FinTech startups needing rapid enterprise compliance readiness.
- **Business Model:** **Open Core SaaS** — ~99% of the core GRC platform is open source and self-hostable for developer trust, while commercial revenue comes from managed cloud hosting, continuous automated evidence integrations, and agentic penetration testing (*Comp AI Cloud*).

---

## 4. Open-Source Repository Reference & License

- **Primary Open-Source Reference:** [`trycompai/comp`](https://github.com/trycompai/comp)
- **License:** **GNU Affero General Public License v3.0 (AGPL-3.0)**
- **Related Ecosystem:** [Probo](https://github.com/getprobo/probo) and [Openlane](https://github.com/theopenlane/core) (compliance-as-code & developer-first GRC).
- **Originality Note:** VigilComp AI is an original Next.js + Supabase + Google Gemini 4 Hydrogen implementation built from scratch for this challenge, inspired by Comp AI's product workflow rather than forked or copied from `trycompai/comp`.

---

## 5. Features & Screenshots

### Core Features
1. **AI Compliance Gap Audit (`POST /api/assess`)**: Generates framework-authentic controls (`CC6.1`, `CC7.1`, `A.8.24`, `§164.312`, etc.), severity ratings, remediation steps, and a tailored starter policy using structured JSON output.
2. **Live GitHub Repository Evidence Scanner (`POST /api/scan`)**: Audits any public `owner/repo` in real time against 6 engineering controls and synthesizes an AI summary.
3. **AI Policy Studio (`POST /api/policies`)**: Split-pane Markdown policy editor with version incrementing, approval workflow (`draft` → `in_review` → `approved`), `.md` export, and natural-language AI editing.
4. **Multi-Turn Auditor Copilot (`POST /api/copilot`)**: Context-aware compliance chat using stateful `previous_interaction_id` sessions + immutable continuous audit log.
5. **Developer Portfolio View (`/portfolio`)**: Built-in portfolio & startup research overview linking directly to the live application.

### Screenshots

#### Compliance Command Center & Controls Matrix
![VigilComp AI Compliance Dashboard](./docs/screenshots/dashboard.png)

#### Developer Portfolio & Startup Research View (`/portfolio`)
![VigilComp AI Portfolio Page](./docs/screenshots/portfolio.png)

---

## 6. Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js (App Router, TypeScript), React 19, Tailwind CSS v4, Lucide Icons |
| **Backend** | Next.js Route Handlers (`src/app/api/**`), Zod schema validation |
| **Database** | Supabase (PostgreSQL + Row-Level Security) with graceful local sandbox fallback |
| **AI Engine** | Google GenAI SDK (`@google/genai`) — `gemini-4-hydrogen` via Interactions API |
| **Evidence Integration** | GitHub REST API (`/repos`, `/git/trees`) |
| **Deployment** | Vercel |

---

## 7. AI Implementation Details

VigilComp AI integrates **Google Gemini 4 Hydrogen** (`gemini-4-hydrogen`) using the official `@google/genai` SDK's **Interactions API** (`client.interactions.create`):
- **Structured JSON Outputs (`response_format` + Zod):** Gap assessments and policy edits enforce strict JSON Schema contracts (`src/lib/gemini.ts`) and are validated server-side with `zod` before persisting to PostgreSQL.
- **Stateful Multi-Turn Reasoning (`previous_interaction_id`):** The Auditor Copilot chains `previous_interaction_id` across turns so follow-up questions preserve full compliance posture context with lower token overhead.
- **Server-Side Isolation:** `GEMINI_API_KEY` is used exclusively inside server route handlers and never exposed to the browser.

---

## 8. Installation & Local Setup

### Prerequisites
- Node.js 20+
- A free [Google AI Studio](https://aistudio.google.com/apikey) Gemini API key
- A free [Supabase](https://supabase.com) project (optional for local sandbox testing, recommended for deployment)

### Steps
1. **Clone & install dependencies**
   ```bash
   git clone https://github.com/suryanshasayth936-ux/VigilComp_AI.git
   cd VigilComp_AI
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in `.env.local`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

3. **Initialize Supabase database**
   - Open your Supabase project → **SQL Editor**.
   - Paste and run the contents of [`supabase/schema.sql`](./supabase/schema.sql).

4. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) (and `/portfolio` for the developer profile page).

---

## 9. Live Deployment & Domain Links

- **GitHub Repository:** [https://github.com/suryanshasayth936-ux/VigilComp_AI](https://github.com/suryanshasayth936-ux/VigilComp_AI)
- **Live Deployed App:** [https://vigil-comp-ai.vercel.app](https://vigil-comp-ai.vercel.app)
- **Personal Developer Domain:** [https://suryanshseth.tech](https://suryanshseth.tech) (and built-in profile view at [`/portfolio`](https://vigil-comp-ai.vercel.app/portfolio))
- **YouTube Demo Video:** _Not uploaded yet (optional / add link if recorded)_

---

## 10. Future Scope

- **GitHub OAuth & Webhook Automation:** Continuous PR checks that block merges when compliance controls regress.
- **Cloud Posture Integrations:** Read-only AWS IAM, Vercel, and Supabase audit log collectors.
- **Trust Center Public Page:** Shareable customer-facing trust portal (`/trust/[company]`) with NDA-gated SOC 2 evidence downloads.
- **Automated Penetration Testing Agent:** Scheduled DAST/OWASP header and endpoint verification inspired by Comp AI's agentic pentesting roadmap.
