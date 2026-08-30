import express from "express";

import AuditLog from "../models/AuditLog.js";

import {
  auth,
  allowRoles
} from "../middleware/auth.js";

const router = express.Router();

/* =========================================
   AUDIT LOG SECURITY

   Owner       ✅
   Admin       ✅
   Accountant  ❌
   Staff       ❌
   Sales       ❌
   Viewer      ❌
========================================= */

router.use(
  auth,
  allowRoles("admin")
);

/* =========================================
   GET AUDIT LOGS
========================================= */

router.get(
  "/",
  async (req, res) => {
    try {
      const logs =
        await AuditLog.find({
          companyId:
            req.user.companyId
        })
          .sort({
            createdAt: -1
          })
          .limit(200);

      return res.json(logs);
    } catch (error) {
      console.error(
        "Audit log error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to load audit logs"
        });
    }
  }
);

export default router;