import { NextResponse } from "next/server";
import { data as store, DuplicateError } from "@/lib/data";
import { logActivity } from "@/lib/data/audit";
import { cursorOf, pageResponse } from "@/lib/data/respond";
import { slugify } from "@/lib/slugify"; // Assuming this utility exists, otherwise use a helper function
import { requireAdminApi } from "@/lib/auth/guard";
import { SVG_URL_MESSAGE, isSvgUrl } from "@/lib/image-url";
import { sanitizeFields } from "@/lib/sanitize";

// --- GET: Fetch All or Single Case Study ---
export async function GET(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  try {
    if (id) {
      // 1. Fetch SINGLE document by ID (Returns Object)
      // We do NOT use .select() here because the Edit page needs all fields
      const caseStudy = await store().caseStudies.getById(id);
      
      if (!caseStudy) {
        return NextResponse.json({ error: "Case Study not found" }, { status: 404 });
      }
      
      return NextResponse.json(caseStudy);
    } else {
      // 2. Fetch a page of documents (Returns Array, list fields only)
      return pageResponse(await store().caseStudies.page(cursorOf(req)));
    }
  } catch (error) {
    console.error("GET Error:", error);
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}

// --- POST: Create New Case Study ---
export async function POST(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const data = sanitizeFields(await req.json(), ["challenge", "solution", "content"]);

    if (isSvgUrl(data.coverImage)) {
      return NextResponse.json({ error: SVG_URL_MESSAGE, message: SVG_URL_MESSAGE }, { status: 400 });
    }

    // Generate slug from title if not provided
    const slug = data.slug || slugify(data.title);

    // Check for duplicate slugs
    const exists = await store().caseStudies.getBySlug(slug);
    if (exists) {
      return NextResponse.json({ error: "A case study with this title already exists." }, { status: 400 });
    }

    const caseStudy = await store().caseStudies.create({
      ...data,
      slug,
      publishedAt: data.status === "published" ? new Date() : null,
    });

    await logActivity("create", "caseStudies", caseStudy._id);
    return NextResponse.json(caseStudy, { status: 201 });
  } catch (error: any) {
    if (error instanceof DuplicateError) {
      return NextResponse.json({ error: "A case study with this title already exists." }, { status: 400 });
    }
    console.error("Create Error:", error);
    // Return specific validation message if available
    return NextResponse.json({ message: error.message || "Failed to create case study" }, { status: 400 });
  }
}

// --- PUT: Update Existing Case Study ---
export async function PUT(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "ID required for update" }, { status: 400 });
  }

  try {
    const data = sanitizeFields(await req.json(), ["challenge", "solution", "content"]);

    // Optional: Re-generate slug if title changed (usually better to keep slug stable for SEO)
    // const slug = slugify(data.title); 

    if (isSvgUrl(data.coverImage)) {
      const current = await store().caseStudies.getById(id);
      if (current?.coverImage !== data.coverImage) {
        return NextResponse.json({ error: SVG_URL_MESSAGE, message: SVG_URL_MESSAGE }, { status: 400 });
      }
    }

    const updatedCaseStudy = await store().caseStudies.update(
      id,
      { 
        ...data, 
        updatedAt: new Date(),
        // If status changed to published, set publishedAt if not already set
        ...(data.status === 'published' ? { publishedAt: new Date() } : {}) 
      }
    );

    if (!updatedCaseStudy) {
      return NextResponse.json({ error: "Case Study not found" }, { status: 404 });
    }

    await logActivity("update", "caseStudies", id);
    return NextResponse.json(updatedCaseStudy);
  } catch (error: any) {
    console.error("Update Error:", error);
    return NextResponse.json({ message: error.message || "Failed to update" }, { status: 400 });
  }
}

// --- DELETE: Remove Case Study ---
export async function DELETE(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "ID required for deletion" }, { status: 400 });
  }

  try {
    const deleted = await store().caseStudies.delete(id);
    
    if (!deleted) {
      return NextResponse.json({ error: "Case Study not found" }, { status: 404 });
    }

    await logActivity("delete", "caseStudies", id);
    return NextResponse.json({ success: true, message: "Case Study deleted successfully" });
  } catch (error: any) {
    console.error("Delete Error:", error);
    return NextResponse.json({ error: "Failed to delete item" }, { status: 500 });
  }
}