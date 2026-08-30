import "dotenv/config";

import fs from "fs";
import path from "path";
import os from "os";

import {
  uploadFileToGoogleDrive
} from "../services/googleDriveBackupService.js";

/* =========================================
   TEST GOOGLE DRIVE UPLOAD
========================================= */

async function run() {
  let tempFilePath = "";

  try {
    console.log(
      "Testing Google Drive backup upload..."
    );

    const fileName =
      `invoice-ai-drive-test-${Date.now()}.txt`;

    tempFilePath =
      path.join(
        os.tmpdir(),
        fileName
      );

    const content = `
Invoice AI Google Drive Backup Test

Created:
${new Date().toISOString()}

If you can see this file in your
AI Invoice Database Backups folder,
the Google Drive backup connection
is working correctly.
`;

    fs.writeFileSync(
      tempFilePath,
      content,
      "utf8"
    );

    console.log(
      "Temporary test file created."
    );

    const uploaded =
      await uploadFileToGoogleDrive({
        filePath:
          tempFilePath,

        fileName,

        mimeType:
          "text/plain"
      });

    console.log(
      "========================================="
    );

    console.log(
      "GOOGLE DRIVE TEST SUCCESSFUL"
    );

    console.log(
      "File name:",
      uploaded.name
    );

    console.log(
      "Drive file ID:",
      uploaded.id
    );

    console.log(
      "========================================="
    );

  } catch (error) {

    console.error(
      "========================================="
    );

    console.error(
      "GOOGLE DRIVE TEST FAILED"
    );

    console.error(
      error?.response?.data ||
      error.message ||
      error
    );

    console.error(
      "========================================="
    );

    process.exitCode =
      1;

  } finally {

    if (
      tempFilePath &&
      fs.existsSync(
        tempFilePath
      )
    ) {
      try {
        fs.unlinkSync(
          tempFilePath
        );

        console.log(
          "Temporary local test file removed."
        );

      } catch (error) {

        console.error(
          "Unable to remove temporary test file:",
          error.message
        );

      }
    }
  }
}

run();