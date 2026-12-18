-- VigilComp AI — Supabase PostgreSQL Schema
-- Run this script in your Supabase Project -> SQL Editor

create extension if not exists "pgcrypto";

-- 1. Organization Compliance Workspaces
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  industry text not null default 'B2B SaaS',
  target_framework text not null check (target_framework in ('SOC 2 Type II', 'ISO 27001', 'HIPAA', 'GDPR')),
  cloud_stack text not null default 'Vercel, Supabase, GitHub',
  github_repo text,
  architecture_notes text,
  readiness_score integer not null default 0 check (readiness_score >= 0 and readiness_score <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Compliance Controls & Gap Assessment Items
create table if not exists public.controls (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  control_code text not null,
  framework text not null,
  domain text not null,
  title text not null,
  description text not null,
  status text not null default 'at_risk' check (status in ('compliant', 'in_progress', 'at_risk', 'failing')),
  severity text not null default 'medium' check (severity in ('critical', 'high', 'medium', 'low')),
  owner text not null default 'Engineering Lead',
  remediation_steps jsonb not null default '[]'::jsonb,
  required_evidence text not null default '',
  ai_rationale text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Auditor-Ready Security Policies
create table if not exists public.policies (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null,
  framework text not null,
  version text not null default '1.0',
  status text not null default 'draft' check (status in ('draft', 'in_review', 'approved')),
  content_markdown text not null,
  last_ai_instruction text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Automated GitHub / Infrastructure Evidence Scans
create table if not exists public.evidence_scans (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  repo_full_name text not null,
  overall_score integer not null default 0 check (overall_score >= 0 and overall_score <= 100),
  checks jsonb not null default '[]'::jsonb,
  ai_summary text not null default '',
  scanned_at timestamptz not null default now()
);

-- 5. Continuous Audit Trail
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  actor text not null default 'VigilComp AI Agent',
  action text not null,
  details text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_controls_workspace on public.controls(workspace_id);
create index if not exists idx_policies_workspace on public.policies(workspace_id);
create index if not exists idx_scans_workspace on public.evidence_scans(workspace_id);
create index if not exists idx_audit_logs_workspace on public.audit_logs(workspace_id);

-- Enable Row Level Security (RLS)
alter table public.workspaces enable row level security;
alter table public.controls enable row level security;
alter table public.policies enable row level security;
alter table public.evidence_scans enable row level security;
alter table public.audit_logs enable row level security;

-- Grant API role access to public schema tables
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;

-- Public demo policies (for single-tenant demo deployment; lock down with auth.uid() for multi-tenant prod)
create policy "Allow read/write workspaces" on public.workspaces for all using (true) with check (true);
create policy "Allow read/write controls" on public.controls for all using (true) with check (true);
create policy "Allow read/write policies" on public.policies for all using (true) with check (true);
create policy "Allow read/write evidence_scans" on public.evidence_scans for all using (true) with check (true);
create policy "Allow read/write audit_logs" on public.audit_logs for all using (true) with check (true);
