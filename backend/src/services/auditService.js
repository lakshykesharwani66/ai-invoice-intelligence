import AuditLog from "../models/AuditLog.js";
export async function audit(req, action, entityType, entityId, metadata={}) {
  try {
    await AuditLog.create({
      companyId:req.user.companyId,
      actorType:req.user.userId ? "user" : "owner",
      actorId:req.user.userId || req.user.companyId,
      actorEmail:req.user.email,
      action, entityType, entityId:String(entityId||""), metadata
    });
  } catch(e) { console.error("Audit log failed", e.message); }
}
export async function systemAudit(companyId, action, entityType, entityId, metadata={}) {
  try { await AuditLog.create({companyId,actorType:"system",action,entityType,entityId:String(entityId||""),metadata}); } catch {}
}
