import fs from "fs";
import path from "path";

import {
  google
} from "googleapis";

/* =========================================
   GOOGLE DRIVE AUTH CLIENT
========================================= */

function getOAuthClient() {
  const clientId =
    process.env
      .GOOGLE_DRIVE_CLIENT_ID;

  const clientSecret =
    process.env
      .GOOGLE_DRIVE_CLIENT_SECRET;

  const redirectUri =
    process.env
      .GOOGLE_DRIVE_REDIRECT_URI;

  const refreshToken =
    process.env
      .GOOGLE_DRIVE_REFRESH_TOKEN;

  if (
    !clientId ||
    !clientSecret ||
    !redirectUri ||
    !refreshToken
  ) {
    throw new Error(
      "Google Drive credentials are incomplete in backend .env"
    );
  }

  const oauth2Client =
    new google.auth.OAuth2(
      clientId,
      clientSecret,
      redirectUri
    );

  oauth2Client.setCredentials({
    refresh_token:
      refreshToken
  });

  return oauth2Client;
}

/* =========================================
   GOOGLE DRIVE CLIENT
========================================= */

function getDriveClient() {
  const auth =
    getOAuthClient();

  return google.drive({
    version:
      "v3",

    auth
  });
}

/* =========================================
   CHECK FOLDER ID
========================================= */

function getBackupFolderId() {
  const folderId =
    process.env
      .GOOGLE_DRIVE_BACKUP_FOLDER_ID;

  if (!folderId) {
    throw new Error(
      "GOOGLE_DRIVE_BACKUP_FOLDER_ID is missing in backend .env"
    );
  }

  return folderId;
}

/* =========================================
   UPLOAD FILE
========================================= */

export async function uploadFileToGoogleDrive({
  filePath,
  fileName,
  mimeType =
    "application/octet-stream"
}) {
  if (!filePath) {
    throw new Error(
      "Backup file path is required"
    );
  }

  if (
    !fs.existsSync(
      filePath
    )
  ) {
    throw new Error(
      `Backup file not found: ${filePath}`
    );
  }

  const drive =
    getDriveClient();

  const folderId =
    getBackupFolderId();

  const finalFileName =
    fileName ||
    path.basename(
      filePath
    );

  const response =
    await drive.files.create({
      requestBody: {
        name:
          finalFileName,

        parents: [
          folderId
        ]
      },

      media: {
        mimeType,

        body:
          fs.createReadStream(
            filePath
          )
      },

      fields:
        "id,name,webViewLink,createdTime"
    });

  return response.data;
}

/* =========================================
   DELETE DRIVE FILE
========================================= */

export async function deleteGoogleDriveFile(
  fileId
) {
  if (!fileId) {
    throw new Error(
      "Google Drive file ID is required"
    );
  }

  const drive =
    getDriveClient();

  await drive.files.delete({
    fileId
  });

  return {
    success:
      true
  };
}

/* =========================================
   LIST BACKUP FILES
========================================= */

export async function listGoogleDriveBackups() {
  const drive =
    getDriveClient();

  const folderId =
    getBackupFolderId();

  const response =
    await drive.files.list({
      q:
        `'${folderId}' in parents and trashed = false`,

      fields:
        "files(id,name,createdTime,modifiedTime,size,webViewLink)",

      orderBy:
        "createdTime desc"
    });

  return (
    response.data.files ||
    []
  );
}

/* =========================================
   TEST GOOGLE DRIVE CONNECTION
========================================= */

export async function testGoogleDriveConnection() {
  const drive =
    getDriveClient();

  const folderId =
    getBackupFolderId();

  const folder =
    await drive.files.get({
      fileId:
        folderId,

      fields:
        "id,name,mimeType"
    });

  return {
    success:
      true,

    folder:
      folder.data
  };
}