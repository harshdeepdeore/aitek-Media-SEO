// Server only. Before anything is signed, read the preset from Cloudinary and confirm that it
// enforces the restrictions both upload paths rely on. The upload widget cannot send
// allowed_formats or overwrite itself, so the preset is where those are applied.

const SAFE_FORMATS = ["jpg", "jpeg", "png", "webp"];
const CACHE_MS = 60_000;

let verified: { preset: string; until: number } | null = null;

const isOn = (value: unknown) => value === true || value === "true";
const isOff = (value: unknown) => value === false || value === "false";

interface PresetResponse {
  unsigned?: unknown;
  settings?: Record<string, unknown>;
}

function unsafeSetting({ unsigned, settings = {} }: PresetResponse): string | null {
  if (unsigned !== false) return "the preset must use Signed mode";

  const raw = settings.allowed_formats;
  const formats = (Array.isArray(raw) ? raw : String(raw ?? "").split(","))
    .map((format) => String(format).trim().toLowerCase())
    .filter(Boolean);
  if (!formats.length || formats.some((format) => !SAFE_FORMATS.includes(format))) {
    return "Allowed formats must be jpg,png,webp";
  }

  if (isOn(settings.overwrite)) return "Overwrite must be off";
  if (settings.public_id) return "the preset must not set a fixed public ID";
  if (isOn(settings.use_filename) && isOff(settings.unique_filename)) {
    return "file names must be unique";
  }
  return null;
}

// Returns null when the preset is safe to sign for, otherwise the reason it is not.
export async function presetProblem(
  cloudName: string,
  preset: string,
  apiKey: string,
  apiSecret: string
): Promise<string | null> {
  if (verified?.preset === preset && verified.until > Date.now()) return null;

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/upload_presets/${encodeURIComponent(preset)}`,
      {
        headers: {
          Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!response.ok) return `the preset could not be read (HTTP ${response.status})`;

    const problem = unsafeSetting(await response.json());
    if (!problem) verified = { preset, until: Date.now() + CACHE_MS };
    return problem;
  } catch {
    return "Cloudinary could not be reached to check the preset";
  }
}
