import express from "express";

import {
  auth,
  allowRoles
} from "../middleware/auth.js";

import {
  getFinancialSummary
} from "../services/financialService.js";

import {
  askGemini
} from "../services/geminiService.js";

import {
  consumeAiUsage
} from "../services/aiUsageService.js";

import {
  fallbackAnswer
} from "../services/fallbackInsights.js";

const router = express.Router();

/* =========================================
   ALL AI ROUTES REQUIRE LOGIN
========================================= */

router.use(auth);

/* =========================================
   LANGUAGE MAP
========================================= */

const LANGUAGE_MAP = {
  "en-IN": "English",
  "hi-IN": "Hindi",
  "mr-IN": "Marathi",
  "gu-IN": "Gujarati",
  "ta-IN": "Tamil",
  "te-IN": "Telugu",
  "bn-IN": "Bengali",
  "kn-IN": "Kannada",
  "ml-IN": "Malayalam",
  "pa-IN": "Punjabi"
};

/* =========================================
   AI FINANCIAL COPILOT

   Owner       ✅
   Admin       ✅
   Accountant  ✅
   Staff       ❌
   Viewer      ❌
========================================= */

router.post(
  "/ask",

  allowRoles(
    "admin",
    "accountant"
  ),

  async (req, res) => {
    try {
      const {
        question,
        startDate,
        endDate,
        language
      } = req.body;

      if (!question?.trim()) {
        return res
          .status(400)
          .json({
            message:
              "Question is required"
          });
      }

      /* =====================================
         SELECT RESPONSE LANGUAGE
      ===================================== */

      const responseLanguage =
        LANGUAGE_MAP[language] ||
        "English";

      /* =====================================
         GET REAL FINANCIAL DATA
      ===================================== */

      const data =
        await getFinancialSummary(
          req.user.companyId,
          startDate,
          endDate
        );

      /* =====================================
         CHECK DAILY AI USAGE
      ===================================== */

      const usage =
        await consumeAiUsage(
          req.user.companyId
        );

      /* =====================================
         FALLBACK
      ===================================== */

      if (!usage.allowed) {
        return res.json({
          data,

          /*
            Your current fallbackAnswer()
            may still return English.

            Gemini multilingual output
            works when AI usage is available.
          */
          answer:
            fallbackAnswer(
              data,
              question
            ),

          fallback: true,

          usage,

          language:
            responseLanguage
        });
      }

      /* =====================================
         GEMINI PROMPT
      ===================================== */

      const prompt = `
You are an AI financial copilot inside an invoice management platform.

IMPORTANT LANGUAGE INSTRUCTION:

Respond entirely in ${responseLanguage}.

Use natural, clear and easy-to-understand ${responseLanguage}.

Do not switch back to English unless:
- the user explicitly asks for English
- a company name, invoice number, email address, or technical identifier must remain unchanged

If the response language is Hindi, Marathi, Gujarati, Tamil, Telugu, Bengali, Kannada, Malayalam or Punjabi, write using the normal native script for that language.

Use ONLY the financial data supplied below.

Never invent:
- revenue
- expenses
- profit
- loss
- invoice values
- overdue values
- trends

Do not provide professional accounting, tax, legal,
investment, or financial advice.

Clearly separate:

1. What the data shows
2. Possible explanation
3. Practical next steps

Keep the response useful for a small-business user.

Financial data:

${JSON.stringify(
  data,
  null,
  2
)}

User question:

${question}

Required response language:

${responseLanguage}
`;

      /* =====================================
         ASK GEMINI
      ===================================== */

      try {
        const answer =
          await askGemini(
            prompt
          );

        return res.json({
          data,

          answer,

          fallback: false,

          usage,

          language:
            responseLanguage
        });

      } catch (error) {
        console.error(
          "Gemini error:",
          error.message
        );

        return res.json({
          data,

          answer:
            fallbackAnswer(
              data,
              question
            ),

          fallback: true,

          usage,

          language:
            responseLanguage,

          error:
            "AI provider unavailable"
        });
      }

    } catch (error) {
      console.error(
        "AI route error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to process AI request"
        });
    }
  }
);

export default router;