import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import type {
  ComplianceFramework,
  ControlItem,
  RepoEvidenceCheck,
} from "./types";

const MODEL_ID = "gemini-4-hydrogen";

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.includes("your_gemini_api_key")) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

const AssessmentControlSchema = z.object({
  control_code: z.string(),
  domain: z.string(),
  title: z.string(),
  description: z.string(),
  status: z.enum(["compliant", "in_progress", "at_risk", "failing"]),
  severity: z.enum(["critical", "high", "medium", "low"]),
  owner: z.string(),
  remediation_steps: z.array(z.string()),
  required_evidence: z.string(),
  ai_rationale: z.string(),
});

const AssessmentResponseSchema = z.object({
  summary: z.string(),
  controls: z.array(AssessmentControlSchema).min(4).max(10),
  starter_policy_title: z.string(),
  starter_policy_markdown: z.string(),
});

const AssessmentJsonSchema = {
  type: "object",
  properties: {
    summary: {
      type: "string",
      description: "Executive summary of compliance posture and highest-priority risks.",
    },
    controls: {
      type: "array",
      items: {
        type: "object",
        properties: {
          control_code: { type: "string" },
          domain: { type: "string" },
          title: { type: "string" },
          description: { type: "string" },
          status: {
            type: "string",
            enum: ["compliant", "in_progress", "at_risk", "failing"],
          },
          severity: {
            type: "string",
            enum: ["critical", "high", "medium", "low"],
          },
          owner: { type: "string" },
          remediation_steps: {
            type: "array",
            items: { type: "string" },
          },
          required_evidence: { type: "string" },
          ai_rationale: { type: "string" },
        },
        required: [
          "control_code",
          "domain",
          "title",
          "description",
          "status",
          "severity",
          "owner",
          "remediation_steps",
          "required_evidence",
          "ai_rationale",
        ],
      },
    },
    starter_policy_title: { type: "string" },
    starter_policy_markdown: { type: "string" },
  },
  required: [
    "summary",
    "controls",
    "starter_policy_title",
    "starter_policy_markdown",
  ],
};

const PolicyDraftSchema = z.object({
  title: z.string(),
  content_markdown: z.string(),
  change_summary: z.string(),
});

const PolicyDraftJsonSchema = {
  type: "object",
  properties: {
    title: { type: "string" },
    content_markdown: { type: "string" },
    change_summary: { type: "string" },
  },
  required: ["title", "content_markdown", "change_summary"],
};

export async function runAiGapAssessment(input: {
  companyName: string;
  industry: string;
  targetFramework: ComplianceFramework;
  cloudStack: string;
  githubRepo: string;
  architectureNotes: string;
}) {
  const client = getGeminiClient();

  if (!client) {
    return {
      usedFallback: true,
      summary: `Preview assessment generated in offline mode for ${input.companyName} (${input.targetFramework}). Add GEMINI_API_KEY in .env.local to run live Gemini 4 Hydrogen analysis.`,
      controls: buildFallbackControls(input.targetFramework, input.cloudStack),
      starter_policy_title: `${input.targetFramework} Core Security Policy`,
      starter_policy_markdown: `# ${input.targetFramework} Core Security Policy — ${input.companyName}\n\n**Stack:** ${input.cloudStack}\n\n## 1. Scope\nApplies to all production infrastructure, GitHub repositories (${input.githubRepo || "organization repos"}), and engineering personnel.\n\n## 2. Controls\n- Enforce MFA & least-privilege RBAC.\n- Encrypt data in transit (TLS 1.2+) and at rest (AES-256).\n- Require peer-reviewed pull requests before production deploy.`,
    };
  }

  const prompt = `You are a Principal Security & Compliance Auditor (CISA / Lead ISO 27001 Auditor) powering VigilComp AI, an open-source compliance automation copilot inspired by Comp AI.

Analyze the startup profile below and produce a tailored ${input.targetFramework} gap assessment + one auditor-ready starter policy:
- Company Name: ${input.companyName}
- Industry: ${input.industry}
- Target Framework: ${input.targetFramework}
- Cloud & Tech Stack: ${input.cloudStack}
- GitHub Repository: ${input.githubRepo || "Not provided"}
- Architecture & Security Notes: ${input.architectureNotes}

Requirements:
1. Generate 6 concrete, framework-authentic controls (real control IDs like CC6.1, CC7.2, A.8.24, §164.312(a)(1), Art. 32 depending on ${input.targetFramework}).
2. Ground your status judgments and remediation steps in the actual stack (${input.cloudStack}) and architecture notes provided.
3. Keep remediation steps actionable for a startup engineering team.
4. Draft one complete, auditor-ready Markdown policy tailored to ${input.companyName} and ${input.cloudStack}.`;

  const interaction = await client.interactions.create({
    model: MODEL_ID,
    input: prompt,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: AssessmentJsonSchema,
    },
  });

  const parsed = AssessmentResponseSchema.parse(
    JSON.parse(interaction.output_text ?? "{}")
  );

  return {
    usedFallback: false,
    ...parsed,
  };
}

