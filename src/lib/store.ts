import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import {
  createSeedAuditLogs,
  createSeedControls,
  createSeedPolicies,
  createSeedScans,
  createSeedWorkspace,
  DEFAULT_WORKSPACE_ID,
} from "./seed";
import { getSupabaseServerClient, isSupabaseConfigured } from "./supabase";
import type {
  AuditLogEntry,
  ComplianceFramework,
  ControlItem,
  ControlStatus,
  EvidenceScan,
  PolicyDocument,
  PolicyStatus,
  Workspace,
  WorkspaceSnapshot,
} from "./types";

interface LocalStoreData {
  workspace: Workspace;
  controls: ControlItem[];
  policies: PolicyDocument[];
  scans: EvidenceScan[];
  auditLogs: AuditLogEntry[];
}

const LOCAL_STORE_PATH = path.join(process.cwd(), "data", "local-store.json");

// Global in-memory fallback when deployed to read-only serverless without Supabase
const globalForStore = globalThis as unknown as {
  __vigilcompMemoryStore?: LocalStoreData;
};

function buildInitialStore(): LocalStoreData {
  return {
    workspace: createSeedWorkspace(),
    controls: createSeedControls(DEFAULT_WORKSPACE_ID),
    policies: createSeedPolicies(DEFAULT_WORKSPACE_ID),
    scans: createSeedScans(DEFAULT_WORKSPACE_ID),
    auditLogs: createSeedAuditLogs(DEFAULT_WORKSPACE_ID),
  };
}

export function calculateReadinessScore(controls: ControlItem[]): number {
  if (controls.length === 0) return 0;
  const weights: Record<ControlStatus, number> = {
    compliant: 1.0,
    in_progress: 0.55,
    at_risk: 0.25,
    failing: 0,
  };
  const total = controls.reduce((acc, c) => acc + (weights[c.status] ?? 0), 0);
  return Math.round((total / controls.length) * 100);
}

async function readLocalStore(): Promise<LocalStoreData> {
  if (globalForStore.__vigilcompMemoryStore) {
    return globalForStore.__vigilcompMemoryStore;
  }

  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as LocalStoreData;
    globalForStore.__vigilcompMemoryStore = parsed;
    return parsed;
  } catch {
    const seeded = buildInitialStore();
    await writeLocalStore(seeded);
    return seeded;
  }
}

async function writeLocalStore(data: LocalStoreData): Promise<void> {
  data.workspace.readiness_score = calculateReadinessScore(data.controls);
  data.workspace.updated_at = new Date().toISOString();
  globalForStore.__vigilcompMemoryStore = data;

  try {
    await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch {
    // Serverless read-only filesystem fallback: memory store remains active
  }
}

function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && !key.includes("your_gemini_api_key"));
}

