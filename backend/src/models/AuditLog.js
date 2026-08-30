import mongoose from "mongoose";
const schema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  actorType: { type: String, enum: ["owner","user","system"], default: "system" },
  actorId: String,
  actorEmail: String,
  action: { type: String, required: true },
  entityType: String,
  entityId: String,
  metadata: mongoose.Schema.Types.Mixed
}, { timestamps: true });
export default mongoose.model("AuditLog", schema);
