import { NextResponse } from "next/server";
import { z } from "zod";
import { runAiGapAssessment } from "@/lib/gemini";
import { replaceAssessmentResults } from "@/lib/store";

const AssessBodySchema = z.object({
  companyName: z.string().trim().min(2).max(120),
  industry: z.string().trim().min(2).max(120),
  targetFramework: z.enum(["SOC 2 Type II", "ISO 27001", "HIPAA", "GDPR"]),
  cloudStack: z.string().trim().min(2).max(300),
  githubRepo: z.string().trim().max(180).optional().default(""),
  architectureNotes: z.string().trim().min(10).max(4000),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = AssessBodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid assessment input.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const aiResult = await runAiGapAssessment(input);

    const snapshot = await replaceAssessmentResults({
      companyName: input.companyName,
      industry: input.industry,
      targetFramework: input.targetFramework,
      cloudStack: input.cloudStack,
      githubRepo: input.githubRepo,
      architectureNotes: input.architectureNotes,
      controls: aiResult.controls.map((c) => ({
        ...c,
        framework: input.targetFramework,
      })),
      starterPolicy: {
        title: aiResult.starter_policy_title,
        framework: input.targetFramework,
        version: "1.0",
        status: "draft",
        content_markdown: aiResult.starter_policy_markdown,
        last_ai_instruction: "Initial AI Gap Assessment synthesis",
      },
      actor: aiResult.usedFallback
        ? "VigilComp Offline Engine"
        : "Gemini 4 Hydrogen Auditor",
      summaryNote: aiResult.summary,
    });

    return NextResponse.json({
      snapshot,
      summary: aiResult.summary,
      usedFallback: aiResult.usedFallback,
    });
  } catch (error) {
    console.error("POST /api/assess failed:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to run AI compliance assessment.",
      },
      { status: 500 }
    );
  }
}
