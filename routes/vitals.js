import express from "express";
import auth from "../middleware/auth.js";
import Vitals from "../models/Vitals.js";
import File from "../models/File.js";

const router = express.Router();

router.post("/", auth, async (req, res) => {
  const v = await Vitals.create({ ...req.body, userId: req.user.id });
  res.json(v);
});

router.get("/timeline", auth, async (req, res) => {
  const vitals = await Vitals.find({ userId: req.user.id });
  const files = await File.find({ userId: req.user.id });

  const merged = [
    ...vitals.map(v => ({ type: "vital", date: v.date, data: v })),
    ...files.map(f => ({ type: "report", date: f.date, data: f })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  res.json(merged);
});

export default router;
