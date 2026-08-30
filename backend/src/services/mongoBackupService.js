import fs from "fs";
import os from "os";
import path from "path";

import {
  execFile
} from "child_process";

import {
  promisify
} from "util";

import {
  uploadFileToGoogleDrive
} from "./googleDriveBackupService.js";

const execFileAsync =
  promisify(
    execFile
  );

/* =========================================
   HELPERS
========================================= */

function getMongoDumpPath() {
  const configuredPath =
    process.env
      .MONGODUMP_PATH;

  if (configuredPath) {
    return configuredPath;
  }

  /*
    Fallback for your current Windows setup.

    For deployment, we will normally use
    MONGODUMP_PATH from environment variables.
  */

  return "C:\\download\\mongodb-database-tools-windows-x86_64-100.18.0\\mongodb-database-tools-windows-x86_64-100.18.0\\bin\\mongodump.exe";
}

function getMongoUri() {
  const mongoUri =
    process.env
      .MONGO_URI;

  if (!mongoUri) {
    throw new Error(
      "MONGO_URI is missing in backend .env"
    );
  }

  return mongoUri;
}

function getDatabaseName() {
  return (
    process.env
      .MONGO_BACKUP_DATABASE ||
    "ai_invoice"
  );
}

function timestamp() {
  const now =
    new Date();

  const year =
    now.getFullYear();

  const month =
    String(
      now.getMonth() + 1
    ).padStart(
      2,
      "0"
    );

  const day =
    String(
      now.getDate()
    ).padStart(
      2,
      "0"
    );

  const hours =
    String(
      now.getHours()
    ).padStart(
      2,
      "0"
    );

  const minutes =
    String(
      now.getMinutes()
    ).padStart(
      2,
      "0"
    );

  const seconds =
    String(
      now.getSeconds()
    ).padStart(
      2,
      "0"
    );

  return (
    `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`
  );
}

/* =========================================
   CREATE MONGODB BACKUP
========================================= */

export async function createMongoBackup() {
  const mongodumpPath =
    getMongoDumpPath();

  const mongoUri =
    getMongoUri();

  const databaseName =
    getDatabaseName();

  if (
    !fs.existsSync(
      mongodumpPath
    )
  ) {
    throw new Error(
      `mongodump was not found at: ${mongodumpPath}`
    );
  }

  const fileName =
    `${databaseName}_${timestamp()}.gz`;

  const filePath =
    path.join(
      os.tmpdir(),
      fileName
    );

  console.log(
    "Creating MongoDB backup..."
  );

  console.log(
    "Database:",
    databaseName
  );

  console.log(
    "Temporary file:",
    filePath
  );

  try {
    const {
      stdout,
      stderr
    } =
      await execFileAsync(
        mongodumpPath,
        [
          `--uri=${mongoUri}`,
          `--db=${databaseName}`,
          `--archive=${filePath}`,
          "--gzip"
        ],
        {
          windowsHide:
            true,

          maxBuffer:
            20 *
            1024 *
            1024
        }
      );

    if (
      stdout
        ?.trim()
    ) {
      console.log(
        stdout.trim()
      );
    }

    if (
      stderr
        ?.trim()
    ) {
      console.log(
        stderr.trim()
      );
    }

    if (
      !fs.existsSync(
        filePath
      )
    ) {
      throw new Error(
        "MongoDB backup file was not created"
      );
    }

    const stats =
      fs.statSync(
        filePath
      );

    if (
      stats.size <=
      0
    ) {
      throw new Error(
        "MongoDB backup file is empty"
      );
    }

    console.log(
      "MongoDB backup created successfully."
    );

    console.log(
      "Backup size:",
      `${(
        stats.size /
        1024 /
        1024
      ).toFixed(
        2
      )} MB`
    );

    return {
      filePath,
      fileName,
      size:
        stats.size
    };

  } catch (error) {

    if (
      fs.existsSync(
        filePath
      )
    ) {
      try {
        fs.unlinkSync(
          filePath
        );
      } catch {
        // ignore cleanup failure
      }
    }

    throw new Error(
      `MongoDB backup failed: ${
        error.message ||
        error
      }`
    );
  }
}

/* =========================================
   BACKUP + UPLOAD TO GOOGLE DRIVE
========================================= */

export async function backupMongoToGoogleDrive() {
  let backup =
    null;

  try {
    backup =
      await createMongoBackup();

    console.log(
      "Uploading backup to Google Drive..."
    );

    const uploaded =
      await uploadFileToGoogleDrive({
        filePath:
          backup.filePath,

        fileName:
          backup.fileName,

        mimeType:
          "application/gzip"
      });

    console.log(
      "========================================="
    );

    console.log(
      "MONGODB BACKUP SUCCESSFUL"
    );

    console.log(
      "Backup file:",
      uploaded.name
    );

    console.log(
      "Google Drive file ID:",
      uploaded.id
    );

    console.log(
      "========================================="
    );

    return {
      success:
        true,

      database:
        getDatabaseName(),

      backupFile:
        backup.fileName,

      driveFileId:
        uploaded.id,

      driveFileName:
        uploaded.name,

      driveWebViewLink:
        uploaded.webViewLink ||
        ""
    };

  } catch (error) {

    console.error(
      "========================================="
    );

    console.error(
      "MONGODB GOOGLE DRIVE BACKUP FAILED"
    );

    console.error(
      error.message ||
      error
    );

    console.error(
      "========================================="
    );

    throw error;

  } finally {

    /*
      Always remove the temporary local
      backup after upload attempt.
    */

    if (
      backup?.filePath &&
      fs.existsSync(
        backup.filePath
      )
    ) {
      try {
        fs.unlinkSync(
          backup.filePath
        );

        console.log(
          "Temporary local backup removed."
        );

      } catch (cleanupError) {

        console.error(
          "Unable to remove temporary backup:",
          cleanupError.message
        );

      }
    }
  }
}