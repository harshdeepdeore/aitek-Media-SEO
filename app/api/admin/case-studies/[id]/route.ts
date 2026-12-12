import { NextResponse } from "next/server";
import  connectDB  from "@/lib/db";
import CaseStudy from "@/models/CaseStudy";
import { requireAdminApi } from "@/lib/auth/guard";
import { SVG_URL_MESSAGE, isSvgUrl } from "@/lib/image-url";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id } = await params;
  await connectDB();
  const data = await req.json();

  if (isSvgUrl(data.coverImage)) {
    const current = await CaseStudy.findById(id);
    if (current?.coverImage !== data.coverImage) {
      return NextResponse.json({ error: SVG_URL_MESSAGE, message: SVG_URL_MESSAGE }, { status: 400 });
    }
  }

  const updated = await CaseStudy.findByIdAndUpdate(
    id,
    {
      ...data,
      publishedAt:
        data.status === "published" ? new Date() : undefined,
    },
    { new: true }
  );

  return NextResponse.json(updated);
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id } = await params;
  await connectDB();
  await CaseStudy.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}
