import express from "express";
import upload from "../middleware/upload.js";
import cloudinary from "../services/cloudinary.js";
import fs from "fs";
import File from "../models/File.js";
import Insight from "../models/Insight.js";
import jwt from "jsonwebtoken";
import { analyzeFile } from "../services/geminiService.js";

const router = express.Router();

// 🔐 JWT Middleware
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ ok: false, error: "No token" });

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (err) {
    return res.status(403).json({ ok: false, error: "Invalid token" });
  }
}

// 📤 Upload
router.post("/upload", verifyToken, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ ok: false, error: "No file uploaded" });

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "healthmate_uploads",
    });
    fs.unlinkSync(req.file.path);

    const newFile = new File({
      userId: req.userId,
      filename: req.file.originalname,
      url: result.secure_url,
      type: req.file.mimetype,
    });

    await newFile.save();
    res.json({ ok: true, file: newFile });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// 📋 List user files
router.get("/", verifyToken, async (req, res) => {
  try {
    const files = await File.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json({ ok: true, files });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// 📄 Single report + insight
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const file = await File.findOne({ _id: req.params.id, userId: req.userId });
    if (!file) return res.status(404).json({ ok: false, error: "File not found" });

    const insight = await Insight.findOne({ fileId: file._id });
    res.json({ ok: true, file, insight });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// 🤖 Analyze report with Gemini (or stub)
router.post("/:id/analyze", verifyToken, async (req, res) => {
  try {
    const file = await File.findOne({ _id: req.params.id, userId: req.userId });
    if (!file) return res.status(404).json({ ok: false, error: "File not found" });

    // Call Gemini service (or stub)
    const aiResult = await analyzeFile(file.url);

    // Save in DB
    const insight = new Insight({
      fileId: file._id,
      userId: req.userId,
      summaryEn: aiResult.summaryEn,
      summaryRoman: aiResult.summaryRoman,
      highlights: aiResult.highlights,
      doctorQuestions: aiResult.doctorQuestions,
    });

    await insight.save();

    res.json({ ok: true, insight });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;
