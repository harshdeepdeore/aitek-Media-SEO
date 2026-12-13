// Server side. Cleans the rich text of blog posts and case studies, both when it is saved and
// when it is displayed (so content stored earlier is covered too).

import sanitizeHtml from "sanitize-html";

const COLOUR = [/^#[0-9a-f]{3,8}$/i, /^rgba?\(\s*[\d\s.,%]+\)$/i, /^[a-z]+$/i];

const OPTIONS: sanitizeHtml.IOptions = {
  // Only what the two editors produce, plus ordinary article markup.
  allowedTags: [
    "p", "br", "hr", "h1", "h2", "h3", "h4", "h5", "h6",
    "strong", "b", "em", "i", "u", "s", "strike", "mark", "sub", "sup", "span", "div",
    "blockquote", "pre", "code", "ul", "ol", "li", "a", "img",
    "table", "thead", "tbody", "tr", "th", "td",
  ],
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "title", "width", "height"],
    code: ["class"],
    ol: ["start"],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
    "*": ["style"],
  },
  allowedClasses: { code: [/^language-[\w-]+$/] },
  allowedStyles: { "*": { color: COLOUR, "text-align": [/^(left|right|center|justify)$/] } },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https"] },
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      // A link that opens a new tab must not give that page control of this one.
      attribs: attribs.target ? { ...attribs, rel: "noopener noreferrer nofollow" } : attribs,
    }),
  },
};

export function sanitizeRichText(html: unknown): string {
  return typeof html === "string" ? sanitizeHtml(html, OPTIONS) : "";
}

// Cleans the named fields of a request body, leaving absent fields absent.
export function sanitizeFields<T>(body: T, fields: string[]): T {
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    for (const field of fields) {
      if (typeof record[field] === "string") record[field] = sanitizeRichText(record[field]);
    }
  }
  return body;
}
