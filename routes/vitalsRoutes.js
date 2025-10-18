import express from "express";
import jwt from "jsonwebtoken";
import Vitals from "../models/Vitals.js";
import File from "../models/File.js";

const router = express.Router();

// 🔐 Auth middleware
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

// 💉 Save vitals
router.post("/", verifyToken, async (req, res) => {
  try {
    const { bpSys, bpDia, sugar, weight, notes, date } = req.body;
    const vitals = new Vitals({ userId: req.userId, bpSys, bpDia, sugar, weight, notes, date });
    await vitals.save();
    res.json({ ok: true, vitals });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// 🕓 Timeline: merge vitals + reports
router.get("/timeline", verifyToken, async (req, res) => {
  try {
    const vitals = await Vitals.find({ userId: req.userId }).lean();
    const reports = await File.find({ userId: req.userId }).lean();

    const combined = [
      ...vitals.map(v => ({ ...v, type: "vital", date: v.date })),
      ...reports.map(r => ({ ...r, type: "report", date: r.createdAt })),
    ];

    combined.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json({ ok: true, timeline: combined });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;
