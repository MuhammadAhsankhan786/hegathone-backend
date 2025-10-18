import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import testUploadRoute from "./routes/testUpload.js";
import reportRoutes from "./routes/reportRoutes.js"; // 👈 now .js
import authRoutes from "./routes/authRoutes.js"; // 👈 now .js
import vitalsRoutes from "./routes/vitalsRoutes.js";
import analyzeRouter from "./routes/analyze.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Body parser
app.use(express.json());

// MongoDB connect
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB connection error:", err.message));

// Routes
app.use("/api", testUploadRoute);
app.use("/api/reports", reportRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/vitals", vitalsRoutes);
app.use("/api/analyze", analyzeRouter);

app.get("/", (req, res) => {
  res.send("Server running and ready!");
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on ${PORT}`);
});
