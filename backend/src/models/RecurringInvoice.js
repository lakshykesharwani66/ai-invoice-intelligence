import mongoose from "mongoose";
const itemSchema = new mongoose.Schema({ description:String, category:String, quantity:Number, unitPrice:Number, taxPercent:Number }, {_id:false});
const schema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref:"Company", required:true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref:"Customer", required:true },
  name: { type:String, required:true },
  items: [itemSchema],
  frequency: { type:String, enum:["monthly","quarterly","yearly"], default:"monthly" },
  nextRunAt: { type:Date, required:true },
  dueDaysAfterIssue: { type:Number, default:7 },
  active: { type:Boolean, default:true },
  template: { type:String, enum:["classic","minimal","modern"], default:"classic" },
  notes: String
}, {timestamps:true});
export default mongoose.model("RecurringInvoice", schema);
