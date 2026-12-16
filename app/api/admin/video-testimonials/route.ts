import { NextResponse } from "next/server";
import { data as store } from "@/lib/data";
import { logActivity } from "@/lib/data/audit";
import { cursorOf, pageResponse } from "@/lib/data/respond";
import { requireAdminApi } from "@/lib/auth/guard";

// Helper to extract YouTube Video ID (handles regular and Shorts)
const extractYTId = (url: string) => {
  const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
  const match = url.match(regex);
  return match ? match[1] : null;
};

export async function GET(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    return pageResponse(await store().videos.page(cursorOf(req)));
  } catch (error) {
    console.error("Failed to fetch videos:", error);
    return NextResponse.json([]);
  }
}

export async function POST(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const data = await req.json();
    const videoId = extractYTId(data.youtubeUrl);
    
    if (!videoId) return NextResponse.json({ error: "Invalid YouTube URL" }, { status: 400 });

    const newVideo = await store().videos.create({ ...data, videoId });
    await logActivity("create", "videoTestimonials", newVideo._id);
    return NextResponse.json(newVideo, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}