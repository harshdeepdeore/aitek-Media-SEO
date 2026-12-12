// Upload rules shared by the browser and the signing endpoint. No secrets in this file.

export const UPLOAD_FOLDER = "aitekmedia/uploads";
export const SIGNED_FORMATS = "jpg,png,webp";
export const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const ACCEPTED_IMAGE_TYPES = ALLOWED_MIME_TYPES.join(",");

// Checked in the browser only. It is NOT enforced by the server or by Cloudinary:
// files go straight to Cloudinary, whose upload presets have no file size setting.
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

// Public values, built into the browser bundle. The API secret is never read here.
export const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
export const API_KEY = process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY;
export const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_SIGNED_PRESET;
export const UPLOADS_CONFIGURED = Boolean(CLOUD_NAME && API_KEY && UPLOAD_PRESET);

export const SIGNATURE_ENDPOINT = "/api/admin/uploads/sign";

// Options for the blog cover CldUploadWidget. Size and format checks here apply to local files,
// so other sources are switched off.
export const COVER_WIDGET_OPTIONS = {
  folder: UPLOAD_FOLDER,
  sources: ["local" as const],
  multiple: false,
  maxFiles: 1,
  resourceType: "image",
  clientAllowedFormats: ["jpg", "jpeg", "png", "webp"],
  maxFileSize: MAX_UPLOAD_BYTES,
};
