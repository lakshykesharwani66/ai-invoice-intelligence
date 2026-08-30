import mongoose from "mongoose";
const schema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  type: { type: String, default: "info" },
  title: { type: String, required: true },
  message: String,
  entityType: String,
  entityId: String,
  read: { type: Boolean, default: false }
}, { timestamps: true });
export default mongoose.model("Notification", schema);
