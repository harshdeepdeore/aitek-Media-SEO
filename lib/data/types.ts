// The operations the site needs from a database. Records are plain JSON: the id is `_id`
// and dates are ISO strings, so screens do not care which database is behind them.

import type { Input } from "@/lib/data/records";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Doc = Record<string, any> & { _id: string };

export interface Page {
  items: Doc[];
  nextCursor: string | null;
}

export const PAGE_SIZE = 25;

export interface DataStore {
  leads: {
    create(data: Input): Promise<string>;
    setEmailStatus(id: string, emailStatus: "sent" | "failed"): Promise<void>;
    page(cursor?: string | null): Promise<Page>;
    setStatus(id: string, status: string): Promise<Doc | null>;
    delete(id: string): Promise<boolean>;
    recent(limit: number): Promise<Doc[]>;
    count(): Promise<number>;
    countByStatus(): Promise<{ label: string; value: number }[]>;
  };
  blogs: {
    list(): Promise<Doc[]>;
    page(cursor?: string | null): Promise<Page>;
    getById(id: string): Promise<Doc | null>;
    getBySlug(slug: string): Promise<Doc | null>;
    create(data: Input): Promise<Doc>;
    update(id: string, data: Input): Promise<Doc | null>;
    delete(id: string): Promise<boolean>;
  };
  caseStudies: {
    page(cursor?: string | null): Promise<Page>;
    getById(id: string): Promise<Doc | null>;
    getBySlug(slug: string): Promise<Doc | null>;
    getPublished(slug: string): Promise<Doc | null>;
    listPublished(order: "newest" | "featured"): Promise<Doc[]>;
    create(data: Input): Promise<Doc>;
    update(id: string, data: Input): Promise<Doc | null>;
    delete(id: string): Promise<boolean>;
  };
  videos: {
    page(cursor?: string | null): Promise<Page>;
    listPublished(): Promise<Doc[]>;
    create(data: Input): Promise<Doc>;
    delete(id: string): Promise<boolean>;
  };
  campaigns: {
    create(data: Input): Promise<string>;
    active(limit: number): Promise<Doc[]>;
  };
}
