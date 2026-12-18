import { NextResponse } from "next/server";
import { z } from "zod";
import { askComplianceCopilot } from "@/lib/gemini";
import { getWorkspaceSnapshot } from "@/lib/store";

const CopilotBodySchema = z.object({
  question: z.string().trim().min(2).max(2000),
  previousInteractionId: z.string().nullable().optional(),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = CopilotBodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a compliance question." },
        { status: 400 }
      );
    }

    const current = await getWorkspaceSnapshot();
    const result = await askComplianceCopilot({
      question: parsed.data.question,
      previousInteractionId: parsed.data.previousInteractionId,
      workspaceContext: {
        companyName: current.workspace.company_name,
        framework: current.workspace.target_framework,
        cloudStack: current.workspace.cloud_stack,
        readinessScore: current.workspace.readiness_score,
        controls: current.controls.map((c) => ({
          control_code: c.control_code,
          title: c.title,
          status: c.status,
          severity: c.severity,
        })),
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/copilot failed:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to reach AI compliance copilot.",
      },
      { status: 500 }
    );
  }
}
