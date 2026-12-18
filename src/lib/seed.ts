import type {
  AuditLogEntry,
  ControlItem,
  EvidenceScan,
  PolicyDocument,
  Workspace,
} from "./types";

export const DEFAULT_WORKSPACE_ID = "11111111-1111-4111-8111-111111111111";

export function createSeedWorkspace(): Workspace {
  const now = new Date().toISOString();
  return {
    id: DEFAULT_WORKSPACE_ID,
    company_name: "NovaPulse Cloud",
    industry: "B2B AI Infrastructure",
    target_framework: "SOC 2 Type II",
    cloud_stack: "Vercel, Supabase PostgreSQL, GitHub Enterprise, Google Gemini API",
    github_repo: "trycompai/comp",
    architecture_notes:
      "Multi-tenant Next.js SaaS hosted on Vercel with Supabase Postgres (RLS enabled), GitHub Actions CI/CD, SSO via Google Workspace, and server-side Gemini API integration.",
    readiness_score: 64,
    created_at: now,
    updated_at: now,
  };
}

export function createSeedControls(workspaceId = DEFAULT_WORKSPACE_ID): ControlItem[] {
  const now = new Date().toISOString();
  return [
    {
      id: "ctrl-cc6-1",
      workspace_id: workspaceId,
      control_code: "CC6.1",
      framework: "SOC 2 Type II",
      domain: "Logical Access",
      title: "Role-Based Access Control & MFA Enforcement",
      description:
        "Logical access to production infrastructure, databases, and source repositories is restricted via least-privilege RBAC and mandatory hardware or app-based MFA.",
      status: "compliant",
      severity: "critical",
      owner: "Security Engineering",
      remediation_steps: [
        "Enforce organization-wide 2FA on GitHub and Vercel",
        "Enable Supabase Row-Level Security (RLS) on all tenant tables",
      ],
      required_evidence:
        "GitHub org MFA enforcement screenshot, Supabase RLS migration SQL, quarterly access review export.",
      ai_rationale:
        "Strong foundation via Google Workspace SSO and Supabase RLS, though automated quarterly access recertification logs should be archived.",
      created_at: now,
      updated_at: now,
    },
    {
      id: "ctrl-cc6-6",
      workspace_id: workspaceId,
      control_code: "CC6.6",
      framework: "SOC 2 Type II",
      domain: "Network & Boundary Security",
      title: "Encryption in Transit & At Rest",
      description:
        "All customer data and credentials are encrypted using TLS 1.2+ in transit and AES-256 at rest with managed key rotation.",
      status: "compliant",
      severity: "high",
      owner: "Platform Lead",
      remediation_steps: [
        "Verify HTTPS/HSTS headers on all public endpoints",
        "Confirm Supabase managed AES-256 encryption at rest",
      ],
      required_evidence:
        "SSL Labs A+ report, Vercel TLS edge configuration, Supabase security attestation.",
      ai_rationale:
        "Vercel edge TLS and Supabase encryption satisfy baseline encryption controls.",
      created_at: now,
      updated_at: now,
    },
    {
      id: "ctrl-cc7-1",
      workspace_id: workspaceId,
      control_code: "CC7.1",
      framework: "SOC 2 Type II",
      domain: "Vulnerability Management",
      title: "Automated Dependency & Secret Scanning",
      description:
        "Source code repositories automatically scan for vulnerable dependencies, leaked API secrets, and static security issues prior to production merge.",
      status: "in_progress",
      severity: "high",
      owner: "DevSecOps",
      remediation_steps: [
        "Add .github/dependabot.yml for weekly npm & GitHub Actions updates",
        "Enable GitHub Secret Scanning & Push Protection on main branch",
        "Add CI lint + typecheck + audit gate before production deployment",
      ],
      required_evidence:
        "Dependabot configuration file, GitHub Secret Scanning status, CI workflow run logs.",
      ai_rationale:
        "Run the Live GitHub Repo Scanner to verify whether SECURITY.md, Dependabot, and CI workflows are active.",
      created_at: now,
      updated_at: now,
    },
    {
      id: "ctrl-cc7-3",
      workspace_id: workspaceId,
      control_code: "CC7.3",
      framework: "SOC 2 Type II",
      domain: "Incident Response",
      title: "Security Incident Response & Breach Notification",
      description:
        "Documented incident triage playbooks, severity SLAs, and customer notification procedures are tested annually via tabletop exercises.",
      status: "at_risk",
      severity: "critical",
      owner: "CTO / Security Lead",
      remediation_steps: [
        "Approve the Incident Response Policy with 24-hour P1 SLA",
        "Publish a SECURITY.md disclosure channel in the repository",
        "Conduct and log a 30-minute tabletop breach drill",
      ],
      required_evidence:
        "Approved Incident Response Plan PDF/Markdown, SECURITY.md file, signed tabletop drill notes.",
      ai_rationale:
        "Draft policy exists, but formal sign-off and tabletop drill evidence are currently missing for SOC 2 Type II observation.",
      created_at: now,
      updated_at: now,
    },
    {
      id: "ctrl-cc8-1",
      workspace_id: workspaceId,
      control_code: "CC8.1",
      framework: "SOC 2 Type II",
      domain: "Change Management",
      title: "Peer-Reviewed Pull Requests & Production Approvals",
      description:
        "All changes to production code require pull request review, automated test verification, and separation of duties before deployment.",
      status: "at_risk",
      severity: "high",
      owner: "Engineering Lead",
      remediation_steps: [
        "Enable branch protection on main requiring at least 1 approving review",
        "Block direct force-pushes to production branches",
      ],
      required_evidence:
        "GitHub branch protection JSON export, sample merged PR showing independent approval.",
      ai_rationale:
        "Critical auditor checkpoint: auditors routinely sample 25 merged PRs to verify no self-merged production commits.",
      created_at: now,
      updated_at: now,
    },
    {
      id: "ctrl-cc9-2",
      workspace_id: workspaceId,
      control_code: "CC9.2",
      framework: "SOC 2 Type II",
      domain: "Vendor & AI Risk",
      title: "Subprocessor & Third-Party LLM Data Governance",
      description:
        "Third-party cloud and AI subprocessors (Supabase, Vercel, Google Gemini) are inventoried annually with DPA and zero-retention verification.",
      status: "failing",
      severity: "medium",
      owner: "Compliance Officer",
      remediation_steps: [
        "Generate an AI Governance & Subprocessor Policy covering Gemini API data handling",
        "Maintain a signed vendor risk register with annual DPA review dates",
      ],
      required_evidence:
        "Vendor risk register, signed DPAs, AI Governance Policy document.",
      ai_rationale:
        "Enterprise buyers now require explicit AI data-processing disclosures alongside SOC 2 reports.",
      created_at: now,
      updated_at: now,
    },
  ];
}

