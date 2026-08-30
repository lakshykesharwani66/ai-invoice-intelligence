import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  name: { type: String, required: true },
  email: { type: String, required: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["admin","accountant","staff","viewer"], default: "staff" },
  active: { type: Boolean, default: true }
}, { timestamps: true });
userSchema.index({ companyId: 1, email: 1 }, { unique: true });
export default mongoose.model("User", userSchema);
