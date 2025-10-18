import mongoose from "mongoose";

const vitalsSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, default: Date.now },
    bpSys: Number, // systolic
    bpDia: Number, // diastolic
    sugar: Number,
    weight: Number,
    notes: String,
  },
  { timestamps: true }
);

export default mongoose.model("Vitals", vitalsSchema);
