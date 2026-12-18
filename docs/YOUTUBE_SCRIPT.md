# YouTube Presentation Script (6–8 Minutes) — VigilComp AI

> Covers all 7 required sections from Assignment 8 Section 5.

---

### 1. Introduction & Problem Statement (~45s)
- "Hi everyone, I'm **[Your Name]**, and for Assignment 8 I built **VigilComp AI** — an autonomous compliance and policy readiness copilot for startups."
- "The problem: when B2B startups try to sell to enterprise customers, deals get blocked until they pass **SOC 2 Type II**, **ISO 27001**, **HIPAA**, or **GDPR** audits. Traditional tools and consultants cost \$20,000–\$50,000+ and pull engineers away from shipping product for months."

### 2. Existing Startup & Open-Source Research (~1m 15s)
- "My inspiration is **Comp AI** (`trycomp.ai`), an AI-native compliance automation startup that raised a **\$34 million Series A in September 2026** co-led by Roo Capital and Grand Ventures."
- "What makes Comp AI stand out is its **open-core business model**: ~99% of its core platform is open source on GitHub (`trycompai/comp`) under the **AGPL-3.0** license, building developer trust while monetizing managed cloud hosting and continuous AI security agents."
- "Target audience: early-stage SaaS and AI startups needing enterprise trust fast."

### 3. Why This Problem Needs an AI-Native Solution (~45s)
- "Static compliance checklists go stale immediately. By pairing LLM reasoning with live repository telemetry, compliance shifts from manual screenshot-hunting to continuous engineering verification."

### 4. Proposed Product & Features (~45s)
- "So I built **VigilComp AI** from scratch with four core workflows:
  1. **Gemini AI Gap Auditor** tailored to your startup's actual tech stack.
  2. **Live GitHub Evidence Scanner** verifying real repo security controls.
  3. **AI Policy Studio** for drafting, versioning, and natural-language editing of auditor-ready Markdown policies.
  4. **Stateful Multi-Turn Auditor Copilot** plus an immutable audit trail in Supabase PostgreSQL."

### 5. Live Product Demonstration (~2m 30s)
1. Show the main dashboard (`/`): readiness gauge, KPI cards, and Controls & Gap Matrix.
2. Click **New AI Gap Audit**: enter a sample startup + stack (e.g., Next.js + Supabase + Vercel) and generate live framework controls.
3. Toggle a control status (`At Risk` → `Compliant`) and show the Readiness Score updating live.
4. Open **GitHub Evidence Scanner**: scan `trycompai/comp` or your own GitHub repo live and walk through the 6 automated checks + proof links.
5. Open **AI Policy Studio**: refine a policy with a prompt like *"Add a 24-hour SEV-1 breach SLA and Supabase RLS section"* and export `.md`.
6. Open **Auditor Copilot & Logs**: ask a follow-up question and show the continuous audit trail.
7. Briefly show `/portfolio` (and your personal domain if connected).

### 6. AI Features & Technology Stack (~1m)
- "Frontend & Backend: **Next.js App Router (TypeScript)** + **Tailwind CSS** deployed on **Vercel**."
- "Database: **Supabase PostgreSQL** with 5 normalized tables (`workspaces`, `controls`, `policies`, `evidence_scans`, `audit_logs`) and Row-Level Security."
- "AI Architecture: **Google Gemini 4 Hydrogen** via the `@google/genai` **Interactions API**, using strict JSON Schema structured outputs validated with **Zod** and stateful `previous_interaction_id` chaining."

### 7. Future Scope & Conclusion (~45s)
- "Next steps: GitHub OAuth webhooks for PR compliance gates, AWS/GCP cloud posture connectors, and a public Trust Center portal."
- "Thanks for watching — links to the live app, GitHub repository, and portfolio are in the description."
