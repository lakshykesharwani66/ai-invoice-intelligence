import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true, index: true },
  title: { type: String, required: true },
  vendor: String,
  category: {
    type: String,
    enum: ["rent","salary","cloud","software","travel","utilities","hardware","marketing","office","tax","other"],
    default: "other"
  },
  amount: { type: Number, required: true, min: 0 },
  expenseDate: { type: Date, required: true, default: Date.now },
  paymentMethod: String,
  recurring: { type: Boolean, default: false },
  notes: String
}, { timestamps: true });

export default mongoose.model("Expense", expenseSchema);
