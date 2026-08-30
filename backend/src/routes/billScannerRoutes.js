import express from "express";

import {
  auth,
  allowRoles
} from "../middleware/auth.js";

import {
  askGeminiWithImage
} from "../services/geminiService.js";

const router =
  express.Router();

/* =========================================
   AUTH
========================================= */

router.use(
  auth
);

/* =========================================
   OUTPUT LANGUAGES
========================================= */

const OUTPUT_LANGUAGES = {
  same: {
    label:
      "Same as Document",

    instruction:
      `
Keep readable text in the same language
and script used in the uploaded document.

Do not translate normal descriptive text.

Examples:

Hindi bill:
"सेवा शुल्क"
must remain:
"सेवा शुल्क"

English bill:
"Consulting Service"
must remain:
"Consulting Service"
`
  },

  en: {
    label:
      "English",

    instruction:
      `
Translate all normal human-readable
invoice text into English.

Examples:

"सेवा शुल्क"
becomes:
"Service Charge"

"कंप्यूटर मरम्मत"
becomes:
"Computer Repair"

IMPORTANT:
Do NOT translate or modify identifiers
such as GSTIN, invoice number, HSN/SAC,
phone number, email, dates or numeric values.
`
  },

  hi: {
    label:
      "Hindi",

    instruction:
      `
Translate all normal human-readable
invoice text into Hindi using
Devanagari script.

Examples:

"Service Charge"
becomes:
"सेवा शुल्क"

"Computer Repair"
becomes:
"कंप्यूटर मरम्मत"

IMPORTANT:
Do NOT translate or modify identifiers
such as GSTIN, invoice number, HSN/SAC,
phone number, email, dates or numeric values.
`
  }
};

/* =========================================
   HELPERS
========================================= */

function stripDataUrl(
  value
) {
  const text =
    String(
      value || ""
    );

  const match =
    text.match(
      /^data:(.+?);base64,(.+)$/
    );

  if (!match) {
    return {
      mimeType:
        null,

      base64:
        text
    };
  }

  return {
    mimeType:
      match[1],

    base64:
      match[2]
  };
}

/* =========================================
   EXTRACT JSON FROM GEMINI
========================================= */

