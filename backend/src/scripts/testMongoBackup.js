import "dotenv/config";

import {
  backupMongoToGoogleDrive
} from "../services/mongoBackupService.js";

async function run() {
  try {
    console.log(
      "Starting real MongoDB backup test..."
    );

    const result =
      await backupMongoToGoogleDrive();

    console.log(
      "Backup completed successfully:"
    );

    console.log(
      result
    );

  } catch (error) {

    console.error(
      "Backup test failed:"
    );

    console.error(
      error.message ||
      error
    );

    process.exitCode =
      1;
  }
}

run();