import { v2 as cloudinary } from "cloudinary";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export interface MediaUploadResult {
  url: string;
  thumbnailUrl: string;
  mediaType: "image" | "video";
  provider: "cloudinary" | "local";
  publicId?: string;
}

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const ALLOWED_VIDEO_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
};

export async function uploadStudioMedia(
  file: File
): Promise<MediaUploadResult> {
  const extFromName = path.extname(file.name || "").toLowerCase();
  const mime = (file.type || EXT_TO_MIME[extFromName] || "").toLowerCase();
  const isImage = ALLOWED_IMAGE_TYPES.has(mime);
  const isVideo = ALLOWED_VIDEO_TYPES.has(mime);

  if (!isImage && !isVideo) {
    throw new Error(
      "Unsupported file format. Please upload JPG, PNG, WebP, AVIF, MP4, MOV, or WebM."
    );
  }

  const maxBytes = isVideo ? 50 * 1024 * 1024 : 12 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(
      isVideo
        ? "Video file exceeds 50 MB limit."
        : "Image file exceeds 12 MB limit."
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const mediaType: "image" | "video" = isVideo ? "video" : "image";

  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });

    const folder =
      process.env.CLOUDINARY_UPLOAD_FOLDER || "charles-grace-studio";

    const uploaded = await new Promise<{
      secure_url: string;
      public_id: string;
    }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: mediaType,
          transformation:
            mediaType === "image"
              ? [{ quality: "auto", fetch_format: "auto" }]
              : undefined,
        },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error("Cloudinary upload failed"));
          } else {
            resolve({
              secure_url: result.secure_url,
              public_id: result.public_id,
            });
          }
        }
      );
      stream.end(buffer);
    });

    const thumb =
      mediaType === "video"
        ? uploaded.secure_url.replace(/\.[^/.]+$/, ".jpg")
        : uploaded.secure_url;

    return {
      url: uploaded.secure_url,
      thumbnailUrl: thumb,
      mediaType,
      provider: "cloudinary",
      publicId: uploaded.public_id,
    };
  }

  // Local studio storage fallback (works out of the box without Cloudinary credentials)
  const extMap: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/avif": ".avif",
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "video/quicktime": ".mov",
  };
  const ext = extMap[mime] || ".bin";
  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(path.join(uploadsDir, fileName), buffer);

  const localUrl = `/uploads/${fileName}`;
  return {
    url: localUrl,
    thumbnailUrl: mediaType === "image" ? localUrl : "",
    mediaType,
    provider: "local",
  };
}
