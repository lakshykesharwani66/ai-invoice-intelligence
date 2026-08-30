import express from "express";

import Expense from "../models/Expense.js";

import {
  auth,
  allowRoles
} from "../middleware/auth.js";

const router = express.Router();

/* =========================================
   ALL EXPENSE ROUTES REQUIRE LOGIN
========================================= */

router.use(auth);

/* =========================================
   GET EXPENSES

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
      const query = {
        companyId: req.user.companyId
      };

      if (req.query.category) {
        query.category = req.query.category;
      }

      if (
        req.query.startDate ||
        req.query.endDate
      ) {
        query.expenseDate = {};

        if (req.query.startDate) {
          query.expenseDate.$gte =
            new Date(req.query.startDate);
        }

        if (req.query.endDate) {
          query.expenseDate.$lte =
            new Date(req.query.endDate);
        }
      }

      const expenses =
        await Expense.find(query)
          .sort({
            expenseDate: -1
          });

      return res.json(expenses);
    } catch (error) {
      return res.status(500).json({
        message: error.message
      });
    }
  }
);

/* =========================================
   CREATE EXPENSE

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
      const expense =
        await Expense.create({
          ...req.body,
          companyId:
            req.user.companyId
        });

      return res
        .status(201)
        .json(expense);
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
   UPDATE EXPENSE

   Owner       ✅
   Accountant  ✅
   Sales       ❌
   Viewer      ❌
========================================= */

router.put(
  "/:id",
  allowRoles("accountant"),
  async (req, res) => {
    try {
      const expense =
        await Expense.findOneAndUpdate(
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

      if (!expense) {
        return res
          .status(404)
          .json({
            message:
              "Expense not found"
          });
      }

      return res.json(expense);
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
   DELETE EXPENSE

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
      const expense =
        await Expense.findOneAndDelete({
          _id:
            req.params.id,

          companyId:
            req.user.companyId
        });

      if (!expense) {
        return res
          .status(404)
          .json({
            message:
              "Expense not found"
          });
      }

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