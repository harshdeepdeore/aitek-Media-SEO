import { NextResponse } from "next/server";
import type { Page } from "@/lib/data/types";

// Lists stay plain arrays; the place to continue from travels in a header.
export function pageResponse({ items, nextCursor }: Page) {
  return NextResponse.json(items, { headers: nextCursor ? { "X-Next-Cursor": nextCursor } : undefined });
}

export const cursorOf = (request: Request) => new URL(request.url).searchParams.get("cursor");
