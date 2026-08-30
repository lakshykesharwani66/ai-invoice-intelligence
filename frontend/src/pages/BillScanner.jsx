import React, {
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

import {
  useNavigate
} from "react-router-dom";

import {
  Upload,
  ScanLine,
  FileImage,
  X,
  Sparkles,
  RefreshCw,
  ReceiptText,
  UserRound,
  IndianRupee,
  AlertTriangle,
  CheckCircle2,
  Languages,
  RotateCcw,
  Save,
  Users,
  FileText,
  BadgeIndianRupee,
  Plus,
  Trash2,
  ArrowRight
} from "lucide-react";

import {
  motion,
  AnimatePresence
} from "motion/react";

import toast
  from "react-hot-toast";

import {
  api
} from "../api.js";

/* =========================================
   LANGUAGE OPTIONS
========================================= */

const LANGUAGE_OPTIONS = [
  {
    value:
      "same",

    label:
      "Same as Document"
  },

  {
    value:
      "en",

    label:
      "English"
  },

  {
    value:
      "hi",

    label:
      "Hindi"
  }
];

/* =========================================
   TEMPLATE OPTIONS
========================================= */

const TEMPLATE_OPTIONS = [
  {
    value:
      "classic",

    label:
      "Classic",

    description:
      "Clean traditional invoice layout."
  },

  {
    value:
      "minimal",

    label:
      "Minimal",

    description:
      "Simple invoice with reduced styling."
  },

  {
    value:
      "modern",

    label:
      "Modern",

    description:
      "Modern styled invoice layout."
  },

  {
    value:
      "gst",

    label:
      "GST Invoice",

    description:
      "GSTIN, HSN/SAC and GST tax breakdown."
  }
];

/* =========================================
   HELPERS
========================================= */

function safeNumber(
  value
) {
  const parsed =
    Number(
      value
    );

  return Number.isFinite(
    parsed
  )
    ? parsed
    : 0;
}

function formatMoney(
  value
) {
  return `₹${safeNumber(
    value
  ).toLocaleString(
    "en-IN",
    {
      minimumFractionDigits:
        2,

      maximumFractionDigits:
        2
    }
  )}`;
}

function getTodayLocal() {
  const now =
    new Date();

  const year =
    now.getFullYear();

  const month =
    String(
      now.getMonth() +
      1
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

  return `${year}-${month}-${day}`;
}

function normalizeText(
  value
) {
  return String(
    value ||
    ""
  )
    .trim()
    .toLowerCase();
}

function normalizePhone(
  value
) {
  return String(
    value ||
    ""
  ).replace(
    /\D/g,
    ""
  );
}

function emptyResult() {
  return {
    detectedDocumentType:
      "",

    supplierName:
      "",

    supplierAddress:
      "",

    supplierGstin:
      "",

    supplierState:
      "",

    supplierStateCode:
      "",

    customerName:
      "",

    customerAddress:
      "",

    customerGstin:
      "",

    customerState:
      "",

    customerStateCode:
      "",

    customerEmail:
      "",

    customerPhone:
      "",

    invoiceNumber:
      "",

    issueDate:
      "",

    dueDate:
      "",

    placeOfSupply:
      "",

    reverseCharge:
      false,

    taxMode:
      "cgst_sgst",

    items:
      [],

    extractedSubtotal:
      0,

    extractedTax:
      0,

    extractedGrandTotal:
      0,

    extractedCgst:
      0,

    extractedSgst:
      0,

    extractedIgst:
      0,

    notes:
      "",

    rawText:
      ""
  };
}

/* =========================================
   COMPONENT
========================================= */

export default function BillScanner() {
  const navigate =
    useNavigate();

  const inputRef =
    useRef(
      null
    );

  const today =
    getTodayLocal();

  const [
    file,
    setFile
  ] =
    useState(
      null
    );

  const [
    preview,
    setPreview
  ] =
    useState(
      ""
    );

  const [
    dragActive,
    setDragActive
  ] =
    useState(
      false
    );

  const [
    extracting,
    setExtracting
  ] =
    useState(
      false
    );

  const [
    saving,
    setSaving
  ] =
    useState(
      false
    );

  const [
    result,
    setResult
  ] =
    useState(
      null
    );

  const [
    outputLanguage,
    setOutputLanguage
  ] =
    useState(
      "same"
    );

  const [
    extractedLanguageLabel,
    setExtractedLanguageLabel
  ] =
    useState(
      ""
    );

  const [
    selectedTemplate,
    setSelectedTemplate
  ] =
    useState(
      "classic"
    );

  const [
    customers,
    setCustomers
  ] =
    useState(
      []
    );

  const [
    customersLoading,
    setCustomersLoading
  ] =
    useState(
      false
    );

  const [
    selectedCustomerId,
    setSelectedCustomerId
  ] =
    useState(
      ""
    );

  /* =========================================
     SELECTED LANGUAGE
  ========================================= */

  const selectedLanguageLabel =
    useMemo(
      () => {
        return (
          LANGUAGE_OPTIONS.find(
            option =>
              option.value ===
              outputLanguage
          )?.label ||
          "Same as Document"
        );
      },
      [
        outputLanguage
      ]
    );

  /* =========================================
     TOTALS
  ========================================= */

  const calculatedSubtotal =
    useMemo(
      () => {
        if (
          !result ||
          !Array.isArray(
            result.items
          )
        ) {
          return 0;
        }

        return result.items.reduce(
          (
            total,
            item
          ) => {
            const quantity =
              safeNumber(
                item.quantity
              );

            const unitPrice =
              safeNumber(
                item.unitPrice
              );

            return (
              total +
              quantity *
              unitPrice
            );
          },
          0
        );
      },
      [
        result
      ]
    );

  const calculatedTax =
    useMemo(
      () => {
        if (
          !result ||
          !Array.isArray(
            result.items
          )
        ) {
          return 0;
        }

        return result.items.reduce(
          (
            total,
            item
          ) => {
            const quantity =
              safeNumber(
                item.quantity
              );

            const unitPrice =
              safeNumber(
                item.unitPrice
              );

            const taxPercent =
              safeNumber(
                item.taxPercent
              );

            const taxable =
              quantity *
              unitPrice;

            return (
              total +
              taxable *
              (
                taxPercent /
                100
              )
            );
          },
          0
        );
      },
      [
        result
      ]
    );

  const calculatedGrandTotal =
    calculatedSubtotal +
    calculatedTax;

  /* =========================================
     GST TOTALS
  ========================================= */

  const calculatedCgst =
    useMemo(
      () => {
        if (
          selectedTemplate !==
            "gst" ||
          result?.taxMode !==
            "cgst_sgst"
        ) {
          return 0;
        }

        return calculatedTax /
          2;
      },
      [
        calculatedTax,
        result?.taxMode,
        selectedTemplate
      ]
    );

  const calculatedSgst =
    calculatedCgst;

  const calculatedIgst =
    useMemo(
      () => {
        if (
          selectedTemplate !==
            "gst" ||
          result?.taxMode !==
            "igst"
        ) {
          return 0;
        }

        return calculatedTax;
      },
      [
        calculatedTax,
        result?.taxMode,
        selectedTemplate
      ]
    );

  /* =========================================
     LOAD CUSTOMERS
  ========================================= */

  async function loadCustomers() {
    setCustomersLoading(
      true
    );

    try {
      const data =
        await api(
          "/customers"
        );

      setCustomers(
        Array.isArray(
          data
        )
          ? data
          : []
      );

    } catch (error) {
      console.error(
        "Load customers error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to load customers."
      );

    } finally {
      setCustomersLoading(
        false
      );
    }
  }

  useEffect(
    () => {
      loadCustomers();
    },
    []
  );

  /* =========================================
     PREVIEW CLEANUP
  ========================================= */

  useEffect(
    () => {
      return () => {
        if (
          preview
        ) {
          URL.revokeObjectURL(
            preview
          );
        }
      };
    },
    [
      preview
    ]
  );

  /* =========================================
     FIND CUSTOMER
  ========================================= */

  function findMatchingCustomer(
    extracted
  ) {
    if (
      !extracted ||
      customers.length ===
        0
    ) {
      return null;
    }

    const email =
      normalizeText(
        extracted.customerEmail
      );

    const phone =
      normalizePhone(
        extracted.customerPhone
      );

    const name =
      normalizeText(
        extracted.customerName
      );

    if (
      email
    ) {
      const match =
        customers.find(
          customer =>
            normalizeText(
              customer.email
            ) ===
            email
        );

      if (
        match
      ) {
        return match;
      }
    }

    if (
      phone
    ) {
      const match =
        customers.find(
          customer =>
            normalizePhone(
              customer.phone
            ) ===
            phone
        );

      if (
        match
      ) {
        return match;
      }
    }

    if (
      name
    ) {
      const match =
        customers.find(
          customer =>
            normalizeText(
              customer.name
            ) ===
            name
        );

      if (
        match
      ) {
        return match;
      }
    }

    return null;
  }

  /* =========================================
     FILE SELECT
  ========================================= */

  function selectFile(
    selectedFile
  ) {
    if (
      !selectedFile
    ) {
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (
      !allowedTypes.includes(
        selectedFile.type
      )
    ) {
      toast.error(
        "Please upload a JPG, PNG or WEBP image."
      );

      return;
    }

    const maxSize =
      8 *
      1024 *
      1024;

    if (
      selectedFile.size >
      maxSize
    ) {
      toast.error(
        "Image must be smaller than 8 MB."
      );

      return;
    }

    if (
      preview
    ) {
      URL.revokeObjectURL(
        preview
      );
    }

    const objectUrl =
      URL.createObjectURL(
        selectedFile
      );

    setFile(
      selectedFile
    );

    setPreview(
      objectUrl
    );

    setResult(
      null
    );

    setSelectedCustomerId(
      ""
    );

    setExtractedLanguageLabel(
      ""
    );

    setSelectedTemplate(
      "classic"
    );
  }

  function handleFileChange(
    event
  ) {
    const selectedFile =
      event.target
        .files?.[0];

    selectFile(
      selectedFile
    );

    event.target.value =
      "";
  }

  /* =========================================
     DRAG DROP
  ========================================= */

  function handleDragOver(
    event
  ) {
    event.preventDefault();

    setDragActive(
      true
    );
  }

  function handleDragLeave(
    event
  ) {
    event.preventDefault();

    setDragActive(
      false
    );
  }

  function handleDrop(
    event
  ) {
    event.preventDefault();

    setDragActive(
      false
    );

    const droppedFile =
      event.dataTransfer
        .files?.[0];

    selectFile(
      droppedFile
    );
  }

  /* =========================================
     REMOVE FILE
  ========================================= */

  function removeFile() {
    if (
      preview
    ) {
      URL.revokeObjectURL(
        preview
      );
    }

    setFile(
      null
    );

    setPreview(
      ""
    );

    setResult(
      null
    );

    setSelectedCustomerId(
      ""
    );

    setExtractedLanguageLabel(
      ""
    );

    setSelectedTemplate(
      "classic"
    );
  }

  /* =========================================
     BASE64
  ========================================= */

  function fileToBase64(
    selectedFile
  ) {
    return new Promise(
      (
        resolve,
        reject
      ) => {
        const reader =
          new FileReader();

        reader.onload =
          () => {
            resolve(
              reader.result
            );
          };

        reader.onerror =
          () => {
            reject(
              new Error(
                "Unable to read image."
              )
            );
          };

        reader.readAsDataURL(
          selectedFile
        );
      }
    );
  }

  /* =========================================
     EXTRACT BILL
  ========================================= */

  async function extractBill() {
    if (
      !file
    ) {
      toast.error(
        "Please upload a bill first."
      );

      return;
    }

    setExtracting(
      true
    );

    setResult(
      null
    );

    setSelectedCustomerId(
      ""
    );

    setExtractedLanguageLabel(
      ""
    );

    const toastId =
      toast.loading(
        outputLanguage ===
          "same"
          ? "AI is reading the bill..."
          : `AI is preparing the bill in ${selectedLanguageLabel}...`
      );

    try {
      const image =
        await fileToBase64(
          file
        );

      const response =
        await api(
          "/bill-scanner/extract",
          {
            method:
              "POST",

            body:
              JSON.stringify({
                image,

                mimeType:
                  file.type,

                fileName:
                  file.name,

                outputLanguage
              })
          }
        );

      const extracted =
        response?.data ||
        response?.result ||
        response ||
        {};

      const normalized = {
        ...emptyResult(),

        ...extracted,

        items:
          Array.isArray(
            extracted.items
          )
            ? extracted.items.map(
                item => ({
                  description:
                    item?.description ||
                    "",

                  category:
                    item?.category ||
                    "",

                  hsnSac:
                    item?.hsnSac ||
                    "",

                  quantity:
                    item?.quantity ??
                    1,

                  unitPrice:
                    item?.unitPrice ??
                    0,

                  taxableValue:
                    item?.taxableValue ??
                    0,

                  taxPercent:
                    item?.taxPercent ??
                    0,

                  cgstPercent:
                    item?.cgstPercent ??
                    0,

                  cgstAmount:
                    item?.cgstAmount ??
                    0,

                  sgstPercent:
                    item?.sgstPercent ??
                    0,

                  sgstAmount:
                    item?.sgstAmount ??
                    0,

                  igstPercent:
                    item?.igstPercent ??
                    0,

                  igstAmount:
                    item?.igstAmount ??
                    0
                })
              )
            : []
      };

      setResult(
        normalized
      );

      setExtractedLanguageLabel(
        response?.outputLanguageLabel ||
        selectedLanguageLabel
      );

      /* =====================================
         AUTO GST DETECTION
      ===================================== */

      const looksLikeGst =
        response?.recommendedTemplate ===
          "gst" ||
        normalized
          .detectedDocumentType ===
          "gst_invoice" ||
        Boolean(
          normalized
            .supplierGstin
        ) ||
        Boolean(
          normalized
            .customerGstin
        ) ||
        normalized.items.some(
          item =>
            Boolean(
              item.hsnSac
            )
        );

      setSelectedTemplate(
        looksLikeGst
          ? "gst"
          : "classic"
      );

      /* =====================================
         MATCH CUSTOMER
      ===================================== */

      const matchingCustomer =
        findMatchingCustomer(
          normalized
        );

      if (
        matchingCustomer
      ) {
        setSelectedCustomerId(
          matchingCustomer._id
        );
      }

      toast.success(
        looksLikeGst
          ? "GST bill detected and extracted."
          : "Bill extracted successfully.",
        {
          id:
            toastId
        }
      );

    } catch (error) {
      console.error(
        "Bill extraction error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to extract the bill.",
        {
          id:
            toastId
        }
      );

    } finally {
      setExtracting(
        false
      );
    }
  }

  /* =========================================
     UPDATE RESULT
  ========================================= */

  function updateResult(
    field,
    value
  ) {
    setResult(
      previous => {
        if (
          !previous
        ) {
          return previous;
        }

        return {
          ...previous,

          [field]:
            value
        };
      }
    );
  }

  /* =========================================
     UPDATE ITEM
  ========================================= */

  function updateItem(
    index,
    field,
    value
  ) {
    setResult(
      previous => {
        if (
          !previous
        ) {
          return previous;
        }

        return {
          ...previous,

          items:
            previous.items.map(
              (
                item,
                itemIndex
              ) =>
                itemIndex ===
                index
                  ? {
                      ...item,

                      [field]:
                        value
                    }
                  : item
            )
        };
      }
    );
  }

  /* =========================================
     ADD ITEM
  ========================================= */

  function addItem() {
    setResult(
      previous => {
        if (
          !previous
        ) {
          return previous;
        }

        return {
          ...previous,

          items: [
            ...previous.items,

            {
              description:
                "",

              category:
                "",

              hsnSac:
                "",

              quantity:
                1,

              unitPrice:
                0,

              taxableValue:
                0,

              taxPercent:
                0,

              cgstPercent:
                0,

              cgstAmount:
                0,

              sgstPercent:
                0,

              sgstAmount:
                0,

              igstPercent:
                0,

              igstAmount:
                0
            }
          ]
        };
      }
    );
  }

  /* =========================================
     REMOVE ITEM
  ========================================= */

  function removeItem(
    index
  ) {
    setResult(
      previous => {
        if (
          !previous
        ) {
          return previous;
        }

        return {
          ...previous,

          items:
            previous.items.filter(
              (
                _,
                itemIndex
              ) =>
                itemIndex !==
                index
            )
        };
      }
    );
  }

  /* =========================================
     CUSTOMER RESOLUTION
  ========================================= */

  async function resolveCustomer() {
    if (
      selectedCustomerId
    ) {
      return selectedCustomerId;
    }

    const matchingCustomer =
      findMatchingCustomer(
        result
      );

    if (
      matchingCustomer
    ) {
      setSelectedCustomerId(
        matchingCustomer._id
      );

      return matchingCustomer._id;
    }

    const customerName =
      String(
        result?.customerName ||
        ""
      ).trim();

    const customerEmail =
      String(
        result?.customerEmail ||
        ""
      ).trim();

    const customerPhone =
      String(
        result?.customerPhone ||
        ""
      ).trim();

    if (
      !customerName
    ) {
      throw new Error(
        "Enter a customer name or select an existing customer."
      );
    }

    if (
      !customerEmail &&
      !customerPhone
    ) {
      throw new Error(
        "To create a new customer, enter customer email or phone."
      );
    }

    const created =
      await api(
        "/customers",
        {
          method:
            "POST",

          body:
            JSON.stringify({
              name:
                customerName,

              email:
                customerEmail,

              phone:
                customerPhone
            })
        }
      );

    if (
      !created?._id
    ) {
      throw new Error(
        "Customer was created but customer ID was not returned."
      );
    }

    setCustomers(
      previous => [
        created,
        ...previous
      ]
    );

    setSelectedCustomerId(
      created._id
    );

    return created._id;
  }

  /* =========================================
     SAVE INVOICE
  ========================================= */

  async function saveInvoice() {
    if (
      !result
    ) {
      toast.error(
        "Extract a bill first."
      );

      return;
    }

    const invoiceNumber =
      String(
        result.invoiceNumber ||
        ""
      ).trim();

    if (
      !invoiceNumber
    ) {
      toast.error(
        "Invoice number is required."
      );

      return;
    }

    if (
      !result.dueDate
    ) {
      toast.error(
        "Due date is required."
      );

      return;
    }

    if (
      !Array.isArray(
        result.items
      ) ||
      result.items.length ===
        0
    ) {
      toast.error(
        "At least one invoice item is required."
      );

      return;
    }

    const invalidItem =
      result.items.some(
        item =>
          !String(
            item.description ||
            ""
          ).trim() ||
          safeNumber(
            item.quantity
          ) <=
            0 ||
          safeNumber(
            item.unitPrice
          ) <
            0 ||
          safeNumber(
            item.taxPercent
          ) <
            0
      );

    if (
      invalidItem
    ) {
      toast.error(
        "Please review the invoice items."
      );

      return;
    }

    setSaving(
      true
    );

    const templateName =
      TEMPLATE_OPTIONS.find(
        option =>
          option.value ===
          selectedTemplate
      )?.label ||
      selectedTemplate;

    const toastId =
      toast.loading(
        `Saving ${templateName}...`
      );

    try {
      const customerId =
        await resolveCustomer();

      const created =
        await api(
          "/invoices",
          {
            method:
              "POST",

            body:
              JSON.stringify({
                customerId,

                invoiceNumber,

                issueDate:
                  result.issueDate ||
                  today,

                dueDate:
                  result.dueDate,

                template:
                  selectedTemplate,

                source:
                  "scanner",

                notes:
                  String(
                    result.notes ||
                    ""
                  ).trim(),

                gstDetails:
                  selectedTemplate ===
                    "gst"
                    ? {
                        supplierName:
                          String(
                            result.supplierName ||
                            ""
                          ).trim(),

                        supplierAddress:
                          String(
                            result.supplierAddress ||
                            ""
                          ).trim(),

                        supplierGstin:
                          String(
                            result.supplierGstin ||
                            ""
                          )
                            .trim()
                            .toUpperCase(),

                        supplierState:
                          String(
                            result.supplierState ||
                            ""
                          ).trim(),

                        supplierStateCode:
                          String(
                            result.supplierStateCode ||
                            ""
                          ).trim(),

                        customerName:
                          String(
                            result.customerName ||
                            ""
                          ).trim(),

                        customerAddress:
                          String(
                            result.customerAddress ||
                            ""
                          ).trim(),

                        customerGstin:
                          String(
                            result.customerGstin ||
                            ""
                          )
                            .trim()
                            .toUpperCase(),

                        customerState:
                          String(
                            result.customerState ||
                            ""
                          ).trim(),

                        customerStateCode:
                          String(
                            result.customerStateCode ||
                            ""
                          ).trim(),

                        placeOfSupply:
                          String(
                            result.placeOfSupply ||
                            ""
                          ).trim(),

                        reverseCharge:
                          Boolean(
                            result.reverseCharge
                          ),

                        taxMode:
                          result.taxMode ||
                          "cgst_sgst"
                      }
                    : {},

                items:
                  result.items.map(
                    item => ({
                      description:
                        String(
                          item.description ||
                          ""
                        ).trim(),

                      category:
                        String(
                          item.category ||
                          ""
                        ).trim(),

                      hsnSac:
                        String(
                          item.hsnSac ||
                          ""
                        ).trim(),

                      quantity:
                        safeNumber(
                          item.quantity
                        ),

                      unitPrice:
                        safeNumber(
                          item.unitPrice
                        ),

                      taxableValue:
                        safeNumber(
                          item.taxableValue
                        ),

                      taxPercent:
                        safeNumber(
                          item.taxPercent
                        ),

                      cgstPercent:
                        safeNumber(
                          item.cgstPercent
                        ),

                      cgstAmount:
                        safeNumber(
                          item.cgstAmount
                        ),

                      sgstPercent:
                        safeNumber(
                          item.sgstPercent
                        ),

                      sgstAmount:
                        safeNumber(
                          item.sgstAmount
                        ),

                      igstPercent:
                        safeNumber(
                          item.igstPercent
                        ),

                      igstAmount:
                        safeNumber(
                          item.igstAmount
                        )
                    })
                  )
              })
          }
        );

      if (
        !created?._id
      ) {
        throw new Error(
          "Invoice was saved but no invoice ID was returned."
        );
      }

      toast.success(
        `Invoice ${
          created.invoiceNumber ||
          invoiceNumber
        } saved successfully.`,
        {
          id:
            toastId
        }
      );

      navigate(
        `/invoices/${created._id}`
      );

    } catch (error) {
      console.error(
        "Save scanner invoice error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to save invoice.",
        {
          id:
            toastId
        }
      );

    } finally {
      setSaving(
        false
      );
    }
  }

  /* =========================================
     UI
  ========================================= */

  return (
    <div className="bill-scanner-page">

      {/* =====================================
          HEADER
      ===================================== */}

      <motion.section
        className="dashboard-card bill-scanner-hero"
        initial={{
          opacity:
            0,

          y:
            15
        }}
        animate={{
          opacity:
            1,

          y:
            0
        }}
      >

        <div>

          <span className="section-eyebrow">
            AI DOCUMENT PROCESSING
          </span>

          <h1>
            Bill Scanner
          </h1>

          <p>
            Upload handwritten, printed or GST
            bills and convert them into editable
            digital invoices.
          </p>

        </div>

        <div className="bill-scanner-hero-icon">

          <ScanLine
            size={27}
          />

        </div>

      </motion.section>

      {/* =====================================
          UPLOAD
      ===================================== */}

      <motion.section
        className="dashboard-card bill-upload-card"
        initial={{
          opacity:
            0,

          y:
            18
        }}
        animate={{
          opacity:
            1,

          y:
            0
        }}
        transition={{
          delay:
            0.08
        }}
      >

        <div className="bill-section-heading">

          <div>

            <span className="section-eyebrow">
              STEP 1
            </span>

            <h2>
              Upload Bill
            </h2>

            <p>
              Upload a clear photo or scanned
              image of the bill.
            </p>

          </div>

          <FileImage
            size={21}
          />

        </div>

        {/* LANGUAGE */}

        <div className="bill-language-card">

          <div className="bill-language-icon">

            <Languages
              size={19}
            />

          </div>

          <div className="bill-language-content">

            <div>

              <strong>
                Invoice Output Language
              </strong>

              <span>
                The uploaded bill may be English,
                Hindi or mixed language.
              </span>

            </div>

            <select
              className="bill-language-select"
              value={
                outputLanguage
              }
              disabled={
                extracting
              }
              onChange={
                event =>
                  setOutputLanguage(
                    event.target.value
                  )
              }
            >

              {LANGUAGE_OPTIONS.map(
                option => (

                  <option
                    key={
                      option.value
                    }
                    value={
                      option.value
                    }
                  >
                    {option.label}
                  </option>

                )
              )}

            </select>

          </div>

        </div>

        <div className="bill-language-example">

          <Sparkles
            size={14}
          />

          {outputLanguage ===
            "same" && (

            <span>
              Extracted descriptions stay in
              the document's original language.
            </span>

          )}

          {outputLanguage ===
            "en" && (

            <span>
              Hindi or English bill descriptions
              will be returned in English.
            </span>

          )}

          {outputLanguage ===
            "hi" && (

            <span>
              English or Hindi bill descriptions
              will be returned in Hindi.
            </span>

          )}

        </div>

        {/* DROP ZONE */}

        {!preview ? (

          <div
            className={
              `bill-drop-zone ${
                dragActive
                  ? "bill-drop-zone-active"
                  : ""
              }`
            }
            onDragOver={
              handleDragOver
            }
            onDragLeave={
              handleDragLeave
            }
            onDrop={
              handleDrop
            }
            onClick={() =>
              inputRef.current
                ?.click()
            }
          >

            <div className="bill-upload-icon">

              <Upload
                size={28}
              />

            </div>

            <h3>
              Drop your bill here
            </h3>

            <p>
              or click to select an image
            </p>

            <span>
              JPG, PNG or WEBP · Max 8 MB
            </span>

          </div>

        ) : (

          <div className="bill-preview-layout">

            <div className="bill-image-preview">

              <img
                src={
                  preview
                }
                alt="Uploaded bill preview"
              />

              <button
                type="button"
                className="bill-remove-image"
                onClick={
                  removeFile
                }
              >

                <X
                  size={16}
                />

              </button>

            </div>

            <div className="bill-preview-info">

              <div className="bill-file-icon">

                <FileImage
                  size={22}
                />

              </div>

              <div className="bill-file-details">

                <span>
                  Selected document
                </span>

                <strong>
                  {file?.name}
                </strong>

                <small>
                  {(
                    (
                      file?.size ||
                      0
                    ) /
                    1024 /
                    1024
                  ).toFixed(
                    2
                  )}

                  {" "}MB
                </small>

              </div>

              <motion.button
                type="button"
                className="primary-button bill-extract-button"
                onClick={
                  extractBill
                }
                disabled={
                  extracting
                }
                whileHover={{
                  y:
                    -2
                }}
                whileTap={{
                  scale:
                    0.97
                }}
              >

                {extracting ? (
                  <>
                    <RefreshCw
                      size={16}
                      className="spin-icon"
                    />

                    Reading Bill...
                  </>
                ) : (
                  <>
                    <Sparkles
                      size={16}
                    />

                    Extract with AI
                  </>
                )}

              </motion.button>

            </div>

          </div>

        )}

        <input
          ref={
            inputRef
          }
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={
            handleFileChange
          }
        />

      </motion.section>

      {/* =====================================
          LOADING
      ===================================== */}

      <AnimatePresence>

        {extracting && (

          <motion.section
            className="dashboard-card bill-processing-card"
            initial={{
              opacity:
                0,

              y:
                10
            }}
            animate={{
              opacity:
                1,

              y:
                0
            }}
            exit={{
              opacity:
                0
            }}
          >

            <div className="bill-processing-animation">

              <ScanLine
                size={30}
              />

            </div>

            <div>

              <h3>
                AI is analyzing your bill
              </h3>

              <p>
                Reading customer details, GST,
                HSN/SAC, items, tax and totals.
              </p>

            </div>

          </motion.section>

        )}

      </AnimatePresence>

      {/* =====================================
          RESULTS
      ===================================== */}

      <AnimatePresence>

        {result &&
          !extracting && (

          <motion.section
            className="dashboard-card bill-result-card"
            initial={{
              opacity:
                0,

              y:
                20
            }}
            animate={{
              opacity:
                1,

              y:
                0
            }}
          >

            {/* RESULT HEADER */}

            <div className="bill-section-heading">

              <div>

                <span className="section-eyebrow">
                  STEP 2
                </span>

                <h2>
                  Review Extracted Data
                </h2>

                <p>
                  Verify extracted information
                  before saving the invoice.
                </p>

              </div>

              <div className="bill-result-header-actions">

                {extractedLanguageLabel && (

                  <div className="bill-language-result-badge">

                    <Languages
                      size={14}
                    />

                    {extractedLanguageLabel}

                  </div>

                )}

                <div className="bill-success-badge">

                  <CheckCircle2
                    size={15}
                  />

                  Extracted

                </div>

              </div>

            </div>

            {/* RE-EXTRACT */}

            <div className="bill-reextract-bar">

              <div>

                <Languages
                  size={17}
                />

                <span>
                  Change the language above and
                  re-extract if required.
                </span>

              </div>

              <motion.button
                type="button"
                className="secondary"
                onClick={
                  extractBill
                }
                disabled={
                  extracting
                }
                whileHover={{
                  y:
                    -2
                }}
                whileTap={{
                  scale:
                    0.97
                }}
              >

                <RotateCcw
                  size={14}
                />

                Re-extract

              </motion.button>

            </div>

            {/* WARNING */}

            <div className="bill-review-warning">

              <AlertTriangle
                size={16}
              />

              <span>
                AI can misread handwriting.
                Verify invoice number, customer,
                GSTIN, HSN/SAC, dates, tax rates
                and totals against the original bill.
              </span>

            </div>

            {/* INVOICE DETAILS */}

            <div className="bill-result-section">

              <div className="bill-result-title">

                <ReceiptText
                  size={17}
                />

                <h3>
                  Invoice Details
                </h3>

              </div>

              <div className="bill-field-grid">

                <label>

                  <span>
                    Invoice Number
                  </span>

                  <input
                    value={
                      result.invoiceNumber ||
                      ""
                    }
                    onChange={
                      event =>
                        updateResult(
                          "invoiceNumber",
                          event.target.value
                        )
                    }
                  />

                </label>

                <label>

                  <span>
                    Issue Date
                  </span>

                  <input
                    type="date"
                    value={
                      result.issueDate ||
                      ""
                    }
                    onChange={
                      event =>
                        updateResult(
                          "issueDate",
                          event.target.value
                        )
                    }
                  />

                </label>

                <label>

                  <span>
                    Due Date
                  </span>

                  <input
                    type="date"
                    value={
                      result.dueDate ||
                      ""
                    }
                    onChange={
                      event =>
                        updateResult(
                          "dueDate",
                          event.target.value
                        )
                    }
                  />

                </label>

              </div>

            </div>

            {/* CUSTOMER */}

            <div className="bill-result-section">

              <div className="bill-result-title">

                <UserRound
                  size={17}
                />

                <h3>
                  Customer Details
                </h3>

              </div>

              <div className="bill-field-grid">

                <label>

                  <span>
                    Customer Name
                  </span>

                  <input
                    value={
                      result.customerName ||
                      ""
                    }
                    onChange={
                      event =>
                        updateResult(
                          "customerName",
                          event.target.value
                        )
                    }
                  />

                </label>

                <label>

                  <span>
                    Email
                  </span>

                  <input
                    type="email"
                    value={
                      result.customerEmail ||
                      ""
                    }
                    onChange={
                      event =>
                        updateResult(
                          "customerEmail",
                          event.target.value
                        )
                    }
                  />

                </label>

                <label>

                  <span>
                    Phone
                  </span>

                  <input
                    value={
                      result.customerPhone ||
                      ""
                    }
                    onChange={
                      event =>
                        updateResult(
                          "customerPhone",
                          event.target.value
                        )
                    }
                  />

                </label>

              </div>

            </div>

            {/* =====================================
                SAVE AS TEMPLATE
            ===================================== */}

            <div className="bill-result-section">

              <div className="bill-result-title">

                <FileText
                  size={17}
                />

                <h3>
                  Save Invoice As
                </h3>

              </div>

              <div className="bill-template-grid">

                {TEMPLATE_OPTIONS.map(
                  option => (

                    <button
                      type="button"
                      key={
                        option.value
                      }
                      className={
                        `bill-template-option ${
                          selectedTemplate ===
                          option.value
                            ? "bill-template-option-active"
                            : ""
                        }`
                      }
                      onClick={() =>
                        setSelectedTemplate(
                          option.value
                        )
                      }
                    >

                      <div>

                        <strong>
                          {option.label}
                        </strong>

                        <span>
                          {option.description}
                        </span>

                      </div>

                      {selectedTemplate ===
                        option.value && (

                        <CheckCircle2
                          size={18}
                        />

                      )}

                    </button>

                  )
                )}

              </div>

            </div>

            {/* =====================================
                GST DETAILS
            ===================================== */}

            {selectedTemplate ===
              "gst" && (

              <div className="bill-result-section bill-gst-editor">

                <div className="bill-result-title">

                  <BadgeIndianRupee
                    size={17}
                  />

                  <h3>
                    GST Details
                  </h3>

                </div>

                <div className="bill-field-grid">

                  <label>

                    <span>
                      Supplier Name
                    </span>

                    <input
                      value={
                        result.supplierName ||
                        ""
                      }
                      onChange={
                        event =>
                          updateResult(
                            "supplierName",
                            event.target.value
                          )
                      }
                    />

                  </label>

                  <label>

                    <span>
                      Supplier GSTIN
                    </span>

                    <input
                      value={
                        result.supplierGstin ||
                        ""
                      }
                      onChange={
                        event =>
                          updateResult(
                            "supplierGstin",
                            event.target.value
                              .toUpperCase()
                          )
                      }
                    />

                  </label>

                  <label>

                    <span>
                      Supplier State
                    </span>

                    <input
                      value={
                        result.supplierState ||
                        ""
                      }
                      onChange={
                        event =>
                          updateResult(
                            "supplierState",
                            event.target.value
                          )
                      }
                    />

                  </label>

                  <label>

                    <span>
                      Supplier State Code
                    </span>

                    <input
                      value={
                        result.supplierStateCode ||
                        ""
                      }
                      onChange={
                        event =>
                          updateResult(
                            "supplierStateCode",
                            event.target.value
                          )
                      }
                    />

                  </label>

                  <label>

                    <span>
                      Customer GSTIN
                    </span>

                    <input
                      value={
                        result.customerGstin ||
                        ""
                      }
                      onChange={
                        event =>
                          updateResult(
                            "customerGstin",
                            event.target.value
                              .toUpperCase()
                          )
                      }
                    />

                  </label>

                  <label>

                    <span>
                      Customer State
                    </span>

                    <input
                      value={
                        result.customerState ||
                        ""
                      }
                      onChange={
                        event =>
                          updateResult(
                            "customerState",
                            event.target.value
                          )
                      }
                    />

                  </label>

                  <label>

                    <span>
                      Customer State Code
                    </span>

                    <input
                      value={
                        result.customerStateCode ||
                        ""
                      }
                      onChange={
                        event =>
                          updateResult(
                            "customerStateCode",
                            event.target.value
                          )
                      }
                    />

                  </label>

                  <label>

                    <span>
                      Place of Supply
                    </span>

                    <input
                      value={
                        result.placeOfSupply ||
                        ""
                      }
                      onChange={
                        event =>
                          updateResult(
                            "placeOfSupply",
                            event.target.value
                          )
                      }
                    />

                  </label>

                  <label>

                    <span>
                      Tax Mode
                    </span>

                    <select
                      value={
                        result.taxMode ||
                        "cgst_sgst"
                      }
                      onChange={
                        event =>
                          updateResult(
                            "taxMode",
                            event.target.value
                          )
                      }
                    >

                      <option value="cgst_sgst">
                        CGST + SGST
                      </option>

                      <option value="igst">
                        IGST
                      </option>

                      <option value="none">
                        No GST
                      </option>

                    </select>

                  </label>

                  <label>

                    <span>
                      Reverse Charge
                    </span>

                    <select
                      value={
                        result.reverseCharge
                          ? "yes"
                          : "no"
                      }
                      onChange={
                        event =>
                          updateResult(
                            "reverseCharge",
                            event.target.value ===
                              "yes"
                          )
                      }
                    >

                      <option value="no">
                        No
                      </option>

                      <option value="yes">
                        Yes
                      </option>

                    </select>

                  </label>

                </div>

                <label className="bill-wide-field">

                  <span>
                    Supplier Address
                  </span>

                  <textarea
                    rows="3"
                    value={
                      result.supplierAddress ||
                      ""
                    }
                    onChange={
                      event =>
                        updateResult(
                          "supplierAddress",
                          event.target.value
                        )
                    }
                  />

                </label>

                <label className="bill-wide-field">

                  <span>
                    Customer Address
                  </span>

                  <textarea
                    rows="3"
                    value={
                      result.customerAddress ||
                      ""
                    }
                    onChange={
                      event =>
                        updateResult(
                          "customerAddress",
                          event.target.value
                        )
                    }
                  />

                </label>

              </div>

            )}

            {/* =====================================
                CUSTOMER LINK
            ===================================== */}

            <div className="bill-result-section">

              <div className="bill-result-title">

                <Users
                  size={17}
                />

                <h3>
                  Link Invoice Customer
                </h3>

              </div>

              <div className="bill-customer-select-row">

                <select
                  className="bill-customer-select"
                  value={
                    selectedCustomerId
                  }
                  disabled={
                    customersLoading ||
                    saving
                  }
                  onChange={
                    event =>
                      setSelectedCustomerId(
                        event.target.value
                      )
                  }
                >

                  <option value="">
                    Create / match from extracted details
                  </option>

                  {customers.map(
                    customer => (

                      <option
                        key={
                          customer._id
                        }
                        value={
                          customer._id
                        }
                      >
                        {customer.name}

                        {customer.email
                          ? ` — ${customer.email}`
                          : ""}
                      </option>

                    )
                  )}

                </select>

                <button
                  type="button"
                  className="secondary"
                  onClick={
                    loadCustomers
                  }
                  disabled={
                    customersLoading
                  }
                >

                  <RefreshCw
                    size={14}
                    className={
                      customersLoading
                        ? "spin-icon"
                        : ""
                    }
                  />

                  Refresh

                </button>

              </div>

            </div>

            {/* =====================================
                ITEMS
            ===================================== */}

            <div className="bill-result-section">

              <div className="bill-result-title bill-item-section-title">

                <div>

                  <IndianRupee
                    size={17}
                  />

                  <h3>
                    Extracted Items
                  </h3>

                </div>

                <button
                  type="button"
                  className="secondary"
                  onClick={
                    addItem
                  }
                >

                  <Plus
                    size={14}
                  />

                  Add Item

                </button>

              </div>

              {result.items.length ===
              0 ? (

                <div className="bill-no-items">

                  <ReceiptText
                    size={24}
                  />

                  <span>
                    No line items were detected.
                  </span>

                  <button
                    type="button"
                    className="secondary"
                    onClick={
                      addItem
                    }
                  >

                    <Plus
                      size={14}
                    />

                    Add Item Manually

                  </button>

                </div>

              ) : (

                <div className="bill-items-table-wrap">

                  <table className="bill-items-table">

                    <thead>

                      <tr>

                        <th>
                          Description
                        </th>

                        <th>
                          Category
                        </th>

                        {selectedTemplate ===
                          "gst" && (

                          <th>
                            HSN/SAC
                          </th>

                        )}

                        <th>
                          Qty
                        </th>

                        <th>
                          Unit Price
                        </th>

                        <th>
                          Tax %
                        </th>

                        <th>
                          Total
                        </th>

                        <th />

                      </tr>

                    </thead>

                    <tbody>

                      {result.items.map(
                        (
                          item,
                          index
                        ) => {
                          const taxable =
                            safeNumber(
                              item.quantity
                            ) *
                            safeNumber(
                              item.unitPrice
                            );

                          const tax =
                            taxable *
                            (
                              safeNumber(
                                item.taxPercent
                              ) /
                              100
                            );

                          const total =
                            taxable +
                            tax;

                          return (
                            <tr
                              key={
                                index
                              }
                            >

                              <td>

                                <input
                                  value={
                                    item.description ||
                                    ""
                                  }
                                  onChange={
                                    event =>
                                      updateItem(
                                        index,
                                        "description",
                                        event.target.value
                                      )
                                  }
                                />

                              </td>

                              <td>

                                <input
                                  value={
                                    item.category ||
                                    ""
                                  }
                                  onChange={
                                    event =>
                                      updateItem(
                                        index,
                                        "category",
                                        event.target.value
                                      )
                                  }
                                />

                              </td>

                              {selectedTemplate ===
                                "gst" && (

                                <td>

                                  <input
                                    value={
                                      item.hsnSac ||
                                      ""
                                    }
                                    onChange={
                                      event =>
                                        updateItem(
                                          index,
                                          "hsnSac",
                                          event.target.value
                                        )
                                    }
                                  />

                                </td>

                              )}

                              <td>

                                <input
                                  type="number"
                                  min="0.01"
                                  step="0.01"
                                  value={
                                    item.quantity ??
                                    ""
                                  }
                                  onChange={
                                    event =>
                                      updateItem(
                                        index,
                                        "quantity",
                                        event.target.value
                                      )
                                  }
                                />

                              </td>

                              <td>

                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={
                                    item.unitPrice ??
                                    ""
                                  }
                                  onChange={
                                    event =>
                                      updateItem(
                                        index,
                                        "unitPrice",
                                        event.target.value
                                      )
                                  }
                                />

                              </td>

                              <td>

                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={
                                    item.taxPercent ??
                                    ""
                                  }
                                  onChange={
                                    event =>
                                      updateItem(
                                        index,
                                        "taxPercent",
                                        event.target.value
                                      )
                                  }
                                />

                              </td>

                              <td className="bill-line-total">

                                <strong>
                                  {formatMoney(
                                    total
                                  )}
                                </strong>

                              </td>

                              <td>

                                <button
                                  type="button"
                                  className="bill-item-remove-button"
                                  onClick={() =>
                                    removeItem(
                                      index
                                    )
                                  }
                                  aria-label="Remove item"
                                >

                                  <Trash2
                                    size={14}
                                  />

                                </button>

                              </td>

                            </tr>
                          );
                        }
                      )}

                    </tbody>

                  </table>

                </div>

              )}

            </div>

            {/* =====================================
                CALCULATED TOTALS
            ===================================== */}

            <div className="bill-total-section">

              <div className="bill-total-heading">

                <span className="section-eyebrow">
                  CALCULATED TOTAL
                </span>

                <p>
                  Recalculated from the editable
                  line items above.
                </p>

              </div>

              <div className="bill-total-grid">

                <div>

                  <span>
                    Subtotal
                  </span>

                  <strong>
                    {formatMoney(
                      calculatedSubtotal
                    )}
                  </strong>

                </div>

                {selectedTemplate ===
                  "gst" &&
                result.taxMode ===
                  "cgst_sgst" ? (
                  <>
                    <div>

                      <span>
                        CGST
                      </span>

                      <strong>
                        {formatMoney(
                          calculatedCgst
                        )}
                      </strong>

                    </div>

                    <div>

                      <span>
                        SGST
                      </span>

                      <strong>
                        {formatMoney(
                          calculatedSgst
                        )}
                      </strong>

                    </div>
                  </>
                ) : selectedTemplate ===
                    "gst" &&
                  result.taxMode ===
                    "igst" ? (

                  <div>

                    <span>
                      IGST
                    </span>

                    <strong>
                      {formatMoney(
                        calculatedIgst
                      )}
                    </strong>

                  </div>

                ) : (

                  <div>

                    <span>
                      Tax
                    </span>

                    <strong>
                      {formatMoney(
                        calculatedTax
                      )}
                    </strong>

                  </div>

                )}

                <div className="bill-grand-total">

                  <span>
                    Grand Total
                  </span>

                  <strong>
                    {formatMoney(
                      calculatedGrandTotal
                    )}
                  </strong>

                </div>

              </div>

            </div>

            {/* =====================================
                ORIGINAL TOTALS
            ===================================== */}

            <div className="bill-extracted-total-reference">

              <span>
                Original totals detected from bill:
              </span>

              <div>

                <strong>
                  Subtotal{" "}
                  {formatMoney(
                    result.extractedSubtotal
                  )}
                </strong>

                <strong>
                  Tax{" "}
                  {formatMoney(
                    result.extractedTax
                  )}
                </strong>

                <strong>
                  Total{" "}
                  {formatMoney(
                    result.extractedGrandTotal
                  )}
                </strong>

              </div>

            </div>

            {/* =====================================
                NOTES
            ===================================== */}

            <div className="bill-result-section">

              <div className="bill-result-title">

                <FileText
                  size={17}
                />

                <h3>
                  Notes
                </h3>

              </div>

              <textarea
                className="bill-notes-input"
                rows="4"
                placeholder="Invoice notes..."
                value={
                  result.notes ||
                  ""
                }
                onChange={
                  event =>
                    updateResult(
                      "notes",
                      event.target.value
                    )
                }
              />

            </div>

            {/* =====================================
                SAVE
            ===================================== */}

            <motion.div
              className="bill-save-section"
              initial={{
                opacity:
                  0,

                y:
                  10
              }}
              animate={{
                opacity:
                  1,

                y:
                  0
              }}
            >

              <div className="bill-save-info">

                <div className="bill-save-icon">

                  <Save
                    size={21}
                  />

                </div>

                <div>

                  <span className="section-eyebrow">
                    STEP 3
                  </span>

                  <h3>
                    Save Digital Invoice
                  </h3>

                  <p>
                    Save this bill as a{" "}

                    <strong>
                      {
                        TEMPLATE_OPTIONS.find(
                          option =>
                            option.value ===
                            selectedTemplate
                        )?.label
                      }
                    </strong>

                    {" "}invoice.
                  </p>

                </div>

              </div>

              <motion.button
                type="button"
                className="primary-button bill-save-button"
                disabled={
                  saving
                }
                onClick={
                  saveInvoice
                }
                whileHover={{
                  y:
                    -2,

                  scale:
                    1.01
                }}
                whileTap={{
                  scale:
                    0.97
                }}
              >

                {saving ? (
                  <>
                    <RefreshCw
                      size={16}
                      className="spin-icon"
                    />

                    Saving...
                  </>
                ) : (
                  <>
                    <Save
                      size={16}
                    />

                    Save Digital Invoice

                    <ArrowRight
                      size={15}
                    />
                  </>
                )}

              </motion.button>

            </motion.div>

            {/* RAW TEXT */}

            {result.rawText && (

              <details className="bill-raw-text">

                <summary>
                  View extracted raw text
                </summary>

                <pre>
                  {result.rawText}
                </pre>

              </details>

            )}

          </motion.section>

        )}

      </AnimatePresence>

    </div>
  );
}