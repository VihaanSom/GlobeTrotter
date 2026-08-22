import { env } from "../config/env";
import { AppError } from "../middleware/error-handler.middleware";

const FREEIMAGE_UPLOAD_URL = "https://freeimage.host/api/1/upload";
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
const ALLOWED_MIME_PREFIXES = ["data:image/jpeg", "data:image/png", "data:image/webp", "data:image/gif"];

interface FreeImageUploadResponse {
  status_code: number;
  image?: {
    url: string;
    display_url: string;
  };
  error?: {
    message: string;
  };
}

/**
 * Resolves an avatar/image input into a hosted URL.
 *
 * - `null` / empty string  -> null (no avatar)
 * - http(s) URL            -> returned as-is (preset avatars are already hosted)
 * - base64 data URL        -> uploaded to FreeImage.Host, hosted URL returned
 */
export async function resolveImageUrl(
  input: string | null | undefined,
  context = "image"
): Promise<string | null> {
  if (!input || input.trim() === "") {
    return null;
  }

  const value = input.trim();

  // Already a hosted URL (e.g. preset avatar) — use as-is
  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  // Base64 data URL — upload to FreeImage.Host
  if (!value.startsWith("data:")) {
    throw new AppError(`Invalid ${context}: must be a URL or base64 data URL`, 400);
  }

  if (!ALLOWED_MIME_PREFIXES.some((prefix) => value.toLowerCase().startsWith(prefix))) {
    throw new AppError(`${context} must be a JPEG, PNG, WebP, or GIF image`, 400);
  }

  const base64Data = value.split(",")[1];
  if (!base64Data) {
    throw new AppError(`Invalid ${context}: malformed base64 data`, 400);
  }

  const sizeBytes = Buffer.byteLength(base64Data, "base64");
  if (sizeBytes > MAX_IMAGE_SIZE_BYTES) {
    throw new AppError(`${context} size must be less than 2MB`, 413);
  }

  return uploadToFreeImage(base64Data);
}

async function uploadToFreeImage(base64Data: string): Promise<string> {
  const body = new URLSearchParams({
    key: env.FREEIMAGE_API_KEY,
    action: "upload",
    source: base64Data,
    format: "json",
  });

  let response: Response;
  try {
    response = await fetch(FREEIMAGE_UPLOAD_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    });
  } catch {
    throw new AppError("Failed to reach image hosting service", 502);
  }

  let payload: FreeImageUploadResponse;
  try {
    payload = (await response.json()) as FreeImageUploadResponse;
  } catch {
    throw new AppError("Invalid response from image hosting service", 502);
  }

  if (!response.ok || payload.status_code !== 200 || !payload.image?.url) {
    throw new AppError(payload.error?.message ?? "Image upload failed", 502);
  }

  return payload.image.url;
}
