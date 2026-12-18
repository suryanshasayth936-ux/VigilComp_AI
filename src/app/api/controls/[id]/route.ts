import { NextResponse } from "next/server";
import { z } from "zod";
import { updateControlStatus } from "@/lib/store";

const PatchControlSchema = z.object({
  status: z.enum(["compliant", "in_progress", "at_risk", "failing"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const json = await req.json();
    const parsed = PatchControlSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid control status." },
        { status: 400 }
      );
    }

    const snapshot = await updateControlStatus(id, parsed.data.status);
    return NextResponse.json({ snapshot });
  } catch (error) {
    console.error("PATCH /api/controls/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to update control status." },
      { status: 500 }
    );
  }
}
