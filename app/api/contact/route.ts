import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Lead from "@/models/Lead"; // Ensure you have the Lead model from previous steps
import { sendLeadEmail } from "@/lib/mail";
import { clientKey } from "@/lib/security/client-key";
import { readEnquiry } from "@/lib/security/enquiry-input";
import { mongoLimitStore } from "@/lib/security/mongo-limit-store";
import { allowEnquiry } from "@/lib/security/rate-limit";

export async function POST(req: Request) {
  // 1. Validation, before anything is stored or sent
  const enquiry = await readEnquiry(req);
  if (!enquiry.ok) {
    return NextResponse.json({ error: enquiry.error }, { status: enquiry.status });
  }

  const limit = await allowEnquiry(mongoLimitStore, clientKey(req.headers));
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many messages. Please try again later, or email or call us." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  await connectDB();

  try {
    const { name, email, subject, message } = enquiry.data;

    // 2. Save to Database (Optional but recommended)
    // If you haven't set up the Lead model yet, you can comment this block out.
    try {
        await Lead.create({ name, email, subject, message, status: "new" });
    } catch (dbError) {
        console.error("Database save failed:", dbError);
        // We continue execution even if DB fails, to ensure email still tries to send
    }

    // 3. Send Email
    const emailResult = await sendLeadEmail({ name, email, subject, message });

    if (!emailResult.success) {
      return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Message sent successfully!" });
  } catch (error: any) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}