export function createSeedPolicies(workspaceId = DEFAULT_WORKSPACE_ID): PolicyDocument[] {
  const now = new Date().toISOString();
  return [
    {
      id: "pol-infosec",
      workspace_id: workspaceId,
      title: "Information Security Policy",
      framework: "SOC 2 Type II",
      version: "1.0",
      status: "approved",
      last_ai_instruction: null,
      content_markdown: `# Information Security Policy — NovaPulse Cloud

**Effective Date:** December 2026 | **Owner:** Security Engineering | **Framework:** SOC 2 Type II (CC1.1, CC6.1)

## 1. Purpose
This policy establishes the security controls governing NovaPulse Cloud's production SaaS environment (Vercel, Supabase PostgreSQL, GitHub) to protect customer confidentiality, integrity, and availability.

## 2. Access Control & Authentication
- Single Sign-On (SSO) and hardware/TOTP Multi-Factor Authentication (MFA) are mandatory for all cloud, database, and source-control accounts.
- Database access utilizes least-privilege service roles and Supabase Row-Level Security (RLS) policies.
- User access rights are reviewed quarterly; terminated personnel access is revoked within 4 hours.

## 3. Data Encryption
- All network traffic enforces HTTPS/TLS 1.2 or higher.
- Data at rest in PostgreSQL and object storage is encrypted via AES-256.

## 4. Policy Review
This policy is reviewed annually or after any material architecture change.`,
      created_at: now,
      updated_at: now,
    },
    {
      id: "pol-incident",
      workspace_id: workspaceId,
      title: "Incident Response & Breach Notification Plan",
      framework: "SOC 2 Type II",
      version: "0.9",
      status: "in_review",
      last_ai_instruction: null,
      content_markdown: `# Incident Response Plan — NovaPulse Cloud

**Status:** In Review | **Owner:** CTO / Security Lead | **Framework:** SOC 2 Type II (CC7.3, CC7.4)

## 1. Severity Classification
- **SEV-1 (Critical):** Confirmed unauthorized access to customer data or production outage > 15 min. Response SLA: 30 minutes.
- **SEV-2 (High):** Elevated error rates, vulnerability exploit attempt, or degraded service. Response SLA: 2 hours.

## 2. Response Lifecycle
1. **Detection & Triage:** Alerts routed from Vercel logs, GitHub Secret Scanning, and Supabase audit logs.
2. **Containment:** Revoke compromised tokens, isolate affected services, preserve forensic logs.
3. **Notification:** Notify affected enterprise customers within 72 hours of confirmed personal data breach.
4. **Post-Mortem:** Publish blameless RCA within 5 business days with tracked remediation controls.`,
      created_at: now,
      updated_at: now,
    },
    {
      id: "pol-ai-gov",
      workspace_id: workspaceId,
      title: "AI Governance & Subprocessor Policy",
      framework: "SOC 2 Type II",
      version: "0.5",
      status: "draft",
      last_ai_instruction: null,
      content_markdown: `# AI Governance & Subprocessor Policy — NovaPulse Cloud

**Status:** Draft | **Owner:** Compliance Officer | **Framework:** SOC 2 Type II (CC9.2) / ISO 42001 Aligned

## 1. Approved AI Subprocessors
- **Google Gemini API:** Used strictly server-side for compliance gap analysis and policy drafting. API keys are stored exclusively in encrypted environment variables.

## 2. Data Minimization & Prompt Hygiene
- Customer PII and production credentials must never be injected into external AI prompts unless masked.
- Structured JSON outputs are validated via Zod schemas before persistence.`,
      created_at: now,
      updated_at: now,
    },
  ];
}

