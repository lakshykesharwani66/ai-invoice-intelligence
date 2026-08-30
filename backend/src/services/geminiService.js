import {
  GoogleGenAI
} from "@google/genai";

/* =========================================
   GEMINI CLIENT
========================================= */

const ai =
  new GoogleGenAI({
    apiKey:
      process.env.GEMINI_API_KEY
  });

/* =========================================
   DEFAULT MODEL
========================================= */

const GEMINI_MODEL =
  "gemini-3.6-flash";

/* =========================================
   CHECK API KEY
========================================= */

function ensureApiKey() {
  if (
    !process.env.GEMINI_API_KEY
  ) {
    throw new Error(
      "GEMINI_API_KEY is missing"
    );
  }
}

/* =========================================
   TEXT-ONLY GEMINI REQUEST

   Used by:
   - AI Copilot
   - AI Intelligence
   - Existing text AI features
========================================= */

export async function askGemini(
  prompt
) {
  ensureApiKey();

  if (
    !String(
      prompt || ""
    ).trim()
  ) {
    throw new Error(
      "Gemini prompt is required"
    );
  }

  const response =
    await ai.models.generateContent({
      model:
        GEMINI_MODEL,

      contents:
        String(prompt)
    });

  return (
    response.text ||
    ""
  );
}

/* =========================================
   IMAGE + TEXT GEMINI REQUEST

   Used by:
   - Bill Scanner
   - Handwritten bills
   - Printed invoices
   - Receipts

   imageBase64:
   Base64 data ONLY.
   Do not include:
   data:image/jpeg;base64,

   mimeType examples:
   image/jpeg
   image/png
   image/webp
========================================= */

export async function askGeminiWithImage({
  prompt,
  imageBase64,
  mimeType = "image/jpeg"
}) {
  ensureApiKey();

  if (
    !String(
      prompt || ""
    ).trim()
  ) {
    throw new Error(
      "Gemini image prompt is required"
    );
  }

  if (
    !String(
      imageBase64 || ""
    ).trim()
  ) {
    throw new Error(
      "Bill image is required"
    );
  }

  const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (
    !allowedMimeTypes.includes(
      mimeType
    )
  ) {
    throw new Error(
      "Unsupported bill image format"
    );
  }

  const response =
    await ai.models.generateContent({
      model:
        GEMINI_MODEL,

      contents: [
        {
          role:
            "user",

          parts: [
            {
              text:
                String(
                  prompt
                )
            },

            {
              inlineData: {
                mimeType,

                data:
                  imageBase64
              }
            }
          ]
        }
      ]
    });

  return (
    response.text ||
    ""
  );
}