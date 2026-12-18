import { NextResponse } from "next/server";
import { getWorkspaceSnapshot } from "@/lib/store";

export async function GET() {
  try {
    const snapshot = await getWorkspaceSnapshot();
    return NextResponse.json(snapshot);
  } catch (error) {
    console.error("GET /api/workspace failed:", error);
    return NextResponse.json(
      { error: "Failed to load compliance workspace." },
      { status: 500 }
    );
  }
}
