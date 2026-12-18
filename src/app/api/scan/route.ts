import { NextResponse } from "next/server";
import { z } from "zod";
import { summarizeRepoEvidence } from "@/lib/gemini";
import { scanGitHubRepository } from "@/lib/github-scanner";
import { getWorkspaceSnapshot, recordEvidenceScan } from "@/lib/store";

const ScanBodySchema = z.object({
  repo: z.string().trim().min(3).max(200),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = ScanBodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid GitHub repository (owner/repo)." },
        { status: 400 }
      );
    }

    const current = await getWorkspaceSnapshot();
    const scanResult = await scanGitHubRepository(parsed.data.repo);
    const aiSummary = await summarizeRepoEvidence(
      scanResult.repoFullName,
      current.workspace.target_framework,
      scanResult.checks
    );

    const snapshot = await recordEvidenceScan({
      repo_full_name: scanResult.repoFullName,
      overall_score: scanResult.overallScore,
      checks: scanResult.checks,
      ai_summary: aiSummary.summary,
    });

    return NextResponse.json({
      snapshot,
      usedFallback: aiSummary.usedFallback,
    });
  } catch (error) {
    console.error("POST /api/scan failed:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to scan GitHub repository.",
      },
      { status: 400 }
    );
  }
}