async function ensureSupabaseWorkspace(): Promise<WorkspaceSnapshot> {
  const supabase = getSupabaseServerClient()!;
  const { data: workspaces } = await supabase
    .from("workspaces")
    .select("*")
    .order("created_at", { ascending: true })
    .limit(1);

  let workspace = workspaces?.[0] as Workspace | undefined;

  if (!workspace) {
    const seeded = buildInitialStore();
    const { data: insertedWs, error: wsErr } = await supabase
      .from("workspaces")
      .insert({
        id: seeded.workspace.id,
        company_name: seeded.workspace.company_name,
        industry: seeded.workspace.industry,
        target_framework: seeded.workspace.target_framework,
        cloud_stack: seeded.workspace.cloud_stack,
        github_repo: seeded.workspace.github_repo,
        architecture_notes: seeded.workspace.architecture_notes,
        readiness_score: seeded.workspace.readiness_score,
      })
      .select()
      .single();

    if (wsErr || !insertedWs) {
      throw new Error(wsErr?.message || "Failed to initialize Supabase workspace");
    }
    workspace = insertedWs as Workspace;

    await supabase.from("controls").insert(
      seeded.controls.map((c) => ({
        workspace_id: workspace!.id,
        control_code: c.control_code,
        framework: c.framework,
        domain: c.domain,
        title: c.title,
        description: c.description,
        status: c.status,
        severity: c.severity,
        owner: c.owner,
        remediation_steps: c.remediation_steps,
        required_evidence: c.required_evidence,
        ai_rationale: c.ai_rationale,
      }))
    );

    await supabase.from("policies").insert(
      seeded.policies.map((p) => ({
        workspace_id: workspace!.id,
        title: p.title,
        framework: p.framework,
        version: p.version,
        status: p.status,
        content_markdown: p.content_markdown,
        last_ai_instruction: p.last_ai_instruction ?? null,
      }))
    );

    await supabase.from("evidence_scans").insert(
      seeded.scans.map((s) => ({
        workspace_id: workspace!.id,
        repo_full_name: s.repo_full_name,
        overall_score: s.overall_score,
        checks: s.checks,
        ai_summary: s.ai_summary,
      }))
    );

    await supabase.from("audit_logs").insert(
      seeded.auditLogs.map((l) => ({
        workspace_id: workspace!.id,
        actor: l.actor,
        action: l.action,
        details: l.details,
      }))
    );
  }

  const [controlsRes, policiesRes, scansRes, logsRes] = await Promise.all([
    supabase
      .from("controls")
      .select("*")
      .eq("workspace_id", workspace.id)
      .order("control_code", { ascending: true }),
    supabase
      .from("policies")
      .select("*")
      .eq("workspace_id", workspace.id)
      .order("updated_at", { ascending: false }),
    supabase
      .from("evidence_scans")
      .select("*")
      .eq("workspace_id", workspace.id)
      .order("scanned_at", { ascending: false })
      .limit(10),
    supabase
      .from("audit_logs")
      .select("*")
      .eq("workspace_id", workspace.id)
      .order("created_at", { ascending: false })
      .limit(25),
  ]);

  const controls = (controlsRes.data ?? []) as ControlItem[];
  const readiness = calculateReadinessScore(controls);
  if (workspace.readiness_score !== readiness) {
    workspace.readiness_score = readiness;
    await supabase
      .from("workspaces")
      .update({ readiness_score: readiness, updated_at: new Date().toISOString() })
      .eq("id", workspace.id);
  }

  return {
    workspace,
    controls,
    policies: (policiesRes.data ?? []) as PolicyDocument[],
    scans: (scansRes.data ?? []) as EvidenceScan[],
    auditLogs: (logsRes.data ?? []) as AuditLogEntry[],
    storageMode: "supabase",
    geminiConfigured: isGeminiConfigured(),
  };
}

export async function getWorkspaceSnapshot(): Promise<WorkspaceSnapshot> {
  if (isSupabaseConfigured()) {
    try {
      return await ensureSupabaseWorkspace();
    } catch (err) {
      console.error("Supabase error, falling back to local sandbox:", err);
    }
  }

  const local = await readLocalStore();
  return {
    ...local,
    storageMode: "local-sandbox",
    geminiConfigured: isGeminiConfigured(),
  };
}

