import express from "express"; import Invoice from "../models/Invoice.js"; import Company from "../models/Company.js";
const router=express.Router();
router.get("/invoice/:token",async(req,res)=>{const invoice=await Invoice.findOne({publicToken:req.params.token}).populate("customerId","name").lean();if(!invoice)return res.status(404).json({message:"Invoice not found"});const company=await Company.findById(invoice.companyId).select("name phone email address gstin").lean();res.json({company,invoice});});
export default router;
