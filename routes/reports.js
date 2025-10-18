import express from "express";
import multer from "multer";
import auth from "../middleware/auth.js";
import cloudinary from "../services/cloudinary.js";
import File from "../models/File.js";
import Insight from "../models/Insight.js";
import geminiService from "../services/geminiService.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Upload file
router.post("/upload", auth, upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file" });
  const uploadRes = await cloudinary.uploader.upload_stream(
    { resource_type: "auto" },
    (error, result) => {
      if (error) return res.status(500).json({ error });
      File.create({
        userId: req.user.id,
        filename: req.file.originalname,
        url: result.secure_url,
        type: req.file.mimetype,
        date: new Date(),
      }).then((f) => res.json({ id: f._id, url: f.url }));
    }
  );
  req.file.stream.pipe(uploadRes);
});

// Get all files
router.get("/", auth, async (req, res) => {
  const files = await File.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json(files);
});

// Get single report + insight
router.get("/:id", auth, async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, userId: req.user.id });
  if (!file) return res.status(404).json({ error: "Not found" });
  const insight = await Insight.findOne({ fileId: file._id });
  res.json({ file, insight });
});

// Analyze file (Gemini)
router.post("/:id/analyze", auth, async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, userId: req.user.id });
  if (!file) return res.status(404).json({ error: "Not found" });

  const { summaryEn, summaryRoman, highlights, doctorQuestions } =
    await geminiService.analyzeFile(file.url);

  const insight = await Insight.create({
    fileId: file._id,
    userId: req.user.id,
    summaryEn,
    summaryRoman,
    highlights,
    doctorQuestions,
  });

  res.json(insight);
});

export default router;