export function createSeedScans(workspaceId = DEFAULT_WORKSPACE_ID): EvidenceScan[] {
  const now = new Date().toISOString();
  return [
    {
      id: "scan-initial",
      workspace_id: workspaceId,
      repo_full_name: "trycompai/comp",
      overall_score: 80,
      scanned_at: now,
      ai_summary:
        "Sample baseline scan of open-source inspiration repository trycompai/comp (AGPL-3.0). Run a live scan on any public GitHub repository above to collect real-time SOC 2 / ISO 27001 evidence.",
      checks: [
        {
          id: "chk-license",
          control_code: "CC9.2",
          check_name: "Open-Source License Verified",
          category: "Governance",
          passed: true,
          severity: "low",
          details: "Repository declares AGPL-3.0 license for clear IP & compliance transparency.",
          recommendation: "Ensure commercial dependencies match your distribution license.",
        },
        {
          id: "chk-ci",
          control_code: "CC8.1",
          check_name: "Automated CI/CD Workflows",
          category: "Change Management",
          passed: true,
          severity: "high",
          details: "GitHub Actions workflows detected under .github/workflows/.",
          recommendation: "Require passing status checks before merging pull requests.",
        },
        {
          id: "chk-security",
          control_code: "CC7.3",
          check_name: "SECURITY.md Disclosure Policy",
          category: "Incident Response",
          passed: true,
          severity: "medium",
          details: "Security reporting instructions are documented for vulnerability researchers.",
          recommendation: "Keep response SLA and PGP/email contact up to date.",
        },
        {
          id: "chk-dependabot",
          control_code: "CC7.1",
          check_name: "Automated Dependency Updates",
          category: "Vulnerability Management",
          passed: false,
          severity: "medium",
          details: "Check .github/dependabot.yml for automated vulnerability patching cadence.",
          recommendation: "Add weekly Dependabot alerts and automated security PRs.",
        },
      ],
    },
  ];
}

export function createSeedAuditLogs(workspaceId = DEFAULT_WORKSPACE_ID): AuditLogEntry[] {
  const now = new Date().toISOString();
  return [
    {
      id: "log-1",
      workspace_id: workspaceId,
      actor: "VigilComp AI Agent",
      action: "WORKSPACE_INITIALIZED",
      details: "Initialized SOC 2 Type II readiness baseline for NovaPulse Cloud (6 controls, 3 policies).",
      created_at: now,
    },
  ];
}
