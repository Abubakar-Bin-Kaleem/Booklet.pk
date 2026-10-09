import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export const isCloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
);

export type UploadKind = "image" | "file";

/** Upload a buffer to Cloudinary and return the secure URL + public id. */
export async function uploadBuffer(
  buffer: Buffer,
  folder: string,
  kind: UploadKind = "image"
): Promise<{ url: string; publicId: string }> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `booklet/${folder}`,
        resource_type: kind === "image" ? "image" : "raw",
      },
      (error, result) => {
        if (error || !result) return reject(error || new Error("Upload failed"));
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

export async function destroyAsset(publicId: string, kind: UploadKind = "image") {
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: kind === "image" ? "image" : "raw",
    });
  } catch (err) {
    console.error("Cloudinary destroy failed", err);
  }
}

export default cloudinary;
