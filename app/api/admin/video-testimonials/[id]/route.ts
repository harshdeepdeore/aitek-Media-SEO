import { NextResponse } from "next/server";
import { data } from "@/lib/data";
import { logActivity } from "@/lib/data/audit";
import { requireAdminApi } from "@/lib/auth/guard";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id } = await params;
  try {
    if (await data().videos.delete(id)) await logActivity("delete", "videoTestimonials", id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}