export async function generateOrRefinePolicy(input: {
  companyName: string;
  cloudStack: string;
  framework: ComplianceFramework;
  policyTitle: string;
  existingMarkdown?: string;
  instruction: string;
}) {
  const client = getGeminiClient();

  if (!client) {
    const base =
      input.existingMarkdown ||
      `# ${input.policyTitle} — ${input.companyName}\n\n**Framework:** ${input.framework}\n**Stack:** ${input.cloudStack}\n\n## 1. Policy Statement\n${input.companyName} maintains documented security controls aligned with ${input.framework}.`;
    return {
      usedFallback: true,
      title: input.policyTitle,
      content_markdown: `${base}\n\n## Addendum (Preview Mode)\n> Instruction queued: "${input.instruction}". Configure \`GEMINI_API_KEY\` to enable live Gemini 4 Hydrogen policy synthesis.`,
      change_summary: "Appended offline preview addendum (GEMINI_API_KEY not set).",
    };
  }

  const modePrompt = input.existingMarkdown
    ? `Refine the existing compliance policy below according to the user's instruction while keeping it auditor-ready and formatted in clean Markdown.\n\nExisting Policy:\n${input.existingMarkdown}\n\nUser Instruction: ${input.instruction}`
    : `Draft a complete, auditor-ready ${input.framework} policy titled "${input.policyTitle}" for ${input.companyName} (Stack: ${input.cloudStack}).\n\nSpecific requirements / context: ${input.instruction}`;

  const interaction = await client.interactions.create({
    model: MODEL_ID,
    input: modePrompt,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: PolicyDraftJsonSchema,
    },
  });

  const parsed = PolicyDraftSchema.parse(
    JSON.parse(interaction.output_text ?? "{}")
  );

  return {
    usedFallback: false,
    ...parsed,
  };
}

export async function summarizeRepoEvidence(
  repoFullName: string,
  framework: ComplianceFramework,
  checks: RepoEvidenceCheck[]
): Promise<{ summary: string; usedFallback: boolean }> {
  const client = getGeminiClient();
  const passedCount = checks.filter((c) => c.passed).length;

  if (!client) {
    return {
      usedFallback: true,
      summary: `Scanned ${repoFullName}: ${passedCount}/${checks.length} automated ${framework} engineering checks passed. Review failed items to close audit evidence gaps.`,
    };
  }

  const interaction = await client.interactions.create({
    model: MODEL_ID,
    input: `Summarize these automated GitHub repository compliance evidence checks for "${repoFullName}" against ${framework} in 2–3 crisp, actionable sentences for an engineering lead:\n${JSON.stringify(
      checks.map((c) => ({
        control: c.control_code,
        check: c.check_name,
        passed: c.passed,
        details: c.details,
      }))
    )}`,
  });

  return {
    usedFallback: false,
    summary:
      interaction.output_text?.trim() ||
      `Scanned ${repoFullName}: ${passedCount}/${checks.length} controls verified.`,
  };
}

