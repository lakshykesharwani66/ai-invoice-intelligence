import express from "express";

import {
  auth,
  allowRoles
} from "../middleware/auth.js";

import {
  getFinancialSummary
} from "../services/financialService.js";

const router = express.Router();

/* =========================================
   ALL DASHBOARD ROUTES REQUIRE LOGIN
========================================= */

router.use(auth);

/* =========================================
   GET DASHBOARD SUMMARY

   Owner       ✅
   Admin       ✅
   Accountant  ✅
   Staff       ✅
   Viewer      ✅
========================================= */

router.get(
  "/",
  allowRoles(
    "admin",
    "accountant",
    "staff",
    "viewer"
  ),
  async (req, res) => {
    try {
      const summary =
        await getFinancialSummary(
          req.user.companyId,
          req.query.startDate,
          req.query.endDate
        );

      return res.json(summary);

    } catch (error) {
      console.error(
        "Dashboard error:",
        error
      );

      return res.status(500).json({
        message:
          error.message ||
          "Unable to load dashboard"
      });
    }
  }
);

export default router;