import { NextResponse } from "next/server";
import { getProjectState } from "@/lib/project";

export async function GET(_request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const state = await getProjectState(projectId);
  if (!state) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json(state);
}
