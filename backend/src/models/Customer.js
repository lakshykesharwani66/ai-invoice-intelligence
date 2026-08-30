import mongoose from "mongoose";
const customerSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  name: { type: String, required: true },
  email: String,
  phone: String,
  address: String,
  gstin: String,
  notes: String
}, { timestamps: true });
export default mongoose.model("Customer", customerSchema);
