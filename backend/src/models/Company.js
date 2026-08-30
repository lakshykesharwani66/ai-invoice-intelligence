import mongoose from "mongoose";

const companySchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: String,
  address: String,
  gstin: String,
  logoUrl: String,
  passwordHash: { type: String, required: true },
  invoicePrefix: { type: String, default: "INV" },
  aiUsage: {
    date: String,
    count: { type: Number, default: 0 }
  },
  settings: {
    defaultTaxPercent: { type: Number, default: 18 },
    defaultTemplate: { type: String, enum: ["classic","minimal","modern"], default: "classic" },
    reminderDays: { type: [Number], default: [-7,-1,0,1,7] },
    theme: { type: String, enum: ["light","dark","system"], default: "system" }
  }
}, { timestamps: true });

export default mongoose.model("Company", companySchema);
