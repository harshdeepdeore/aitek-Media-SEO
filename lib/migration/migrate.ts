// Copies MongoDB records into Firestore. It only ever creates documents: nothing in either
// database is updated or deleted, so it is safe to run again.
import { isDeepStrictEqual } from "node:util";
import type { Firestore } from "firebase-admin/firestore";
import { clean, type Collection, type Input } from "@/lib/data/records";
import { sanitizeFields } from "@/lib/sanitize";

export const SOURCES: Record<Collection, string> = {
  leads: "leads",
  blogs: "blogs",
  caseStudies: "casestudies",
  videoTestimonials: "videotestimonials",
  campaigns: "campaigns",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Source = (mongoCollection: string) => AsyncIterable<Record<string, any>> | Iterable<Record<string, any>>;

export interface Report {
  collection: Collection;
  found: number;
  imported: number; // in a dry run: would be imported
  skipped: number; // already there
  failed: { id: string; reason: string }[];
  different: string[]; // already there but not equal to the MongoDB record
}

const HTML: Partial<Record<Collection, string[]>> = {
  blogs: ["content"],
  caseStudies: ["challenge", "solution", "content"],
};

export function convert(collection: Collection, record: Record<string, any>) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const source = { ...record } as Input;
  const fields = clean(collection, HTML[collection] ? sanitizeFields(source, HTML[collection]!) : source);
  const createdAt = new Date(record.createdAt ?? record._id.getTimestamp?.() ?? Date.now());
  const out: Input = { ...fields, createdAt, updatedAt: new Date(record.updatedAt ?? createdAt) };
  let id = String(record._id);
  if (collection === "blogs" || collection === "caseStudies") {
    if (typeof record.slug !== "string" || !/^[^/]{1,200}$/.test(record.slug)) throw new Error("slug is missing or unusable");
    id = record.slug;
    out.slug = id;
  }
  if (collection === "caseStudies") out.publishedAt = record.publishedAt ? new Date(record.publishedAt) : null;
  return { id, out };
}

const comparable = (data: Input) =>
  Object.fromEntries(
    Object.entries(data).map(([key, value]) => {
      const date = value instanceof Date ? value : (value as { toDate?: () => Date } | null)?.toDate?.();
      return [key, date ? date.toISOString() : value];
    })
  );

export async function migrate(db: Firestore, source: Source, { apply = false } = {}): Promise<Report[]> {
  const reports: Report[] = [];
  for (const collection of Object.keys(SOURCES) as Collection[]) {
    const report: Report = { collection, found: 0, imported: 0, skipped: 0, failed: [], different: [] };
    reports.push(report);
    const seen = new Set<string>();

    const copy = async (record: Record<string, any>) => { // eslint-disable-line @typescript-eslint/no-explicit-any
      report.found += 1;
      let label = String(record._id);
      try {
        const { id, out } = convert(collection, record);
        label = id;
        if (seen.has(id)) throw new Error("another record has the same slug");
        seen.add(id);
        const ref = db.collection(collection).doc(id);
        const existing = await ref.get();
        if (!existing.exists) {
          if (apply) {
            await ref.create(out);
            // Read back what was stored.
            const stored = (await ref.get()).data() ?? {};
            if (!isDeepStrictEqual(comparable(stored), comparable(out))) throw new Error("stored copy does not match");
          }
          report.imported += 1;
          return;
        }
        report.skipped += 1;
        if (!isDeepStrictEqual(comparable(existing.data() ?? {}), comparable(out))) report.different.push(id);
      } catch (error) {
        // Field names only; record contents are never put in the report.
        report.failed.push({ id: label, reason: (error as Error).message });
      }
    };

    let batch: Promise<void>[] = [];
    for await (const record of source(SOURCES[collection])) {
      batch.push(copy(record));
      if (batch.length === 20) {
        await Promise.all(batch);
        batch = [];
      }
    }
    await Promise.all(batch);
  }
  return reports;
}
