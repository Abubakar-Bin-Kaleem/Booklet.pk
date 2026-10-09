import { NextRequest } from "next/server";
import { requireRole, handler, ok, fail } from "@/lib/api-helpers";
import { uploadBuffer, isCloudinaryConfigured } from "@/lib/cloudinary";
import { MAX_FILE_SIZE, MAX_IMAGE_SIZE } from "@/lib/constants";

export const runtime = "nodejs";
// Allow larger uploads for PDFs/EPUBs.
export const maxDuration = 60;

const ALLOWED_IMAGE = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const ALLOWED_FILE = [
  "application/pdf",
  "application/epub+zip",
  "application/x-cbz",
  "application/zip",
  "application/octet-stream",
];

/** POST multipart/form-data with `file` and `kind` (image|file). Seller/admin only. */
export const POST = handler(async (req: NextRequest) => {
  requireRole(req, "seller", "admin");

  if (!isCloudinaryConfigured) {
    return fail(
      "File storage is not configured. Add CLOUDINARY_* env vars to enable uploads.",
      503
    );
  }

  const form = await req.formData();
  const file = form.get("file") as File | null;
  const kind = (form.get("kind") as string) === "file" ? "file" : "image";
  if (!file) return fail("No file provided", 400);

  const maxSize = kind === "image" ? MAX_IMAGE_SIZE : MAX_FILE_SIZE;
  if (file.size > maxSize) {
    return fail(`File too large. Max ${Math.round(maxSize / 1024 / 1024)}MB.`, 413);
  }

  const allowed = kind === "image" ? ALLOWED_IMAGE : ALLOWED_FILE;
  if (file.type && !allowed.includes(file.type)) {
    return fail(`Unsupported file type: ${file.type}`, 415);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const result = await uploadBuffer(buffer, kind === "image" ? "covers" : "files", kind as any);

  return ok({ url: result.url, publicId: result.publicId });
});
