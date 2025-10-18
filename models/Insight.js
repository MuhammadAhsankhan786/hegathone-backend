import mongoose from "mongoose";

const insightSchema = new mongoose.Schema(
  {
    fileId: { type: mongoose.Schema.Types.ObjectId, ref: "File", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    summaryEn: { type: String },
    summaryRoman: { type: String },
    highlights: { type: [String] },
    doctorQuestions: { type: [String] },
  },
  { timestamps: true }
);

const Insight = mongoose.model("Insight", insightSchema);

export default Insight;
