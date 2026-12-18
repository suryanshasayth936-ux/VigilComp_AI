export type ComplianceFramework =
  | "SOC 2 Type II"
  | "ISO 27001"
  | "HIPAA"
  | "GDPR";

export type ControlStatus = "compliant" | "in_progress" | "at_risk" | "failing";
export type ControlSeverity = "critical" | "high" | "medium" | "low";
export type PolicyStatus = "draft" | "in_review" | "approved";

export interface Workspace {
  id: string;
  company_name: string;
  industry: string;
  target_framework: ComplianceFramework;
  cloud_stack: string;
  github_repo: string;
  architecture_notes: string;
  readiness_score: number;
  created_at: string;
  updated_at: string;
}

export interface ControlItem {
  id: string;
  workspace_id: string;
  control_code: string;
  framework: ComplianceFramework;
  domain: string;
  title: string;
  description: string;
  status: ControlStatus;
  severity: ControlSeverity;
  owner: string;
  remediation_steps: string[];
  required_evidence: string;
  ai_rationale: string;
  created_at: string;
  updated_at: string;
}

export interface PolicyDocument {
  id: string;
  workspace_id: string;
  title: string;
  framework: ComplianceFramework;
  version: string;
  status: PolicyStatus;
  content_markdown: string;
  last_ai_instruction?: string | null;
  created_at: string;
  updated_at: string;
}

export interface RepoEvidenceCheck {
  id: string;
  control_code: string;
  check_name: string;
  category: string;
  passed: boolean;
  severity: ControlSeverity;
  details: string;
  recommendation: string;
  evidence_url?: string;
}

export interface EvidenceScan {
  id: string;
  workspace_id: string;
  repo_full_name: string;
  overall_score: number;
  checks: RepoEvidenceCheck[];
  ai_summary: string;
  scanned_at: string;
}

export interface AuditLogEntry {
  id: string;
  workspace_id: string;
  actor: string;
  action: string;
  details: string;
  created_at: string;
}

export interface WorkspaceSnapshot {
  workspace: Workspace;
  controls: ControlItem[];
  policies: PolicyDocument[];
  scans: EvidenceScan[];
  auditLogs: AuditLogEntry[];
  storageMode: "supabase" | "local-sandbox";
  geminiConfigured: boolean;
}