export async function replaceAssessmentResults(params: {
  companyName: string;
  industry: string;
  targetFramework: ComplianceFramework;
  cloudStack: string;
  githubRepo: string;
  architectureNotes: string;
  controls: Array<Omit<ControlItem, "id" | "workspace_id" | "created_at" | "updated_at">>;
  starterPolicy?: Omit<PolicyDocument, "id" | "workspace_id" | "created_at" | "updated_at">;
  actor: string;
  summaryNote: string;
}): Promise<WorkspaceSnapshot> {
  const now = new Date().toISOString();
  const readiness = calculateReadinessScore(
    params.controls.map((c, i) => ({
      ...c,
      id: `tmp-${i}`,
      workspace_id: DEFAULT_WORKSPACE_ID,
      created_at: now,
      updated_at: now,
    }))
  );

  if (isSupabaseConfigured()) {
    const snapshot = await ensureSupabaseWorkspace();
    const supabase = getSupabaseServerClient()!;
    const wsId = snapshot.workspace.id;

    await supabase
      .from("workspaces")
      .update({
        company_name: params.companyName,
        industry: params.industry,
        target_framework: params.targetFramework,
        cloud_stack: params.cloudStack,
        github_repo: params.githubRepo,
        architecture_notes: params.architectureNotes,
        readiness_score: readiness,
        updated_at: now,
      })
      .eq("id", wsId);

    await supabase.from("controls").delete().eq("workspace_id", wsId);
    await supabase.from("controls").insert(
      params.controls.map((c) => ({
        workspace_id: wsId,
        ...c,
      }))
    );

    if (params.starterPolicy) {
      await supabase.from("policies").insert({
        workspace_id: wsId,
        ...params.starterPolicy,
      });
    }

    await supabase.from("audit_logs").insert({
      workspace_id: wsId,
      actor: params.actor,
      action: "AI_GAP_AUDIT_COMPLETED",
      details: params.summaryNote,
    });

    return ensureSupabaseWorkspace();
  }

  const local = await readLocalStore();
  local.workspace = {
    ...local.workspace,
    company_name: params.companyName,
    industry: params.industry,
    target_framework: params.targetFramework,
    cloud_stack: params.cloudStack,
    github_repo: params.githubRepo,
    architecture_notes: params.architectureNotes,
    readiness_score: readiness,
    updated_at: now,
  };

  local.controls = params.controls.map((c) => ({
    ...c,
    id: randomUUID(),
    workspace_id: local.workspace.id,
    created_at: now,
    updated_at: now,
  }));

  if (params.starterPolicy) {
    local.policies.unshift({
      ...params.starterPolicy,
      id: randomUUID(),
      workspace_id: local.workspace.id,
      created_at: now,
      updated_at: now,
    });
  }

  local.auditLogs.unshift({
    id: randomUUID(),
    workspace_id: local.workspace.id,
    actor: params.actor,
    action: "AI_GAP_AUDIT_COMPLETED",
    details: params.summaryNote,
    created_at: now,
  });

  await writeLocalStore(local);
  return getWorkspaceSnapshot();
}

export async function updateControlStatus(
  controlId: string,
  status: ControlStatus
): Promise<WorkspaceSnapshot> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const snapshot = await ensureSupabaseWorkspace();
    const supabase = getSupabaseServerClient()!;
    const target = snapshot.controls.find((c) => c.id === controlId);
    await supabase
      .from("controls")
      .update({ status, updated_at: now })
      .eq("id", controlId);
    await supabase.from("audit_logs").insert({
      workspace_id: snapshot.workspace.id,
      actor: "Compliance Lead",
      action: "CONTROL_STATUS_UPDATED",
      details: `${target?.control_code ?? controlId} marked as ${status.replace("_", " ")}.`,
    });
    return ensureSupabaseWorkspace();
  }

  const local = await readLocalStore();
  const target = local.controls.find((c) => c.id === controlId);
  if (target) {
    target.status = status;
    target.updated_at = now;
    local.auditLogs.unshift({
      id: randomUUID(),
      workspace_id: local.workspace.id,
      actor: "Compliance Lead",
      action: "CONTROL_STATUS_UPDATED",
      details: `${target.control_code} marked as ${status.replace("_", " ")}.`,
      created_at: now,
    });
    await writeLocalStore(local);
  }
  return getWorkspaceSnapshot();
}

