import { NextResponse } from "next/server";
import { data } from "@/lib/data";
import { sendLeadEmail } from "@/lib/mail";
import { clientKey } from "@/lib/security/client-key";
import { readEnquiry } from "@/lib/security/enquiry-input";
import { limitStore } from "@/lib/security/limit-store";
import { allowEnquiry } from "@/lib/security/rate-limit";

export async function POST(req: Request) {
  // 1. Validation, before anything is stored or sent
  const enquiry = await readEnquiry(req);
  if (!enquiry.ok) {
    return NextResponse.json({ error: enquiry.error }, { status: enquiry.status });
  }

  const limit = await allowEnquiry(limitStore(), clientKey(req.headers));
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many messages. Please try again later, or email or call us." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const { name, email, subject, message } = enquiry.data;

    // 2. Save to Database (Optional but recommended)
    let leadId: string | null = null;
    try {
      leadId = await data().leads.create({ name, email, subject, message, status: "new", source: "contact_form" });
    } catch (dbError) {
      console.error("Database save failed:", dbError);
      // We continue execution even if DB fails, to ensure email still tries to send
    }

    // 3. Send Email
    const emailResult = await sendLeadEmail({ name, email, subject, message });

    if (leadId) {
      await data()
        .leads.setEmailStatus(leadId, emailResult.success ? "sent" : "failed")
        .catch((error) => console.error("Email status not saved:", error));
    }

    if (!emailResult.success) {
      return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Message sent successfully!" });
  } catch (error) {
    console.error("Contact request failed:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}