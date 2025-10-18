import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post("/", async (req, res) => {
  const { fileUrl } = req.body;
  console.log("🔍 Analyzing file:", fileUrl);

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      Analyze this medical report from the following URL:
      ${fileUrl}

      Please summarize key findings, potential health issues, and give short recommendations.
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    res.json({
      summary: text.split("\n")[0] || "Analysis complete.",
      insights: text.split("\n").slice(1).filter(line => line.trim() !== ""),
    });
  } catch (error) {
    console.error("❌ Error analyzing file:", error);
    res.status(500).json({
      summary: "Error occurred during analysis.",
      insights: [error.message],
    });
  }
});

export default router;
