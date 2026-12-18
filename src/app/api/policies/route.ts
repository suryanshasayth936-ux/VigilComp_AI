import { NextResponse } from "next/server";
import { z } from "zod";
import { generateOrRefinePolicy } from "@/lib/gemini";
import { getWorkspaceSnapshot, savePolicyDocument } from "@/lib/store";

const PolicyBodySchema = z.object({
  policyId: z.string().optional(),
  policyTitle: z.string().trim().min(2).max(160),
  framework: z.enum(["SOC 2 Type II", "ISO 27001", "HIPAA", "GDPR"]),
  instruction: z.string().trim().min(3).max(2000),
  existingMarkdown: z.string().optional(),
  status: z.enum(["draft", "in_review", "approved"]).optional(),
  manualSaveOnly: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = PolicyBodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid policy request.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const current = await getWorkspaceSnapshot();

    if (data.manualSaveOnly && data.existingMarkdown !== undefined) {
      const saved = await savePolicyDocument({
        policyId: data.policyId,
        title: data.policyTitle,
        framework: data.framework,
        contentMarkdown: data.existingMarkdown,
        status: data.status,
        actor: "Compliance Lead",
      });
      return NextResponse.json({
        snapshot: saved.snapshot,
        policyId: saved.policyId,
        changeSummary: "Saved manual policy edits.",
        usedFallback: false,
      });
    }

    const generated = await generateOrRefinePolicy({
      companyName: current.workspace.company_name,
      cloudStack: current.workspace.cloud_stack,
      framework: data.framework,
      policyTitle: data.policyTitle,
      existingMarkdown: data.existingMarkdown,
      instruction: data.instruction,
    });

    const saved = await savePolicyDocument({
      policyId: data.policyId,
      title: generated.title,
      framework: data.framework,
      contentMarkdown: generated.content_markdown,
      status: data.status ?? (data.policyId ? "in_review" : "draft"),
      instruction: data.instruction,
      actor: generated.usedFallback
        ? "VigilComp Offline Engine"
        : "Gemini 4 Hydrogen Policy Copilot",
    });

    return NextResponse.json({
      snapshot: saved.snapshot,
      policyId: saved.policyId,
      changeSummary: generated.change_summary,
      usedFallback: generated.usedFallback,
    });
  } catch (error) {
    console.error("POST /api/policies failed:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate or update policy.",
      },
      { status: 500 }
    );
  }
}
