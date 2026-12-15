// Server-side checks for the public contact form.

export const ENQUIRY_LIMITS = { name: 100, email: 254, subject: 150, message: 5000 } as const;

const MAX_BODY_CHARS = 20_000;
const DEFAULT_SUBJECT = "General Inquiry";
const EMAIL = /^[^\s@<>(),;:"\\]+@[^\s@<>(),;:"\\]+\.[^\s@<>(),;:"\\]+$/;
// Single-line fields end up in the email subject, so no line breaks or other control characters.
const CONTROL = /[\u0000-\u001F\u007F\u2028\u2029]/;
// The message may contain tabs and line breaks, but no other control characters.
const CONTROL_IN_TEXT = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

export interface Enquiry {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type EnquiryResult = { ok: true; data: Enquiry } | { ok: false; status: number; error: string };

const refuse = (error: string, status = 400): EnquiryResult => ({ ok: false, status, error });

export function validateEnquiry(body: unknown): EnquiryResult {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return refuse("Invalid request.");
  const input = body as Record<string, unknown>;
  if (Object.keys(input).some((key) => !Object.hasOwn(ENQUIRY_LIMITS, key))) return refuse("Invalid request.");

  const data = {} as Enquiry;
  for (const field of Object.keys(ENQUIRY_LIMITS) as (keyof Enquiry)[]) {
    const value = input[field] ?? "";
    if (typeof value !== "string") return refuse("Invalid request.");
    const text = value.trim();
    if (text.length > ENQUIRY_LIMITS[field]) {
      return refuse(`The ${field} must be ${ENQUIRY_LIMITS[field]} characters or fewer.`);
    }
    if ((field === "message" ? CONTROL_IN_TEXT : CONTROL).test(text)) {
      return refuse(`The ${field} contains characters that are not allowed.`);
    }
    data[field] = text;
  }

  if (!data.name || !data.email || !data.message) return refuse("Missing required fields");
  if (!EMAIL.test(data.email)) return refuse("Please enter a valid email address.");
  data.subject ||= DEFAULT_SUBJECT;
  return { ok: true, data };
}

// Requiring JSON also stops other websites from submitting the form with a plain HTML form.
export async function readEnquiry(request: Request): Promise<EnquiryResult> {
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json") return refuse("Invalid request.", 415);
  if (Number(request.headers.get("content-length")) > MAX_BODY_CHARS * 4) return refuse("The message is too long.", 413);

  const text = await request.text().catch(() => null);
  if (text === null) return refuse("Invalid request.");
  if (text.length > MAX_BODY_CHARS) return refuse("The message is too long.", 413);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return refuse("Invalid request.");
  }
  return validateEnquiry(body);
}
