import mongoose from "mongoose";

const aiUsageSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true, index: true },
  day: { type: String, required: true },
  count: { type: Number, default: 0 }
}, { timestamps: true });

aiUsageSchema.index({ companyId: 1, day: 1 }, { unique: true });

export default mongoose.model("AiUsage", aiUsageSchema);