function extractJson(
  value
) {
  const text =
    String(
      value || ""
    ).trim();

  if (!text) {
    throw new Error(
      "AI returned an empty response"
    );
  }

  /*
    Gemini sometimes wraps JSON
    inside markdown code fences.

    Remove those first.
  */

  const cleaned =
    text
      .replace(
        /^```json\s*/i,
        ""
      )
      .replace(
        /^```\s*/i,
        ""
      )
      .replace(
        /```$/i,
        ""
      )
      .trim();

  /*
    Try direct JSON first.
  */

  try {
    return JSON.parse(
      cleaned
    );

  } catch {
    /*
      If Gemini returned explanatory
      text around the JSON, extract
      the first object.
    */

    const firstBrace =
      cleaned.indexOf(
        "{"
      );

    const lastBrace =
      cleaned.lastIndexOf(
        "}"
      );

    if (
      firstBrace === -1 ||
      lastBrace === -1 ||
      lastBrace <=
        firstBrace
    ) {
      throw new Error(
        "AI response was not valid JSON"
      );
    }

    const jsonText =
      cleaned.slice(
        firstBrace,
        lastBrace + 1
      );

    return JSON.parse(
      jsonText
    );
  }
}

/* =========================================
   SAFE NUMBER
========================================= */

function safeNumber(
  value,
  fallback = 0
) {
  const parsed =
    Number(
      value
    );

  return Number.isFinite(
    parsed
  )
    ? parsed
    : fallback;
}

/* =========================================
   SAFE STRING
========================================= */

function safeString(
  value
) {
  return String(
    value || ""
  ).trim();
}

/* =========================================
   NORMALIZE TAX MODE
========================================= */

function normalizeTaxMode(
  value
) {
  const mode =
    String(
      value || ""
    )
      .trim()
      .toLowerCase();

  if (
    [
      "cgst_sgst",
      "igst",
      "none"
    ].includes(
      mode
    )
  ) {
    return mode;
  }

  return "cgst_sgst";
}

/* =========================================
   NORMALIZE ITEM
========================================= */

function normalizeItem(
  item
) {
  return {
    description:
      safeString(
        item?.description
      ),

    category:
      safeString(
        item?.category
      ),

    hsnSac:
      safeString(
        item?.hsnSac
      ),

    quantity:
      safeNumber(
        item?.quantity,
        1
      ),

    unitPrice:
      safeNumber(
        item?.unitPrice,
        0
      ),

    /*
      Combined GST percentage.

      Example:
      CGST 9 + SGST 9
      => taxPercent = 18
    */

    taxPercent:
      safeNumber(
        item?.taxPercent,
        0
      ),

    /*
      These are optional extraction fields.

      Invoice route/model can also calculate
      them if Gemini does not return them.
    */

    taxableValue:
      safeNumber(
        item?.taxableValue,
        0
      ),

    cgstPercent:
      safeNumber(
        item?.cgstPercent,
        0
      ),

    cgstAmount:
      safeNumber(
        item?.cgstAmount,
        0
      ),

    sgstPercent:
      safeNumber(
        item?.sgstPercent,
        0
      ),

    sgstAmount:
      safeNumber(
        item?.sgstAmount,
        0
      ),

    igstPercent:
      safeNumber(
        item?.igstPercent,
        0
      ),

    igstAmount:
      safeNumber(
        item?.igstAmount,
        0
      )
  };
}

/* =========================================
   NORMALIZE EXTRACTION RESULT
========================================= */

function normalizeResult(
  data
) {
  const items =
    Array.isArray(
      data?.items
    )
      ? data.items.map(
          normalizeItem
        )
      : [];

  return {
    /* =====================================
       SUPPLIER / SELLER
    ===================================== */

    supplierName:
      safeString(
        data?.supplierName
      ),

    supplierAddress:
      safeString(
        data?.supplierAddress
      ),

    supplierGstin:
      safeString(
        data?.supplierGstin
      ).toUpperCase(),

    supplierState:
      safeString(
        data?.supplierState
      ),

    supplierStateCode:
      safeString(
        data?.supplierStateCode
      ),

    /* =====================================
       CUSTOMER / BUYER
    ===================================== */

    customerName:
      safeString(
        data?.customerName
      ),

    customerAddress:
      safeString(
        data?.customerAddress
      ),

    customerGstin:
      safeString(
        data?.customerGstin
      ).toUpperCase(),

    customerState:
      safeString(
        data?.customerState
      ),

    customerStateCode:
      safeString(
        data?.customerStateCode
      ),

    customerEmail:
      safeString(
        data?.customerEmail
      ),

    customerPhone:
      safeString(
        data?.customerPhone
      ),

    /* =====================================
       INVOICE
    ===================================== */

    invoiceNumber:
      safeString(
        data?.invoiceNumber
      ),

    issueDate:
      safeString(
        data?.issueDate
      ),

    dueDate:
      safeString(
        data?.dueDate
      ),

    placeOfSupply:
      safeString(
        data?.placeOfSupply
      ),

    reverseCharge:
      Boolean(
        data?.reverseCharge
      ),

    taxMode:
      normalizeTaxMode(
        data?.taxMode
      ),

    /* =====================================
       ITEMS
    ===================================== */

    items,

    /* =====================================
       DETECTED TOTALS
    ===================================== */

    extractedSubtotal:
      safeNumber(
        data?.subtotal,
        0
      ),

    extractedTax:
      safeNumber(
        data?.tax,
        0
      ),

    extractedGrandTotal:
      safeNumber(
        data?.grandTotal,
        0
      ),

    extractedCgst:
      safeNumber(
        data?.cgstTotal,
        0
      ),

    extractedSgst:
      safeNumber(
        data?.sgstTotal,
        0
      ),

    extractedIgst:
      safeNumber(
        data?.igstTotal,
        0
      ),

    /* =====================================
       NOTES / RAW TEXT
    ===================================== */

    notes:
      safeString(
        data?.notes
      ),

    rawText:
      safeString(
        data?.rawText
      ),

    /* =====================================
       DOCUMENT TYPE
    ===================================== */

    detectedDocumentType:
      safeString(
        data?.detectedDocumentType
      ) ||
      "invoice"
  };
}

/* =========================================
   SCAN BILL

   Owner       ✅
   Admin       ✅
   Accountant  ✅
   Staff       ✅
   Viewer      ❌
========================================= */

router.post(
  "/extract",

  allowRoles(
    "admin",
    "accountant",
    "staff"
  ),

  async (
    req,
    res
  ) => {
    try {
      const {
        image,
        mimeType,

        outputLanguage =
          "same"
      } =
        req.body || {};

      /* =====================================
         IMAGE REQUIRED
      ===================================== */

      if (!image) {
        return res
          .status(400)
          .json({
            message:
              "Bill image is required"
          });
      }

      /* =====================================
         LANGUAGE
      ===================================== */

      const requestedLanguage =
        String(
          outputLanguage ||
          "same"
        )
          .trim()
          .toLowerCase();

      const languageConfig =
        OUTPUT_LANGUAGES[
          requestedLanguage
        ];

      if (!languageConfig) {
        return res
          .status(400)
          .json({
            message:
              "Unsupported output language"
          });
      }

      /* =====================================
         IMAGE DATA
      ===================================== */

      const parsedImage =
        stripDataUrl(
          image
        );

      const finalMimeType =
        parsedImage.mimeType ||
        mimeType ||
        "image/jpeg";

      const allowedMimeTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
      ];

      if (
        !allowedMimeTypes.includes(
          finalMimeType
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Only JPEG, PNG and WebP bill images are supported"
          });
      }

      /* =====================================
         SIZE PROTECTION
      ===================================== */

      /*
        Base64 is larger than the
        original image.

        This protects the backend from
        excessively large requests.
      */

      if (
        parsedImage.base64.length >
        12_000_000
      ) {
        return res
          .status(413)
          .json({
            message:
              "Bill image is too large"
          });
      }

      /* =====================================
         GEMINI PROMPT
      ===================================== */

      const prompt = `
You are an expert invoice-document reader.

You are reading an image that may contain:

- handwritten bill
- printed bill
- shop receipt
- normal invoice
- GST tax invoice
- Hindi invoice
- English invoice
- mixed Hindi and English invoice

Your job is to convert the document into
structured digital invoice data.

==================================================
OUTPUT FORMAT
==================================================

Return ONLY valid JSON.

Do NOT:

- use markdown
- wrap JSON in code fences
- explain your answer
- add text before JSON
- add text after JSON

==================================================
OUTPUT LANGUAGE
==================================================

Selected output language:

${languageConfig.label}

${languageConfig.instruction}

==================================================
CRITICAL IDENTIFIER RULES
==================================================

Never translate, rewrite or modify:

- invoice number
- GSTIN
- HSN
- SAC
- HSN/SAC
- phone number
- email
- numeric amounts
- percentages
- quantities
- dates
- state codes

These must remain exactly as visible
whenever they are readable.

==================================================
EXTRACTION RULES
==================================================

1. Never invent data.

2. If a text value cannot be read,
   return "".

3. If a numeric value cannot be read,
   return 0.

4. Read handwritten text carefully.

5. Detect supplier/seller and customer/buyer
   separately.

6. Supplier means the business issuing the bill.

7. Customer means the buyer or bill recipient.

8. Convert clearly identifiable dates to:

   YYYY-MM-DD

9. Preserve invoice number exactly.

10. Extract customer email only if visible.

11. Extract customer phone only if visible.

12. Extract GSTIN exactly as visible.

13. GSTIN may belong to:

   - supplier
   - customer
   - both

14. Extract addresses where possible.

15. Extract state and state code where visible.

16. Extract place of supply where visible.

17. Extract HSN/SAC for every item when visible.

18. quantity must be numeric.

19. unitPrice must represent the per-unit rate.

20. If quantity is not readable but line amount
    is readable:

    quantity = 1

    unitPrice = line amount

21. taxableValue means value before GST.

22. taxPercent is the TOTAL combined tax rate.

Examples:

CGST 9% + SGST 9%

taxPercent = 18

CGST 2.5% + SGST 2.5%

taxPercent = 5

IGST 18%

taxPercent = 18

23. If CGST and SGST are shown,
    set:

    taxMode = "cgst_sgst"

24. If IGST is shown,
    set:

    taxMode = "igst"

25. If no GST applies,
    set:

    taxMode = "none"

26. Extract individual GST percentages
    when visible:

    cgstPercent
    sgstPercent
    igstPercent

27. Extract individual GST amounts
    when visible:

    cgstAmount
    sgstAmount
    igstAmount

28. Do not calculate missing GST values
    unless the document makes them obvious.

The backend will calculate missing tax
breakdowns later.

29. Detect reverse charge.

If visible as:

Reverse Charge: Yes

return:

"reverseCharge": true

Otherwise:

false

30. Detect invoice subtotal.

31. Detect CGST total.

32. Detect SGST total.

33. Detect IGST total.

34. Detect grand total.

35. Ignore:

- logos
- decorative headings
- advertisements
- unrelated footer text
- bank promotional text

36. Keep useful invoice notes.

==================================================
DOCUMENT TYPE
==================================================

Set detectedDocumentType to one of:

"handwritten_bill"
"printed_bill"
"gst_invoice"
"receipt"
"invoice"

If GSTIN / HSN / CGST / SGST / IGST is clearly
present, prefer:

"gst_invoice"

==================================================
JSON STRUCTURE
==================================================

Return exactly this structure:

{
  "detectedDocumentType": "",

  "supplierName": "",
  "supplierAddress": "",
  "supplierGstin": "",
  "supplierState": "",
  "supplierStateCode": "",

  "customerName": "",
  "customerAddress": "",
  "customerGstin": "",
  "customerState": "",
  "customerStateCode": "",
  "customerEmail": "",
  "customerPhone": "",

  "invoiceNumber": "",
  "issueDate": "",
  "dueDate": "",

  "placeOfSupply": "",
  "reverseCharge": false,

  "taxMode": "cgst_sgst",

  "items": [
    {
      "description": "",
      "category": "",
      "hsnSac": "",

      "quantity": 1,
      "unitPrice": 0,

      "taxableValue": 0,

      "taxPercent": 0,

      "cgstPercent": 0,
      "cgstAmount": 0,

      "sgstPercent": 0,
      "sgstAmount": 0,

      "igstPercent": 0,
      "igstAmount": 0
    }
  ],

  "subtotal": 0,

  "cgstTotal": 0,
  "sgstTotal": 0,
  "igstTotal": 0,

  "tax": 0,
  "grandTotal": 0,

  "notes": "",
  "rawText": ""
}

==================================================
CATEGORY RULE
==================================================

Use a short category only when obvious.

Examples:

Service
Software
Hardware
Food
Travel
Office
Utilities
Medical
Consulting
Repair
Product

Otherwise:

"category": ""

==================================================
RAW TEXT
==================================================

rawText should contain a concise transcription
of meaningful readable bill text.

Do not include decorative content.

==================================================
FINAL INSTRUCTION
==================================================

Now inspect the uploaded document carefully
and return ONLY the JSON object.
`;

      /* =====================================
         CALL GEMINI
      ===================================== */

      const raw =
        await askGeminiWithImage({
          prompt,

          imageBase64:
            parsedImage.base64,

          mimeType:
            finalMimeType
        });

      /* =====================================
         PARSE
      ===================================== */

      const parsed =
        extractJson(
          raw
        );

      /* =====================================
         NORMALIZE
      ===================================== */

      const normalized =
        normalizeResult(
          parsed
        );

      /* =====================================
         AUTO-DETECT GST
      ===================================== */

      const hasGstData =
        Boolean(
          normalized.supplierGstin ||
          normalized.customerGstin ||
          normalized.placeOfSupply ||
          normalized.extractedCgst ||
          normalized.extractedSgst ||
          normalized.extractedIgst ||
          normalized.items.some(
            item =>
              item.hsnSac ||
              item.cgstPercent ||
              item.sgstPercent ||
              item.igstPercent
          )
        );

      if (
        hasGstData &&
        normalized
          .detectedDocumentType !==
          "gst_invoice"
      ) {
        normalized
          .detectedDocumentType =
          "gst_invoice";
      }

      /* =====================================
         RESPONSE
      ===================================== */

      return res.json({
        success:
          true,

        outputLanguage:
          requestedLanguage,

        outputLanguageLabel:
          languageConfig.label,

        /*
          Frontend can use this to
          automatically select GST template.
        */

        recommendedTemplate:
          hasGstData
            ? "gst"
            : "classic",

        data:
          normalized
      });

    } catch (error) {
      console.error(
        "Bill scanner extract error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to extract bill"
        });
    }
  }
);

export default router;