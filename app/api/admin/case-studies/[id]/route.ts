import { NextResponse } from "next/server";
import { data as store } from "@/lib/data";
import { logActivity } from "@/lib/data/audit";
import { requireAdminApi } from "@/lib/auth/guard";
import { SVG_URL_MESSAGE, isSvgUrl } from "@/lib/image-url";
import { sanitizeFields } from "@/lib/sanitize";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id } = await params;
  const data = sanitizeFields(await req.json(), ["challenge", "solution", "content"]);

  if (isSvgUrl(data.coverImage)) {
    const current = await store().caseStudies.getById(id);
    if (current?.coverImage !== data.coverImage) {
      return NextResponse.json({ error: SVG_URL_MESSAGE, message: SVG_URL_MESSAGE }, { status: 400 });
    }
  }

  const updated = await store().caseStudies.update(
    id,
    {
      ...data,
      publishedAt:
        data.status === "published" ? new Date() : undefined,
    }
  );
  if (updated) await logActivity("update", "caseStudies", id);

  return NextResponse.json(updated);
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id } = await params;
  if (await store().caseStudies.delete(id)) await logActivity("delete", "caseStudies", id);
  return NextResponse.json({ success: true });
}
