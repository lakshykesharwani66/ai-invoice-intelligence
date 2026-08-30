import express from "express";
import { google } from "googleapis";

const router =
  express.Router();

/* =========================================
   OAUTH CLIENT
========================================= */

function getOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_DRIVE_CLIENT_ID,
    process.env.GOOGLE_DRIVE_CLIENT_SECRET,
    process.env.GOOGLE_DRIVE_REDIRECT_URI
  );
}

/* =========================================
   START GOOGLE AUTH
========================================= */

router.get(
  "/connect",
  (req, res) => {
    const oauth2Client =
      getOAuthClient();

    const authUrl =
      oauth2Client.generateAuthUrl({
        access_type:
          "offline",

        prompt:
          "consent",

        scope: [
          "https://www.googleapis.com/auth/drive.file"
        ]
      });

    return res.redirect(
      authUrl
    );
  }
);

/* =========================================
   GOOGLE CALLBACK
========================================= */

router.get(
  "/callback",
  async (req, res) => {
    try {
      const code =
        req.query.code;

      if (!code) {
        return res
          .status(400)
          .send(
            "Google authorization code is missing."
          );
      }

      const oauth2Client =
        getOAuthClient();

      const {
        tokens
      } =
        await oauth2Client.getToken(
          code
        );

      console.log(
        "GOOGLE REFRESH TOKEN:"
      );

      console.log(
        tokens.refresh_token
      );

      return res.send(`
        <html>
          <body
            style="
              background:#111;
              color:#fff;
              font-family:Arial;
              padding:40px;
            "
          >
            <h2>
              Google Drive connected successfully
            </h2>

            <p>
              Go back to your backend terminal.
            </p>

            <p>
              Copy the refresh token printed there
              into your backend .env file.
            </p>
          </body>
        </html>
      `);

    } catch (error) {
      console.error(
        "Google Drive callback error:",
        error
      );

      return res
        .status(500)
        .send(
          error.message ||
          "Google Drive authorization failed."
        );
    }
  }
);

export default router;