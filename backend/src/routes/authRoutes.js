import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import Company from "../models/Company.js";
import User from "../models/User.js";

const router = express.Router();

/* =========================================
   TOKEN HELPER
========================================= */

function token(payload) {
  return jwt.sign(
    payload,
    process.env.JWT_SECRET,
    {
      expiresIn: "7d"
    }
  );
}

/* =========================================
   VALID LOGIN ROLES
========================================= */

const allowedRoles = [
  "owner",
  "admin",
  "accountant",
  "staff",
  "viewer"
];

const roleLabels = {
  owner: "Owner",
  admin: "Administrator",
  accountant: "Accountant",
  staff: "Staff",
  viewer: "Viewer"
};

/* =========================================
   REGISTER COMPANY OWNER
========================================= */

router.post(
  "/register",
  async (req, res) => {
    try {
      const {
        name,
        email,
        password,
        phone,
        address,
        gstin
      } = req.body;

      if (
        !name ||
        !email ||
        !password
      ) {
        return res
          .status(400)
          .json({
            message:
              "Name, email and password are required"
          });
      }

      const lowerEmail =
        email
          .trim()
          .toLowerCase();

      /* Check company email */

      const existingCompany =
        await Company.findOne({
          email: lowerEmail
        });

      if (existingCompany) {
        return res
          .status(409)
          .json({
            message:
              "Email already registered"
          });
      }

      /* Check team-member email */

      const existingUser =
        await User.findOne({
          email: lowerEmail
        });

      if (existingUser) {
        return res
          .status(409)
          .json({
            message:
              "Email is already being used by a team member"
          });
      }

      const passwordHash =
        await bcrypt.hash(
          password,
          12
        );

      const company =
        await Company.create({
          name:
            name.trim(),

          email:
            lowerEmail,

          phone,
          address,
          gstin,

          passwordHash
        });

      const authToken =
        token({
          companyId:
            String(
              company._id
            ),

          email:
            company.email,

          role:
            "owner"
        });

      return res
        .status(201)
        .json({
          token:
            authToken,

          company: {
            id:
              company._id,

            name:
              company.name,

            email:
              company.email
          },

          user: {
            id:
              String(
                company._id
              ),

            name:
              company.name,

            email:
              company.email,

            role:
              "owner",

            companyId:
              String(
                company._id
              )
          },

          role:
            "owner"
        });

    } catch (error) {
      console.error(
        "REGISTER ERROR:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Registration failed"
        });
    }
  }
);

/* =========================================
   LOGIN
========================================= */

router.post(
  "/login",
  async (req, res) => {
    try {
      const {
        email,
        password,
        loginAs
      } = req.body;

      /* BASIC VALIDATION */

      if (
        !email ||
        !password
      ) {
        return res
          .status(400)
          .json({
            message:
              "Email and password are required"
          });
      }

      if (!loginAs) {
        return res
          .status(400)
          .json({
            message:
              "Please select a login role"
          });
      }

      if (
        !allowedRoles.includes(
          loginAs
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Invalid login role"
          });
      }

      const lower =
        email
          .trim()
          .toLowerCase();

      /* =================================
         OWNER LOGIN
      ================================= */

      if (
        loginAs === "owner"
      ) {
        const company =
          await Company.findOne({
            email:
              lower
          });

        if (!company) {
          const staffAccount =
            await User.findOne({
              email:
                lower,

              active:
                true
            });

          if (staffAccount) {
            return res
              .status(403)
              .json({
                message:
                  `This account is registered as ${
                    roleLabels[
                      staffAccount.role
                    ] ||
                    staffAccount.role
                  }. Please select the correct login role.`
              });
          }

          return res
            .status(401)
            .json({
              message:
                "Invalid credentials"
            });
        }

        const passwordMatches =
          await bcrypt.compare(
            password,
            company.passwordHash
          );

        if (
          !passwordMatches
        ) {
          return res
            .status(401)
            .json({
              message:
                "Invalid credentials"
            });
        }

        const authToken =
          token({
            companyId:
              String(
                company._id
              ),

            email:
              company.email,

            role:
              "owner"
          });

        return res.json({
          token:
            authToken,

          company: {
            id:
              company._id,

            name:
              company.name,

            email:
              company.email
          },

          user: {
            id:
              String(
                company._id
              ),

            name:
              company.name,

            email:
              company.email,

            role:
              "owner",

            companyId:
              String(
                company._id
              )
          },

          role:
            "owner"
        });
      }

      /* =================================
         TEAM MEMBER LOGIN
      ================================= */

      const user =
        await User.findOne({
          email:
            lower,

          active:
            true
        }).populate(
          "companyId"
        );

      /* If no user, maybe owner selected wrong role */

      if (!user) {
        const company =
          await Company.findOne({
            email:
              lower
          });

        if (company) {
          return res
            .status(403)
            .json({
              message:
                "This account is registered as Owner. Please select Owner."
            });
        }

        return res
          .status(401)
          .json({
            message:
              "Invalid credentials"
          });
      }

      /* Password check */

      const passwordMatches =
        await bcrypt.compare(
          password,
          user.passwordHash
        );

      if (
        !passwordMatches
      ) {
        return res
          .status(401)
          .json({
            message:
              "Invalid credentials"
          });
      }

      /* Role check */

      if (
        user.role !== loginAs
      ) {
        return res
          .status(403)
          .json({
            message:
              `This account is registered as ${
                roleLabels[
                  user.role
                ] ||
                user.role
              }. Please select the correct login role.`
          });
      }

      /* Company check */

      if (
        !user.companyId
      ) {
        return res
          .status(400)
          .json({
            message:
              "Company information is missing for this account"
          });
      }

      const companyId =
        String(
          user.companyId._id
        );

      const authToken =
        token({
          companyId,

          userId:
            String(
              user._id
            ),

          email:
            user.email,

          role:
            user.role
        });

      return res.json({
        token:
          authToken,

        company: {
          id:
            user.companyId._id,

          name:
            user.companyId.name,

          email:
            user.companyId.email
        },

        user: {
          id:
            String(
              user._id
            ),

          name:
            user.name ||
            user.email,

          email:
            user.email,

          role:
            user.role,

          companyId
        },

        role:
          user.role
      });

    } catch (error) {
      console.error(
        "LOGIN ERROR:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Login failed"
        });
    }
  }
);

export default router;