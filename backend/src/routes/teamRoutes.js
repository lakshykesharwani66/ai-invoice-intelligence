import express from "express";
import bcrypt from "bcryptjs";

import User from "../models/User.js";

import {
  auth,
  allowRoles
} from "../middleware/auth.js";

import {
  audit
} from "../services/auditService.js";

const router = express.Router();

/*
  Owner is always allowed by allowRoles().
  Admin can also manage team members.
*/
router.use(
  auth,
  allowRoles("admin")
);

const VALID_ROLES = [
  "admin",
  "accountant",
  "staff",
  "viewer"
];

/* =========================================
   GET TEAM MEMBERS
========================================= */

router.get(
  "/",
  async (req, res) => {
    try {
      const users =
        await User.find({
          companyId:
            req.user.companyId
        })
          .select("-passwordHash")
          .sort({
            createdAt: -1
          });

      return res.json(users);

    } catch (error) {
      console.error(
        "Get team error:",
        error
      );

      return res.status(500).json({
        message:
          "Unable to load team members"
      });
    }
  }
);

/* =========================================
   CREATE TEAM MEMBER
========================================= */

router.post(
  "/",
  async (req, res) => {
    try {
      const {
        name,
        email,
        password,
        role
      } = req.body;

      if (
        !name?.trim() ||
        !email?.trim() ||
        !password
      ) {
        return res.status(400).json({
          message:
            "Name, email and password are required"
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          message:
            "Password must be at least 6 characters"
        });
      }

      const normalizedRole =
        String(role || "staff")
          .trim()
          .toLowerCase();

      if (
        !VALID_ROLES.includes(
          normalizedRole
        )
      ) {
        return res.status(400).json({
          message:
            "Invalid team role"
        });
      }

      const normalizedEmail =
        email
          .trim()
          .toLowerCase();

      const existingUser =
        await User.findOne({
          companyId:
            req.user.companyId,

          email:
            normalizedEmail
        });

      if (existingUser) {
        return res.status(409).json({
          message:
            "A team member with this email already exists"
        });
      }

      const passwordHash =
        await bcrypt.hash(
          password,
          12
        );

      const user =
        await User.create({
          companyId:
            req.user.companyId,

          name:
            name.trim(),

          email:
            normalizedEmail,

          passwordHash,

          role:
            normalizedRole,

          active:
            true
        });

      try {
        await audit(
          req,
          "team.create",
          "User",
          user._id,
          {
            role:
              normalizedRole
          }
        );
      } catch (auditError) {
        console.error(
          "Team audit error:",
          auditError
        );
      }

      return res
        .status(201)
        .json({
          _id:
            user._id,

          id:
            user._id,

          name:
            user.name,

          email:
            user.email,

          role:
            user.role,

          active:
            user.active,

          createdAt:
            user.createdAt
        });

    } catch (error) {
      console.error(
        "Create team member error:",
        error
      );

      if (
        error.code === 11000
      ) {
        return res.status(409).json({
          message:
            "A team member with this email already exists"
        });
      }

      return res.status(400).json({
        message:
          error.message ||
          "Unable to create team member"
      });
    }
  }
);

/* =========================================
   UPDATE TEAM MEMBER
========================================= */

router.patch(
  "/:id",
  async (req, res) => {
    try {
      const allowed = {};

      if (
        req.body.name !== undefined
      ) {
        allowed.name =
          String(
            req.body.name
          ).trim();
      }

      if (
        req.body.active !== undefined
      ) {
        allowed.active =
          Boolean(
            req.body.active
          );
      }

      if (
        req.body.role !== undefined
      ) {
        const normalizedRole =
          String(
            req.body.role
          )
            .trim()
            .toLowerCase();

        if (
          !VALID_ROLES.includes(
            normalizedRole
          )
        ) {
          return res.status(400).json({
            message:
              "Invalid team role"
          });
        }

        allowed.role =
          normalizedRole;
      }

      const user =
        await User.findOneAndUpdate(
          {
            _id:
              req.params.id,

            companyId:
              req.user.companyId
          },
          allowed,
          {
            new: true,
            runValidators: true
          }
        ).select(
          "-passwordHash"
        );

      if (!user) {
        return res.status(404).json({
          message:
            "Team member not found"
        });
      }

      try {
        await audit(
          req,
          "team.update",
          "User",
          user._id,
          allowed
        );
      } catch (auditError) {
        console.error(
          "Team audit error:",
          auditError
        );
      }

      return res.json(user);

    } catch (error) {
      console.error(
        "Update team error:",
        error
      );

      return res.status(400).json({
        message:
          error.message ||
          "Unable to update team member"
      });
    }
  }
);

/* =========================================
   RESET TEAM MEMBER PASSWORD
========================================= */

router.patch(
  "/:id/reset-password",
  async (req, res) => {
    try {
      const {
        password
      } = req.body;

      if (!password) {
        return res.status(400).json({
          message:
            "New password is required"
        });
      }

      if (
        password.length < 6
      ) {
        return res.status(400).json({
          message:
            "Password must be at least 6 characters"
        });
      }

      const passwordHash =
        await bcrypt.hash(
          password,
          12
        );

      const user =
        await User.findOneAndUpdate(
          {
            _id:
              req.params.id,

            companyId:
              req.user.companyId
          },
          {
            passwordHash
          },
          {
            new: true
          }
        ).select(
          "-passwordHash"
        );

      if (!user) {
        return res.status(404).json({
          message:
            "Team member not found"
        });
      }

      try {
        await audit(
          req,
          "team.password.reset",
          "User",
          user._id
        );
      } catch (auditError) {
        console.error(
          "Password reset audit error:",
          auditError
        );
      }

      return res.json({
        success: true,

        message:
          "Password updated successfully",

        user
      });

    } catch (error) {
      console.error(
        "Reset password error:",
        error
      );

      return res.status(500).json({
        message:
          error.message ||
          "Unable to reset password"
      });
    }
  }
);

/* =========================================
   DELETE TEAM MEMBER
========================================= */

router.delete(
  "/:id",
  async (req, res) => {
    try {
      const user =
        await User.findOneAndDelete({
          _id:
            req.params.id,

          companyId:
            req.user.companyId
        });

      if (!user) {
        return res.status(404).json({
          message:
            "Team member not found"
        });
      }

      try {
        await audit(
          req,
          "team.delete",
          "User",
          user._id,
          {
            email:
              user.email,

            role:
              user.role
          }
        );
      } catch (auditError) {
        console.error(
          "Delete team audit error:",
          auditError
        );
      }

      return res.json({
        success: true
      });

    } catch (error) {
      console.error(
        "Delete team member error:",
        error
      );

      return res.status(500).json({
        message:
          error.message ||
          "Unable to delete team member"
      });
    }
  }
);

export default router;