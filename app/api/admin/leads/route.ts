import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guard";
import { data } from "@/lib/data";
import { logActivity } from "@/lib/data/audit";
import { cursorOf, pageResponse } from "@/lib/data/respond";

// --- GET: Fetch a page of leads ---
export async function GET(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    return pageResponse(await data().leads.page(cursorOf(req)));
  } catch (error) {
    console.error("Failed to fetch leads:", error);
    return NextResponse.json({ error: "Failed to fetch leads" }, { status: 500 });
  }
}

// --- PATCH: Update lead status ---
export async function PATCH(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const { id, status } = await req.json();
    if (typeof id !== "string" || !["new", "contacted", "closed"].includes(status)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    const updatedLead = await data().leads.setStatus(id, status);
    if (updatedLead) await logActivity("update", "leads", id);
    return NextResponse.json(updatedLead);
  } catch (error) {
    console.error("Failed to update lead:", error);
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
  }
}

// --- DELETE: Remove a lead ---
export async function DELETE(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    if (await data().leads.delete(id)) await logActivity("delete", "leads", id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete lead:", error);
    return NextResponse.json({ error: "Failed to delete lead" }, { status: 500 });
  }
}
