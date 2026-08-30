import "dotenv/config";

import express from "express";
import cors from "cors";

import {
  connectDB
} from "./config/db.js";

import authRoutes
  from "./routes/authRoutes.js";

import customerRoutes
  from "./routes/customerRoutes.js";

import invoiceRoutes
  from "./routes/invoiceRoutes.js";

import expenseRoutes
  from "./routes/expenseRoutes.js";

import aiRoutes
  from "./routes/aiRoutes.js";

import aiAdvancedRoutes
  from "./routes/aiAdvancedRoutes.js";

import dashboardRoutes
  from "./routes/dashboardRoutes.js";

import teamRoutes
  from "./routes/teamRoutes.js";

import auditRoutes
  from "./routes/auditRoutes.js";

import notificationRoutes
  from "./routes/notificationRoutes.js";

import recurringRoutes
  from "./routes/recurringRoutes.js";

import exportRoutes
  from "./routes/exportRoutes.js";

import publicRoutes
  from "./routes/publicRoutes.js";

import demoRoutes
  from "./routes/demoRoutes.js";

import jobRoutes
  from "./routes/jobRoutes.js";

import billScannerRoutes
  from "./routes/billScannerRoutes.js";

import googleDriveRoutes
  from "./routes/googleDriveRoutes.js";

import {
  startReminderScheduler
} from "./services/reminderScheduler.js";

import {
  startBackupScheduler
} from "./services/backupScheduler.js";

const app =
  express();

/* =========================================
   CORS
========================================= */

app.use(
  cors({
    origin:
      process.env.FRONTEND_URL ||
      "http://localhost:5173",

    credentials:
      true
  })
);

/* =========================================
   JSON BODY

   Increased because bill images are sent
   as base64 JSON from the frontend.
========================================= */

app.use(
  express.json({
    limit:
      "15mb"
  })
);

/* =========================================
   HEALTH
========================================= */

app.get(
  "/api/health",
  (
    req,
    res
  ) => {
    res.json({
      ok:
        true
    });
  }
);

/* =========================================
   AUTHENTICATION
========================================= */

app.use(
  "/api/auth",
  authRoutes
);

/* =========================================
   CUSTOMERS
========================================= */

app.use(
  "/api/customers",
  customerRoutes
);

/* =========================================
   INVOICES
========================================= */

app.use(
  "/api/invoices",
  invoiceRoutes
);

/* =========================================
   BILL SCANNER
========================================= */

app.use(
  "/api/bill-scanner",
  billScannerRoutes
);

/* =========================================
   EXPENSES
========================================= */

app.use(
  "/api/expenses",
  expenseRoutes
);

/* =========================================
   DASHBOARD
========================================= */

app.use(
  "/api/dashboard",
  dashboardRoutes
);

/* =========================================
   BASIC AI COPILOT
========================================= */

app.use(
  "/api/ai",
  aiRoutes
);

/* =========================================
   ADVANCED AI FEATURES
========================================= */

app.use(
  "/api/ai12",
  aiAdvancedRoutes
);

/* =========================================
   TEAM
========================================= */

app.use(
  "/api/team",
  teamRoutes
);

/* =========================================
   AUDIT LOGS
========================================= */

app.use(
  "/api/audit",
  auditRoutes
);

/* =========================================
   NOTIFICATIONS
========================================= */

app.use(
  "/api/notifications",
  notificationRoutes
);

/* =========================================
   RECURRING INVOICES
========================================= */

app.use(
  "/api/recurring",
  recurringRoutes
);

/* =========================================
   EXPORT
========================================= */

app.use(
  "/api/export",
  exportRoutes
);

/* =========================================
   PUBLIC INVOICE
========================================= */

app.use(
  "/api/public",
  publicRoutes
);

/* =========================================
   DEMO DATA
========================================= */

app.use(
  "/api/demo",
  demoRoutes
);

/* =========================================
   SCHEDULED JOB ROUTES
========================================= */

app.use(
  "/api/jobs",
  jobRoutes
);

/* =========================================
   GOOGLE DRIVE OAUTH
========================================= */

app.use(
  "/api/google-drive",
  googleDriveRoutes
);

/* =========================================
   SERVER
========================================= */

const port =
  process.env.PORT ||
  5000;

connectDB()
  .then(() => {

    /* =====================================
       EXISTING REMINDER SCHEDULER
    ===================================== */

    startReminderScheduler();

    /* =====================================
       DAILY MONGODB -> GOOGLE DRIVE BACKUP

       Reads:
       BACKUP_CRON
       BACKUP_TIMEZONE

       Example:
       BACKUP_CRON=0 2 * * *
       BACKUP_TIMEZONE=Asia/Kolkata
    ===================================== */

    startBackupScheduler();

    /* =====================================
       START EXPRESS SERVER
    ===================================== */

    app.listen(
      port,
      () => {

        console.log(
          `Server running on port ${port}`
        );

        console.log(
          "Bill Scanner API ready at /api/bill-scanner/extract"
        );

        console.log(
          "Google Drive OAuth ready at /api/google-drive/connect"
        );

        console.log(
          "Automatic MongoDB Google Drive backup scheduler is active"
        );

      }
    );

  })
  .catch(
    error => {

      console.error(
        "Database connection failed:",
        error
      );

      process.exit(
        1
      );

    }
  );