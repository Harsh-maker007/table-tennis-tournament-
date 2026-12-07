import { NextRequest, NextResponse } from "next/server";
import { generateCategoryDraw } from "@/lib/draw-engine";
import { publishRealtime } from "@/lib/realtime";
import { requireOrganizer } from "@/lib/auth";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireOrganizer();
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const result = await generateCategoryDraw(id);
    publishRealtime("draw:generated", { categoryId: id, ...result });
    return NextResponse.json({ success: true, ...result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to generate draw";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
