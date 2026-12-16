import { NextResponse } from 'next/server';
import { requireAdminApi } from "@/lib/auth/guard";
import { data, DuplicateError, ValidationError } from "@/lib/data";
import { logActivity } from "@/lib/data/audit";
import { cursorOf, pageResponse } from "@/lib/data/respond";
import { sanitizeFields } from "@/lib/sanitize";

const createSlug = (title: string) => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
};

const duplicate = () => NextResponse.json({ error: 'A blog with this title already exists.' }, { status: 400 });

export async function POST(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const body = sanitizeFields(await req.json(), ["content"]);

    if (!body.title || !body.content) {
      return NextResponse.json({ error: 'Title and Content are required.' }, { status: 400 });
    }

    const slug = createSlug(body.title);

    if (await data().blogs.getBySlug(slug)) return duplicate();

    // Process Keywords: Convert "seo, nextjs, react" -> ["seo", "nextjs", "react"]
    let keywordsArray: string[] = [];
    if (body.keywords && typeof body.keywords === 'string') {
      keywordsArray = body.keywords.split(',').map((k: string) => k.trim()).filter((k: string) => k.length > 0);
    }

    const newBlog = await data().blogs.create({
      ...body,
      slug,
      keywords: keywordsArray, // Save as array
      createdAt: body.createdAt ? new Date(body.createdAt) : new Date(),
    });
    await logActivity("create", "blogs", newBlog._id);

    return NextResponse.json(newBlog, { status: 201 });
  } catch (error) {
    if (error instanceof DuplicateError) return duplicate();
    if (error instanceof ValidationError) return NextResponse.json({ error: error.message }, { status: 400 });
    console.error("Error creating blog:", error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// GET: Fetch a page of blogs, newest first
export async function GET(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    return pageResponse(await data().blogs.page(cursorOf(req)));
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return NextResponse.json({ error: 'Failed to fetch blogs' }, { status: 500 });
  }
}
