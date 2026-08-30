import express from "express";

import Notification from "../models/Notification.js";

import {
  auth,
  allowRoles
} from "../middleware/auth.js";

const router = express.Router();

/* =========================================
   ALL NOTIFICATION ROUTES REQUIRE LOGIN
========================================= */

router.use(auth);

/* =========================================
   NOTIFICATION ACCESS

   Owner       ✅
   Accountant  ✅
   Sales       ✅
   Viewer      ❌
========================================= */

router.use(
  allowRoles(
    "accountant",
    "sales"
  )
);

/* =========================================
   GET NOTIFICATIONS
========================================= */

router.get(
  "/",
  async (req, res) => {
    try {
      const notifications =
        await Notification.find({
          companyId:
            req.user.companyId
        })
          .sort({
            createdAt: -1
          })
          .limit(100);

      return res.json(
        notifications
      );
    } catch (error) {
      console.error(
        "Get notifications error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to load notifications"
        });
    }
  }
);

/* =========================================
   MARK ONE NOTIFICATION AS READ
========================================= */

router.patch(
  "/:id/read",
  async (req, res) => {
    try {
      const notification =
        await Notification.findOneAndUpdate(
          {
            _id:
              req.params.id,

            companyId:
              req.user.companyId
          },
          {
            read: true
          },
          {
            new: true
          }
        );

      if (!notification) {
        return res
          .status(404)
          .json({
            message:
              "Notification not found"
          });
      }

      return res.json(
        notification
      );
    } catch (error) {
      console.error(
        "Mark notification read error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to update notification"
        });
    }
  }
);

/* =========================================
   MARK ALL NOTIFICATIONS AS READ
========================================= */

router.post(
  "/read-all",
  async (req, res) => {
    try {
      const result =
        await Notification.updateMany(
          {
            companyId:
              req.user.companyId,

            read: {
              $ne: true
            }
          },
          {
            $set: {
              read: true
            }
          }
        );

      return res.json({
        success: true,
        modifiedCount:
          result.modifiedCount
      });
    } catch (error) {
      console.error(
        "Mark all notifications read error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to update notifications"
        });
    }
  }
);

export default router;