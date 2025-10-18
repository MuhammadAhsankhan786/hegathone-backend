import multer from "multer";
import path from "path";
import fs from "fs";

// 📁 Temp folder (ensure it exists)
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// ⚙️ Multer config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});

// 🧩 File filter (optional: only images or PDFs)
const fileFilter = (req, file, cb) => {
  cb(null, true); // accept all for now
};

// 🎯 Final multer setup
const upload = multer({ storage, fileFilter });

// ✅ Default export
export default upload;
