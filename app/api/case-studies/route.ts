import { NextResponse } from "next/server";
import { data } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await data().caseStudies.listPublished("featured"));
}
