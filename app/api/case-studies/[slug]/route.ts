import { NextResponse } from "next/server";
import { data } from "@/lib/data";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  // In Next.js 15, params is a Promise
  const { slug } = await params;

  try {
    const caseStudy = await data().caseStudies.getPublished(slug);

    if (!caseStudy) {
      return NextResponse.json({ error: "Case Study not found" }, { status: 404 });
    }

    return NextResponse.json(caseStudy);
  } catch (error) {
    console.error("Failed to fetch case study:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
