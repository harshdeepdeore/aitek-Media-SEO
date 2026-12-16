import { NextResponse } from 'next/server';
import { data, ValidationError } from "@/lib/data";
import { logActivity } from "@/lib/data/audit";
import { requireAdminApi } from "@/lib/auth/guard";
import { sanitizeFields } from "@/lib/sanitize";

// PUT: Update a blog post
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const { id } = await params;
    const body = sanitizeFields(await req.json(), ["content"]);

    // 1. Check if blog exists first
    const existingBlog = await data().blogs.getById(id);
    if (!existingBlog) {
      return NextResponse.json(
        { error: 'Blog not found' },
        { status: 404 }
      );
    }

    // 2. Process Keywords (String "seo, react" -> Array ["seo", "react"])
    let keywordsArray = existingBlog.keywords; // Default to existing
    if (body.keywords && typeof body.keywords === 'string') {
        keywordsArray = body.keywords
            .split(',')
            .map((k: string) => k.trim())
            .filter((k: string) => k.length > 0);
    } else if (Array.isArray(body.keywords)) {
        // In case the frontend sends an array directly
        keywordsArray = body.keywords;
    }

    // 3. Update the Blog
    // Note: We generally do NOT auto-update the slug when the title changes 
    // to prevent breaking existing SEO links.
    const updatedBlog = await data().blogs.update(id, { ...body, keywords: keywordsArray });
    await logActivity("update", "blogs", id);

    return NextResponse.json(updatedBlog, { status: 200 });

  } catch (error) {
    if (error instanceof ValidationError) return NextResponse.json({ error: error.message }, { status: 400 });
    console.error("Error updating blog:", error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// DELETE: Remove a blog post
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const { id } = await params;

    const deletedBlog = await data().blogs.delete(id);

    if (!deletedBlog) {
      return NextResponse.json(
        { error: 'Blog not found' },
        { status: 404 }
      );
    }

    await logActivity("delete", "blogs", id);

    return NextResponse.json(
      { message: 'Blog deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting blog:", error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}


// GET: Fetch a single blog by ID
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const { id } = await params; 

    const blog = await data().blogs.getById(id);

    if (!blog) {
      return NextResponse.json({ error: 'Blog not found' }, { status: 404 });
    }

    return NextResponse.json(blog, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}