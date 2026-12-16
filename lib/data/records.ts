// Field rules for each Firestore collection (FIREBASE_DATABASE_SCHEMA.md). Only listed
// fields are ever stored; anything else sent by a client is dropped.

export class ValidationError extends Error {}
export class DuplicateError extends Error {}

export type Input = Record<string, unknown>;

interface Rule {
  type: "text" | "texts" | "boolean" | "number" | "results" | "testimonials";
  required?: boolean;
  max?: number;
  values?: readonly string[];
  fallback?: unknown;
}
type Rules = Record<string, Rule>;

const text = (extra: Partial<Rule> = {}): Rule => ({ type: "text", ...extra });
const required = (extra: Partial<Rule> = {}): Rule => text({ required: true, ...extra });

export const RULES = {
  leads: {
    name: required({ max: 120 }),
    email: required({ max: 254 }),
    subject: text({ max: 200, fallback: "General Inquiry" }),
    message: required({ max: 5000 }),
    status: required({ values: ["new", "contacted", "closed"], fallback: "new" }),
    source: required({ values: ["contact_form", "server_action"], fallback: "contact_form" }),
    emailStatus: required({ values: ["pending", "sent", "failed"], fallback: "pending" }),
  },
  blogs: {
    title: required({ max: 200 }),
    content: required(),
    coverImage: text(),
    author: required({ max: 120, fallback: "Thinqit Agency" }),
    metaTitle: text({ max: 200 }),
    metaDescription: text({ max: 320 }),
    keywords: { type: "texts", max: 20, fallback: [] },
  },
  caseStudies: {
    title: required(),
    clientName: required(),
    excerpt: required(),
    challenge: required(),
    content: required(),
    coverImage: required(),
    status: required({ values: ["draft", "published"], fallback: "draft" }),
    featured: { type: "boolean", fallback: false },
    industry: text(),
    solution: text(),
    websiteUrl: text(),
    metaTitle: text(),
    metaDescription: text(),
    schemaMarkup: text(),
    servicesProvided: { type: "texts", fallback: [] },
    keywords: { type: "texts", fallback: [] },
    galleryImages: { type: "texts", fallback: [] },
    results: { type: "results", fallback: [] },
    testimonials: { type: "testimonials", fallback: [] },
  },
  videoTestimonials: {
    clientName: required(),
    companyName: required(),
    shortDescription: required({ max: 120 }),
    youtubeUrl: required(),
    videoId: required(),
    status: required({ values: ["draft", "published"], fallback: "published" }),
    order: { type: "number", fallback: 0 },
  },
  campaigns: {
    name: text(),
    metric: text(),
    lift: text(),
    budget: text(),
    active: { type: "boolean", fallback: true },
  },
} satisfies Record<string, Rules>;

export type Collection = keyof typeof RULES;

// Firestore refuses documents over 1 MiB.
const MAX_DOCUMENT_BYTES = 900_000;

const isObject = (value: unknown): value is Input =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function textValue(name: string, value: unknown): string {
  if (typeof value !== "string" && typeof value !== "number") throw new ValidationError(`${name} must be text`);
  return String(value);
}

function list(name: string, value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new ValidationError(`${name} must be a list`);
  return value;
}

function item(name: string, value: unknown, keys: string[], needed: string[]): Input {
  if (!isObject(value)) throw new ValidationError(`${name} has an invalid entry`);
  const out: Input = {};
  for (const key of keys) {
    const entry = value[key];
    if (entry === undefined || entry === null || entry === "") {
      if (needed.includes(key)) throw new ValidationError(`${name}: ${key} is required`);
      continue;
    }
    if (key === "rating") {
      const rating = Number(entry);
      if (!(rating >= 1 && rating <= 5)) throw new ValidationError("rating must be from 1 to 5");
      out[key] = rating;
    } else out[key] = textValue(key, entry).trim();
  }
  return out;
}

function convert(name: string, rule: Rule, value: unknown): unknown {
  switch (rule.type) {
    case "text": {
      const result = textValue(name, value);
      if (rule.required && !result.trim()) throw new ValidationError(`${name} is required`);
      if (rule.max && result.length > rule.max) throw new ValidationError(`${name} is too long`);
      if (rule.values && !rule.values.includes(result)) throw new ValidationError(`${name} is not an allowed value`);
      return result;
    }
    case "texts": {
      const result = list(name, value).map((entry) => textValue(name, entry));
      if (rule.max && result.length > rule.max) throw new ValidationError(`${name} has too many entries`);
      return result;
    }
    case "boolean":
      return value === true || value === "true";
    case "number": {
      const result = Number(value);
      if (!Number.isFinite(result)) throw new ValidationError(`${name} must be a number`);
      return result;
    }
    case "results":
      return list(name, value).map((entry) => item(name, entry, ["label", "value"], ["label", "value"]));
    case "testimonials":
      return list(name, value).map((entry) =>
        item(
          name,
          entry,
          ["quote", "authorName", "authorRole", "authorCompany", "authorImage", "rating"],
          ["quote", "authorName"]
        )
      );
  }
}

// partial: only check and return the fields that were sent (updates).
export function clean(collection: Collection, input: Input, { partial = false } = {}): Input {
  const out: Input = {};
  for (const [name, rule] of Object.entries(RULES[collection] as Rules)) {
    let value = input[name];
    if (value === undefined && partial) continue;
    if (value === undefined || value === null || value === "") {
      if (rule.fallback !== undefined) value = rule.fallback;
      else if (rule.required) throw new ValidationError(`${name} is required`);
      else if (partial) value = "";
      else continue;
    }
    out[name] = convert(name, rule, value);
  }
  if (new TextEncoder().encode(JSON.stringify(out)).length > MAX_DOCUMENT_BYTES) {
    throw new ValidationError("This entry is too large to save");
  }
  return out;
}
