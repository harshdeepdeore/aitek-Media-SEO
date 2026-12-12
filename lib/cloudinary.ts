import {
  ALLOWED_MIME_TYPES,
  MAX_UPLOAD_BYTES,
  SIGNATURE_ENDPOINT,
} from "@/lib/upload-rules";

// Signed upload. Throws with a readable message on any failure; never returns an empty URL.
export const uploadToCloudinary = async (file: File): Promise<string> => {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new Error("Only JPG, PNG and WebP images can be uploaded.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("The image is larger than 5 MB.");
  }

  // Plain fetch: redirecting to login here would discard unsaved editor content.
  const signResponse = await fetch(SIGNATURE_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  if (signResponse.status === 401) {
    throw new Error("Your session has expired. Sign in again in another tab, then retry.");
  }
  const signed = await signResponse.json().catch(() => null);
  if (!signResponse.ok || !signed?.signature) {
    throw new Error(signed?.error || "The upload could not be authorised.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", signed.apiKey);
  formData.append("signature", signed.signature);
  for (const [key, value] of Object.entries(signed.params)) {
    formData.append(key, String(value));
  }

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`,
    { method: "POST", body: formData }
  );
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.secure_url) {
    throw new Error(data?.error?.message || "Cloudinary rejected the upload.");
  }
  return data.secure_url;
};
