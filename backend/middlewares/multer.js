import multer from "multer";

// Store uploaded files in memory to avoid Windows temp-file EBUSY locks
const storage = multer.memoryStorage();

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const upload = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB per image
    files: 6,
  },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only valid image files (JPEG, PNG, WebP, GIF, AVIF) are allowed"));
    }
  },
});

export default upload;
