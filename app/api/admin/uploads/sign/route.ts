import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { requireAdminApi } from "@/lib/auth/guard";
import { presetProblem } from "@/lib/cloudinary-preset";
import {
  API_KEY,
  CLOUD_NAME,
  SIGNED_FORMATS,
  UPLOAD_FOLDER,
  UPLOAD_PRESET,
  UPLOADS_CONFIGURED,
} from "@/lib/upload-rules";

// The upload widget supplies its own timestamp; accept only a recent one.
const MAX_TIMESTAMP_AGE_SECONDS = 10 * 60;
const CLOCK_SKEW_SECONDS = 60;
const WIDGET_PARAMS = ["folder", "source", "timestamp", "upload_preset"];

type Params = Record<string, string | number>;

// Cloudinary signature: SHA-1 of the sorted "key=value" pairs followed by the API secret.
function sign(params: Params, secret: string) {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(toSign + secret).digest("hex");
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const refuse = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const secret = process.env.CLOUDINARY_API_SECRET;
  // Refuse to sign for the old unsigned preset, which carries none of the new restrictions.
  const reusesOldPreset = UPLOAD_PRESET === process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  if (!secret || !UPLOADS_CONFIGURED || reusesOldPreset) {
    console.error("Cloudinary signed uploads are not configured correctly.");
    return refuse("Image uploads are not configured.", 503);
  }

  const body: unknown = await req.json().catch(() => null);
  if (!isObject(body)) return refuse("Invalid request.");

  const now = Math.floor(Date.now() / 1000);

  // Nothing is signed unless the preset itself restricts formats and overwriting.
  const unsafePreset = async () => {
    const problem = await presetProblem(CLOUD_NAME!, UPLOAD_PRESET!, API_KEY!, secret);
    if (!problem) return null;
    console.error(`Cloudinary upload preset rejected: ${problem}.`);
    return refuse(`Image uploads are blocked: ${problem}.`, 503);
  };

  // Direct upload (lib/cloudinary.ts): the server chooses every parameter.
  if (Object.keys(body).length === 0) {
    const blocked = await unsafePreset();
    if (blocked) return blocked;

    const params: Params = {
      allowed_formats: SIGNED_FORMATS,
      folder: UPLOAD_FOLDER,
      overwrite: "false",
      timestamp: now,
      upload_preset: UPLOAD_PRESET!,
    };
    return NextResponse.json({
      signature: sign(params, secret),
      params,
      apiKey: API_KEY,
      cloudName: CLOUD_NAME,
    });
  }

  // Upload widget: it proposes the parameters, and every one of them must be expected.
  const proposed = body.paramsToSign;
  if (Object.keys(body).length !== 1 || !isObject(proposed)) return refuse("Invalid request.");

  const keys = Object.keys(proposed).sort();
  if (keys.join() !== WIDGET_PARAMS.join()) return refuse("Upload parameters are not allowed.");

  const { folder, source, timestamp, upload_preset } = proposed;
  if (
    folder !== UPLOAD_FOLDER ||
    source !== "uw" ||
    upload_preset !== UPLOAD_PRESET! ||
    typeof timestamp !== "number" ||
    !Number.isInteger(timestamp) ||
    timestamp < now - MAX_TIMESTAMP_AGE_SECONDS ||
    timestamp > now + CLOCK_SKEW_SECONDS
  ) {
    return refuse("Upload parameters are not allowed.");
  }

  const blocked = await unsafePreset();
  if (blocked) return blocked;

  return NextResponse.json({
    signature: sign({ folder, source, timestamp, upload_preset: UPLOAD_PRESET! }, secret),
  });
}
