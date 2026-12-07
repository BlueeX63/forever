import crypto from "crypto";
import { assertSupabase } from "../config/supabase.js";

export const PRODUCT_IMAGES_BUCKET =
  process.env.SUPABASE_STORAGE_BUCKET || "product-images";

let bucketEnsured = false;

const MIME_TO_EXT = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/avif": "avif",
};

export const ensureProductImagesBucket = async () => {
  if (bucketEnsured) return PRODUCT_IMAGES_BUCKET;
  const supabase = assertSupabase();

  const { data: existing, error: getErr } = await supabase.storage.getBucket(
    PRODUCT_IMAGES_BUCKET
  );
  if (existing && !getErr) {
    bucketEnsured = true;
    return PRODUCT_IMAGES_BUCKET;
  }

  const { error: createErr } = await supabase.storage.createBucket(
    PRODUCT_IMAGES_BUCKET,
    {
      public: true,
      fileSizeLimit: 15 * 1024 * 1024,
      allowedMimeTypes: Object.keys(MIME_TO_EXT),
    }
  );

  if (createErr && !String(createErr.message || "").toLowerCase().includes("already exists")) {
    throw createErr;
  }

  bucketEnsured = true;
  return PRODUCT_IMAGES_BUCKET;
};

export const uploadImageToSupabase = async ({
  buffer,
  mimetype = "image/webp",
  folder = "products",
}) => {
  if (!buffer) {
    throw new Error("Missing image file buffer");
  }

  const supabase = assertSupabase();
  const bucket = await ensureProductImagesBucket();
  const ext = MIME_TO_EXT[String(mimetype).toLowerCase()] || "webp";
  const filePath = `${folder}/${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;

  const { error: uploadErr } = await supabase.storage
    .from(bucket)
    .upload(filePath, buffer, {
      contentType: mimetype || "image/webp",
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadErr) throw uploadErr;

  const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(filePath);
  if (!publicData?.publicUrl) {
    throw new Error("Failed to generate public image URL from Supabase Storage");
  }

  return publicData.publicUrl;
};

export const removeStorageImagesByUrls = async (urls = []) => {
  if (!Array.isArray(urls) || urls.length === 0) return;
  try {
    const supabase = assertSupabase();
    const marker = `/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`;
    const paths = urls
      .map((url) => {
        const idx = String(url || "").indexOf(marker);
        return idx >= 0 ? decodeURIComponent(String(url).slice(idx + marker.length)) : null;
      })
      .filter(Boolean);

    if (paths.length > 0) {
      await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove(paths);
    }
  } catch {
    // Non-fatal cleanup
  }
};
