// The existing MongoDB queries. One difference: both case study update routes now run the
// schema validators, where only one did before.
import "server-only";
import connectDB from "@/lib/db";
import { DuplicateError } from "@/lib/data/records";
import { PAGE_SIZE, type DataStore, type Doc, type Page } from "@/lib/data/types";
import Blog from "@/models/Blog";
import { Campaign } from "@/models/Campaign";
import CaseStudy from "@/models/CaseStudy";
import Lead from "@/models/Lead";
import VideoTestimonial from "@/models/VideoTestimonial";

const plain = <T>(value: unknown): T => JSON.parse(JSON.stringify(value ?? null)) as T;

async function run<T = Doc>(work: () => PromiseLike<unknown>): Promise<T> {
  await connectDB();
  try {
    return plain<T>(await work());
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new DuplicateError("Already exists");
    throw error;
  }
}

interface Skippable {
  skip(count: number): { limit(count: number): PromiseLike<unknown> };
}

async function page(query: () => Skippable, cursor?: string | null): Promise<Page> {
  const offset = Math.max(0, Number.parseInt(cursor ?? "", 10) || 0);
  const items = await run<Doc[]>(() => query().skip(offset).limit(PAGE_SIZE + 1));
  const more = items.length > PAGE_SIZE;
  if (more) items.pop();
  return { items, nextCursor: more ? String(offset + PAGE_SIZE) : null };
}

const found = async (work: () => PromiseLike<unknown>) => (await run<Doc | null>(work)) !== null;

export const mongoStore: DataStore = {
  leads: {
    create: async (data) => (await run<Doc>(() => Lead.create(data)))._id,
    // The MongoDB lead has no email status.
    setEmailStatus: async () => {},
    page: (cursor) => page(() => Lead.find({}).sort({ createdAt: -1 }), cursor),
    setStatus: (id, status) => run<Doc | null>(() => Lead.findByIdAndUpdate(id, { status }, { new: true })),
    delete: (id) => found(() => Lead.findByIdAndDelete(id)),
    recent: (limit) => run<Doc[]>(() => Lead.find({}).sort({ createdAt: -1 }).limit(limit)),
    count: () => run<number>(() => Lead.countDocuments({})),
    countByStatus: async () => {
      const stages = await run<{ _id: string; count: number }[]>(() =>
        Lead.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }])
      );
      return stages.map((stage) => ({ label: stage._id, value: stage.count }));
    },
  },
  blogs: {
    list: () => run<Doc[]>(() => Blog.find({}).sort({ createdAt: -1 }).lean()),
    page: (cursor) => page(() => Blog.find({}).sort({ createdAt: -1 }), cursor),
    getById: (id) => run<Doc | null>(() => Blog.findById(id)),
    getBySlug: (slug) => run<Doc | null>(() => Blog.findOne({ slug }).lean()),
    create: (data) => run(() => Blog.create(data)),
    update: (id, data) => run<Doc | null>(() => Blog.findByIdAndUpdate(id, data, { new: true })),
    delete: (id) => found(() => Blog.findByIdAndDelete(id)),
  },
  caseStudies: {
    page: (cursor) =>
      page(
        () =>
          CaseStudy.find({})
            .sort({ createdAt: -1 })
            .select("title status featured clientName coverImage createdAt slug"),
        cursor
      ),
    getById: (id) => run<Doc | null>(() => CaseStudy.findById(id)),
    getBySlug: (slug) => run<Doc | null>(() => CaseStudy.findOne({ slug })),
    getPublished: (slug) => run<Doc | null>(() => CaseStudy.findOne({ slug, status: "published" }).lean()),
    listPublished: (order) =>
      run<Doc[]>(() =>
        order === "featured"
          ? CaseStudy.find({ status: "published" })
              .sort({ featured: -1, publishedAt: -1 })
              .select("title slug coverImage excerpt industry")
          : CaseStudy.find({ status: "published" })
              .sort({ publishedAt: -1, createdAt: -1 })
              .select("title clientName industry coverImage excerpt slug results")
              .lean()
      ),
    create: (data) => run(() => CaseStudy.create(data)),
    update: (id, data) =>
      run<Doc | null>(() => CaseStudy.findByIdAndUpdate(id, data, { new: true, runValidators: true })),
    delete: (id) => found(() => CaseStudy.findByIdAndDelete(id)),
  },
  videos: {
    page: (cursor) => page(() => VideoTestimonial.find().sort({ order: 1, createdAt: -1 }).lean(), cursor),
    listPublished: () =>
      run<Doc[]>(() => VideoTestimonial.find({ status: "published" }).sort({ order: 1, createdAt: -1 }).lean()),
    create: (data) => run(() => VideoTestimonial.create(data)),
    delete: (id) => found(() => VideoTestimonial.findByIdAndDelete(id)),
  },
  campaigns: {
    create: async (data) => (await run<Doc>(() => Campaign.create(data)))._id,
    active: (limit) => run<Doc[]>(() => Campaign.find({ active: true }).limit(limit)),
  },
};
