import "server-only";
import { Timestamp, type DocumentSnapshot, type Query } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { clean, DuplicateError, ValidationError, type Collection, type Input } from "@/lib/data/records";
import { PAGE_SIZE, type DataStore, type Doc, type Page } from "@/lib/data/types";

const col = (name: Collection) => adminDb().collection(name);

// A document id from a request must not be able to name a nested path.
const validId = (id: string) => typeof id === "string" && /^[^/]{1,200}$/.test(id) && id !== "." && id !== "..";

function plain(value: unknown): unknown {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(plain);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, plain(entry)]));
  }
  return value;
}

const toDoc = (snapshot: DocumentSnapshot): Doc => ({ ...(plain(snapshot.data()) as Input), _id: snapshot.id });

async function get(name: Collection, id: string): Promise<Doc | null> {
  if (!validId(id)) return null;
  const snapshot = await col(name).doc(id).get();
  return snapshot.exists ? toDoc(snapshot) : null;
}

const all = async (query: Query) => (await query.get()).docs.map(toDoc);

async function page(name: Collection, query: Query, cursor?: string | null): Promise<Page> {
  let limited = query.limit(PAGE_SIZE + 1);
  if (cursor && validId(cursor)) {
    const after = await col(name).doc(cursor).get();
    if (after.exists) limited = limited.startAfter(after);
  }
  const items = await all(limited);
  const more = items.length > PAGE_SIZE;
  if (more) items.pop();
  return { items, nextCursor: more ? items[items.length - 1]._id : null };
}

// A chosen date is honoured when valid, as the blog editor allows today.
function date(value: unknown): Date {
  const parsed = typeof value === "string" || value instanceof Date ? new Date(value) : new Date();
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

async function insert(name: Collection, data: Input, id?: string): Promise<Doc> {
  const now = new Date();
  const ref = id === undefined ? col(name).doc() : col(name).doc(id);
  try {
    await ref.create({ createdAt: now, updatedAt: now, ...data });
  } catch (error) {
    if ((error as { code?: number }).code === 6) throw new DuplicateError("Already exists");
    throw error;
  }
  return toDoc(await ref.get());
}

async function patch(name: Collection, id: string, data: Input): Promise<Doc | null> {
  if (!validId(id)) return null;
  const ref = col(name).doc(id);
  if (!(await ref.get()).exists) return null;
  await ref.update({ ...data, updatedAt: new Date() });
  return toDoc(await ref.get());
}

async function remove(name: Collection, id: string): Promise<boolean> {
  if (!validId(id)) return false;
  const ref = col(name).doc(id);
  if (!(await ref.get()).exists) return false;
  await ref.delete();
  return true;
}

// Blogs and case studies use the slug as the document id, which keeps addresses unique.
function slugId(slug: unknown): string {
  if (typeof slug !== "string" || !validId(slug)) {
    throw new ValidationError("The title does not make a usable web address");
  }
  return slug;
}

export const firestoreStore: DataStore = {
  leads: {
    create: async (data) => (await insert("leads", clean("leads", data)))._id,
    setEmailStatus: async (id, emailStatus) => {
      await patch("leads", id, { emailStatus });
    },
    page: (cursor) => page("leads", col("leads").orderBy("createdAt", "desc"), cursor),
    setStatus: async (id, status) => patch("leads", id, clean("leads", { status }, { partial: true })),
    delete: (id) => remove("leads", id),
    recent: (limit) => all(col("leads").orderBy("createdAt", "desc").limit(limit)),
    count: async () => (await col("leads").count().get()).data().count,
    countByStatus: async () => {
      const counts = await Promise.all(
        ["new", "contacted", "closed"].map(async (status) => ({
          label: status,
          value: (await col("leads").where("status", "==", status).count().get()).data().count,
        }))
      );
      return counts.filter((entry) => entry.value > 0);
    },
  },
  blogs: {
    list: () => all(col("blogs").orderBy("createdAt", "desc")),
    page: (cursor) => page("blogs", col("blogs").orderBy("createdAt", "desc"), cursor),
    getById: (id) => get("blogs", id),
    getBySlug: (slug) => get("blogs", slug),
    create: async (data) => {
      const id = slugId(data.slug);
      return insert("blogs", { ...clean("blogs", data), slug: id, createdAt: date(data.createdAt) }, id);
    },
    // The slug never changes, so existing links keep working.
    update: async (id, data) =>
      patch("blogs", id, {
        ...clean("blogs", data, { partial: true }),
        ...(data.createdAt ? { createdAt: date(data.createdAt) } : {}),
      }),
    delete: (id) => remove("blogs", id),
  },
  caseStudies: {
    page: (cursor) =>
      page(
        "caseStudies",
        col("caseStudies")
          .orderBy("createdAt", "desc")
          .select("title", "status", "featured", "clientName", "coverImage", "createdAt", "slug"),
        cursor
      ),
    getById: (id) => get("caseStudies", id),
    getBySlug: (slug) => get("caseStudies", slug),
    getPublished: async (slug) => {
      const study = await get("caseStudies", slug);
      return study?.status === "published" ? study : null;
    },
    listPublished: (order) => {
      const published = col("caseStudies").where("status", "==", "published");
      return all(
        order === "featured"
          ? published.orderBy("featured", "desc").orderBy("publishedAt", "desc")
          : published.orderBy("publishedAt", "desc")
      );
    },
    create: async (data) => {
      const id = slugId(data.slug);
      const fields = clean("caseStudies", data);
      // publishedAt is always present: Firestore leaves documents without it out of sorted lists.
      const publishedAt = fields.status === "published" ? new Date() : null;
      return insert("caseStudies", { ...fields, slug: id, publishedAt }, id);
    },
    update: async (id, data) => {
      const current = await get("caseStudies", id);
      if (!current) return null;
      const fields = clean("caseStudies", data, { partial: true });
      // Set when first published and then kept.
      const firstPublish = fields.status === "published" && !current.publishedAt;
      return patch("caseStudies", id, { ...fields, ...(firstPublish ? { publishedAt: new Date() } : {}) });
    },
    delete: (id) => remove("caseStudies", id),
  },
  videos: {
    page: (cursor) =>
      page("videoTestimonials", col("videoTestimonials").orderBy("order", "asc").orderBy("createdAt", "desc"), cursor),
    listPublished: () =>
      all(
        col("videoTestimonials")
          .where("status", "==", "published")
          .orderBy("order", "asc")
          .orderBy("createdAt", "desc")
      ),
    create: async (data) => insert("videoTestimonials", clean("videoTestimonials", data)),
    delete: (id) => remove("videoTestimonials", id),
  },
  campaigns: {
    create: async (data) => (await insert("campaigns", clean("campaigns", data)))._id,
    active: (limit) =>
      all(col("campaigns").where("active", "==", true).orderBy("createdAt", "desc").limit(limit)),
  },
};
