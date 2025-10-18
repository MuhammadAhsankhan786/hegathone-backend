import express from "express";
import cloudinary from "../services/cloudinary.js"; // 👈 note the two dots (because /services is one level up)
const router = express.Router();

router.post("/test-upload", async (req, res) => {
  try {
    // Quick test: upload small image from internet
    const remoteUrl = "https://via.placeholder.com/150";
    const result = await cloudinary.uploader.upload(remoteUrl, { folder: "healthmate_test" });
    res.json({ ok: true, result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;