export async function savePolicyDocument(params: {
  policyId?: string;
  title: string;
  framework: ComplianceFramework;
  contentMarkdown: string;
  status?: PolicyStatus;
  instruction?: string | null;
  actor: string;
}): Promise<{ snapshot: WorkspaceSnapshot; policyId: string }> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const snapshot = await ensureSupabaseWorkspace();
    const supabase = getSupabaseServerClient()!;
    const wsId = snapshot.workspace.id;

    if (params.policyId) {
      const existing = snapshot.policies.find((p) => p.id === params.policyId);
      const nextVersion = existing
        ? (parseFloat(existing.version || "1.0") + 0.1).toFixed(1)
        : "1.0";
      await supabase
        .from("policies")
        .update({
          title: params.title,
          framework: params.framework,
          content_markdown: params.contentMarkdown,
          status: params.status ?? existing?.status ?? "in_review",
          version: nextVersion,
          last_ai_instruction: params.instruction ?? existing?.last_ai_instruction ?? null,
          updated_at: now,
        })
        .eq("id", params.policyId);

      await supabase.from("audit_logs").insert({
        workspace_id: wsId,
        actor: params.actor,
        action: "POLICY_UPDATED",
        details: `Updated "${params.title}" (v${nextVersion}).`,
      });
      return { snapshot: await ensureSupabaseWorkspace(), policyId: params.policyId };
    }

    const { data: inserted } = await supabase
      .from("policies")
      .insert({
        workspace_id: wsId,
        title: params.title,
        framework: params.framework,
        version: "1.0",
        status: params.status ?? "draft",
        content_markdown: params.contentMarkdown,
        last_ai_instruction: params.instruction ?? null,
      })
      .select()
      .single();

    await supabase.from("audit_logs").insert({
      workspace_id: wsId,
      actor: params.actor,
      action: "POLICY_CREATED",
      details: `Generated policy "${params.title}" for ${params.framework}.`,
    });
    return {
      snapshot: await ensureSupabaseWorkspace(),
      policyId: inserted?.id ?? "",
    };
  }

  const local = await readLocalStore();
  let policyId = params.policyId ?? "";

  if (params.policyId) {
    const existing = local.policies.find((p) => p.id === params.policyId);
    if (existing) {
      existing.title = params.title;
      existing.framework = params.framework;
      existing.content_markdown = params.contentMarkdown;
      existing.status = params.status ?? existing.status;
      existing.version = (parseFloat(existing.version || "1.0") + 0.1).toFixed(1);
      existing.last_ai_instruction = params.instruction ?? existing.last_ai_instruction;
      existing.updated_at = now;
      local.auditLogs.unshift({
        id: randomUUID(),
        workspace_id: local.workspace.id,
        actor: params.actor,
        action: "POLICY_UPDATED",
        details: `Updated "${params.title}" (v${existing.version}).`,
        created_at: now,
      });
    }
  } else {
    policyId = randomUUID();
    local.policies.unshift({
      id: policyId,
      workspace_id: local.workspace.id,
      title: params.title,
      framework: params.framework,
      version: "1.0",
      status: params.status ?? "draft",
      content_markdown: params.contentMarkdown,
      last_ai_instruction: params.instruction ?? null,
      created_at: now,
      updated_at: now,
    });
    local.auditLogs.unshift({
      id: randomUUID(),
      workspace_id: local.workspace.id,
      actor: params.actor,
      action: "POLICY_CREATED",
      details: `Generated policy "${params.title}" for ${params.framework}.`,
      created_at: now,
    });
  }

  await writeLocalStore(local);
  return { snapshot: await getWorkspaceSnapshot(), policyId };
}

export async function recordEvidenceScan(
  scan: Omit<EvidenceScan, "id" | "workspace_id" | "scanned_at">
): Promise<WorkspaceSnapshot> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const snapshot = await ensureSupabaseWorkspace();
    const supabase = getSupabaseServerClient()!;
    const wsId = snapshot.workspace.id;

    await supabase
      .from("workspaces")
      .update({ github_repo: scan.repo_full_name, updated_at: now })
      .eq("id", wsId);

    await supabase.from("evidence_scans").insert({
      workspace_id: wsId,
      repo_full_name: scan.repo_full_name,
      overall_score: scan.overall_score,
      checks: scan.checks,
      ai_summary: scan.ai_summary,
    });

    await supabase.from("audit_logs").insert({
      workspace_id: wsId,
      actor: "GitHub Evidence Scanner",
      action: "REPO_EVIDENCE_SCANNED",
      details: `Scanned ${scan.repo_full_name} — ${scan.overall_score}% compliance controls verified.`,
    });

    return ensureSupabaseWorkspace();
  }

  const local = await readLocalStore();
  local.workspace.github_repo = scan.repo_full_name;
  local.scans.unshift({
    ...scan,
    id: randomUUID(),
    workspace_id: local.workspace.id,
    scanned_at: now,
  });
  local.auditLogs.unshift({
    id: randomUUID(),
    workspace_id: local.workspace.id,
    actor: "GitHub Evidence Scanner",
    action: "REPO_EVIDENCE_SCANNED",
    details: `Scanned ${scan.repo_full_name} — ${scan.overall_score}% compliance controls verified.`,
    created_at: now,
  });

  await writeLocalStore(local);
  return getWorkspaceSnapshot();
}
