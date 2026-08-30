import cron from "node-cron";

import {
  backupMongoToGoogleDrive
} from "./mongoBackupService.js";

let running =
  false;

/* =========================================
   RUN BACKUP ONCE
========================================= */

async function runBackupJob() {
  if (running) {
    console.log(
      "Backup skipped because another backup is already running."
    );

    return;
  }

  running =
    true;

  try {
    console.log(
      "========================================="
    );

    console.log(
      "AUTOMATIC MONGODB BACKUP STARTED"
    );

    console.log(
      "Time:",
      new Date().toISOString()
    );

    const result =
      await backupMongoToGoogleDrive();

    console.log(
      "Automatic backup completed successfully."
    );

    console.log(
      "Backup file:",
      result.backupFile
    );

    console.log(
      "Google Drive file ID:",
      result.driveFileId
    );

    console.log(
      "========================================="
    );

  } catch (error) {

    console.error(
      "========================================="
    );

    console.error(
      "AUTOMATIC BACKUP FAILED"
    );

    console.error(
      error.message ||
      error
    );

    console.error(
      "========================================="
    );

  } finally {
    running =
      false;
  }
}

/* =========================================
   START SCHEDULER
========================================= */

export function startBackupScheduler() {
  const schedule =
    process.env
      .BACKUP_CRON ||
    "0 2 * * *";

  const timezone =
    process.env
      .BACKUP_TIMEZONE ||
    "Asia/Kolkata";

  if (
    !cron.validate(
      schedule
    )
  ) {
    throw new Error(
      `Invalid BACKUP_CRON: ${schedule}`
    );
  }

  cron.schedule(
    schedule,
    runBackupJob,
    {
      timezone
    }
  );

  console.log(
    `Google Drive backup scheduler started: ${schedule} (${timezone})`
  );
}