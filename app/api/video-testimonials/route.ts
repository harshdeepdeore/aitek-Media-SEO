import { NextResponse } from "next/server";
import { data } from "@/lib/data";

export const dynamic = "force-dynamic";

// Public, read-only: published video testimonials for the website.
export async function GET() {
  try {
    return NextResponse.json(await data().videos.listPublished());
  } catch {
    return NextResponse.json([]);
  }
}