export async function askComplianceCopilot(input: {
  question: string;
  previousInteractionId?: string | null;
  workspaceContext: {
    companyName: string;
    framework: ComplianceFramework;
    cloudStack: string;
    readinessScore: number;
    controls: Pick<ControlItem, "control_code" | "title" | "status" | "severity">[];
  };
}): Promise<{
  answer: string;
  interactionId: string | null;
  usedFallback: boolean;
}> {
  const client = getGeminiClient();

  if (!client) {
    return {
      usedFallback: true,
      interactionId: null,
      answer: `**Offline Copilot Preview (${input.workspaceContext.framework}):** ${input.workspaceContext.companyName} is currently at **${input.workspaceContext.readinessScore}%** readiness on ${input.workspaceContext.cloudStack}. Add \`GEMINI_API_KEY\` in \`.env.local\` to enable multi-turn Gemini 4 Hydrogen auditor guidance.`,
    };
  }

  const contextualPrompt = input.previousInteractionId
    ? input.question
    : `You are VigilComp AI Auditor Copilot. Answer concisely and practically using the startup's current compliance posture:
- Company: ${input.workspaceContext.companyName}
- Target Framework: ${input.workspaceContext.framework}
- Cloud Stack: ${input.workspaceContext.cloudStack}
- Readiness Score: ${input.workspaceContext.readinessScore}%
- Controls Snapshot: ${JSON.stringify(input.workspaceContext.controls)}

User Question: ${input.question}`;

  const interaction = await client.interactions.create({
    model: MODEL_ID,
    input: contextualPrompt,
    ...(input.previousInteractionId
      ? { previous_interaction_id: input.previousInteractionId }
      : {}),
  });

  return {
    usedFallback: false,
    interactionId: interaction.id ?? null,
    answer:
      interaction.output_text?.trim() ||
      "Unable to generate a response right now. Please try again.",
  };
}

function buildFallbackControls(
  framework: ComplianceFramework,
  cloudStack: string
) {
  const codePrefix =
    framework === "ISO 27001"
      ? "A."
      : framework === "HIPAA"
      ? "§164."
      : framework === "GDPR"
      ? "Art."
      : "CC";

  return [
    {
      control_code: `${codePrefix}1`,
      domain: "Access Control",
      title: "Least-Privilege RBAC & MFA",
      description: `Enforce SSO/MFA across ${cloudStack} and production repositories.`,
      status: "compliant" as const,
      severity: "critical" as const,
      owner: "Engineering Lead",
      remediation_steps: [
        "Verify MFA for all organization members",
        "Audit admin roles quarterly",
      ],
      required_evidence: "IdP MFA enforcement export and RBAC matrix.",
      ai_rationale: "Core identity perimeter control for all audits.",
    },
    {
      control_code: `${codePrefix}2`,
      domain: "Change Management",
      title: "Peer-Reviewed Pull Requests",
      description: "Require code review and CI status checks before main branch merges.",
      status: "at_risk" as const,
      severity: "high" as const,
      owner: "DevSecOps",
      remediation_steps: [
        "Enable GitHub branch protection rules on main",
        "Require at least 1 reviewer approval",
      ],
      required_evidence: "GitHub branch protection settings screenshot.",
      ai_rationale: "Auditors sample recent PRs to confirm separation of duties.",
    },
    {
      control_code: `${codePrefix}3`,
      domain: "Vulnerability Management",
      title: "Automated Dependency & Secret Scanning",
      description: "Continuously scan repositories for CVEs and leaked secrets.",
      status: "in_progress" as const,
      severity: "high" as const,
      owner: "Security Engineering",
      remediation_steps: [
        "Add .github/dependabot.yml",
        "Enable GitHub Push Protection",
      ],
      required_evidence: "Dependabot config and secret scanning logs.",
      ai_rationale: "Prevents credential leakage and unpatched CVEs.",
    },
    {
      control_code: `${codePrefix}4`,
      domain: "Incident Response",
      title: "Incident Triage & Breach Notification",
      description: "Maintain tested incident playbooks and vulnerability disclosure policy.",
      status: "failing" as const,
      severity: "critical" as const,
      owner: "CTO",
      remediation_steps: [
        "Publish SECURITY.md in repository root",
        "Approve Incident Response Plan and run tabletop drill",
      ],
      required_evidence: "Signed Incident Response Plan and drill report.",
      ai_rationale: "Required for enterprise customer security questionnaires.",
    },
  ];
}
