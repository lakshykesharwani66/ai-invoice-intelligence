import express from "express";

import RecurringInvoice from "../models/RecurringInvoice.js";

import {
  auth,
  allowRoles
} from "../middleware/auth.js";

import {
  audit
} from "../services/auditService.js";

const router = express.Router();

/* =========================================
   ALL RECURRING ROUTES REQUIRE LOGIN
========================================= */

router.use(auth);

/* =========================================
   GET RECURRING INVOICES

   Owner       ✅
   Accountant  ✅
   Sales       ❌
   Viewer      ❌
========================================= */

router.get(
  "/",
  allowRoles("accountant"),
  async (req, res) => {
    try {
      const recurring =
        await RecurringInvoice.find({
          companyId:
            req.user.companyId
        })
          .populate(
            "customerId",
            "name"
          )
          .sort({
            createdAt: -1
          });

      return res.json(
        recurring
      );
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   CREATE RECURRING INVOICE

   Owner       ✅
   Accountant  ✅
   Sales       ❌
   Viewer      ❌
========================================= */

router.post(
  "/",
  allowRoles("accountant"),
  async (req, res) => {
    try {
      const recurring =
        await RecurringInvoice.create({
          ...req.body,

          companyId:
            req.user.companyId
        });

      await audit(
        req,
        "recurring.create",
        "RecurringInvoice",
        recurring._id
      );

      return res
        .status(201)
        .json(
          recurring
        );
    } catch (error) {
      return res
        .status(400)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   UPDATE RECURRING INVOICE

   Owner       ✅
   Accountant  ✅
   Sales       ❌
   Viewer      ❌
========================================= */

router.patch(
  "/:id",
  allowRoles("accountant"),
  async (req, res) => {
    try {
      const recurring =
        await RecurringInvoice.findOneAndUpdate(
          {
            _id:
              req.params.id,

            companyId:
              req.user.companyId
          },
          req.body,
          {
            new: true,
            runValidators: true
          }
        );

      if (!recurring) {
        return res
          .status(404)
          .json({
            message:
              "Recurring invoice not found"
          });
      }

      await audit(
        req,
        "recurring.update",
        "RecurringInvoice",
        recurring._id,
        req.body
      );

      return res.json(
        recurring
      );
    } catch (error) {
      return res
        .status(400)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   DELETE RECURRING INVOICE

   Owner       ✅
   Accountant  ✅
   Sales       ❌
   Viewer      ❌
========================================= */

router.delete(
  "/:id",
  allowRoles("accountant"),
  async (req, res) => {
    try {
      const recurring =
        await RecurringInvoice.findOneAndDelete({
          _id:
            req.params.id,

          companyId:
            req.user.companyId
        });

      if (!recurring) {
        return res
          .status(404)
          .json({
            message:
              "Recurring invoice not found"
          });
      }

      await audit(
        req,
        "recurring.delete",
        "RecurringInvoice",
        req.params.id
      );

      return res.json({
        success: true
      });
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

export default router;