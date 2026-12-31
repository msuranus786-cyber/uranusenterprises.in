import sharp from "sharp";
import { THUMB_SIZE } from "./product-shared";

const MAX_RAW_BYTES = 8 * 1024 * 1024;
const MAX_DIMENSION = 1280;

type ProcessResult =
  | { ok: true; data: Buffer<ArrayBuffer>; contentType: string }
  | { ok: false; error: string };

/** Re-encodes an uploaded photo to a bounded JPEG, auto-orienting from EXIF
 *  and stripping it. Also doubles as the real file-type check — if sharp
 *  can't decode it, it isn't a usable image regardless of what the browser
 *  claimed its MIME type was. */
export async function processReviewPhoto(file: File): Promise<ProcessResult> {
  if (file.size > MAX_RAW_BYTES) {
    return { ok: false, error: `${file.name || "One of your photos"} is too large.` };
  }

  const input = Buffer.from(await file.arrayBuffer());
  try {
    const data = await sharp(input)
      .rotate()
      .resize({ width: MAX_DIMENSION, withoutEnlargement: true })
      .jpeg({ quality: 72 })
      .toBuffer();
    return { ok: true, data: Buffer.from(data), contentType: "image/jpeg" };
  } catch {
    return { ok: false, error: "One of your photos couldn't be processed. Please use a JPG or PNG." };
  }
}

type ProductImageResult =
  | {
      ok: true;
      data: Buffer<ArrayBuffer>;
      thumb: Buffer<ArrayBuffer>;
      width: number;
      height: number;
      contentType: string;
    }
  | { ok: false; error: string };

/** Full-size and thumbnail JPEGs for a catalog photo. JPEG rather than WebP
 *  because the same file is the WhatsApp/social preview image. Transparent
 *  PNGs are flattened onto white. */
export async function processProductImage(file: File): Promise<ProductImageResult> {
  if (file.size > MAX_RAW_BYTES) {
    return { ok: false, error: "That photo is too large. Please use one under 8 MB." };
  }
  try {
    const base = sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .flatten({ background: "#ffffff" });
    const full = await base
      .clone()
      .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });
    const thumb = await base
      .clone()
      .resize({ width: THUMB_SIZE, height: THUMB_SIZE, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 76, mozjpeg: true })
      .toBuffer();
    return {
      ok: true,
      data: Buffer.from(full.data),
      thumb: Buffer.from(thumb),
      width: full.info.width,
      height: full.info.height,
      contentType: "image/jpeg",
    };
  } catch {
    return { ok: false, error: "That file couldn't be read as a photo. Please use a JPG or PNG." };
  }
}
