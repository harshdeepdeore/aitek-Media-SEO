import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import VideoTestimonial from "@/models/VideoTestimonial";

// Public, read-only: published video testimonials for the website.
export async function GET() {
  try {
    await connectDB();
    const videos = await VideoTestimonial.find({ status: "published" })
      .sort({ order: 1, createdAt: -1 })
      .lean();
    return NextResponse.json(videos);
  } catch {
    return NextResponse.json([]);
  }
}
