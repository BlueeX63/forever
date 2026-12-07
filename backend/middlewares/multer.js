import multer from "multer";

// Store uploaded files in memory to avoid Windows temp-file EBUSY locks
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB per image
  },
});

export default upload;
