import express from "express";

import Invoice from "../models/Invoice.js";
import Customer from "../models/Customer.js";
import Company from "../models/Company.js";

import {
  auth,
  allowRoles
} from "../middleware/auth.js";

import {
  calculateInvoice
} from "../utils/invoiceMath.js";

import {
  defaultReminders
} from "../utils/reminders.js";

import {
  categorize
} from "../utils/category.js";

import {
  publicToken
} from "../utils/token.js";

import {
  buildInvoicePdf
} from "../services/pdfService.js";

import {
  uploadPdf
} from "../services/storageService.js";

import {
  sendEmail
} from "../services/emailService.js";

import {
  audit
} from "../services/auditService.js";

import {
  notify
} from "../services/notificationService.js";

const router =
  express.Router();

/* =========================================
   ALL ROUTES REQUIRE AUTHENTICATION
========================================= */

router.use(auth);

/* =========================================
   HELPERS
========================================= */

function safeNumber(
  value,
  fallback = 0
) {
  const parsed =
    Number(value);

  return Number.isFinite(
    parsed
  )
    ? parsed
    : fallback;
}

function roundMoney(
  value
) {
  return Number(
    safeNumber(
      value
    ).toFixed(2)
  );
}

function normalizeTaxMode(
  value
) {
  const normalized =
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
      normalized
    )
  ) {
    return normalized;
  }

  return "cgst_sgst";
}

function normalizeSource(
  value
) {
  const normalized =
    String(
      value || ""
    )
      .trim()
      .toLowerCase();

  if (
    [
      "manual",
      "demo",
      "recurring",
      "scanner"
    ].includes(
      normalized
    )
  ) {
    return normalized;
  }

  return "manual";
}

function normalizeTemplate(
  value
) {
  const normalized =
    String(
      value || ""
    )
      .trim()
      .toLowerCase();

  if (
    [
      "classic",
      "minimal",
      "modern",
      "gst"
    ].includes(
      normalized
    )
  ) {
    return normalized;
  }

  return "classic";
}

function normalizePaymentMethod(
  value
) {
  const normalized =
    String(
      value ||
      "other"
    )
      .trim()
      .toLowerCase();

  const allowed = [
    "cash",
    "bank_transfer",
    "upi",
    "card",
    "cheque",
    "other"
  ];

  return allowed.includes(
    normalized
  )
    ? normalized
    : null;
}

/* =========================================
   INVOICE NUMBER HELPERS
========================================= */

async function getNextInvoiceNumber(
  companyId
) {
  const invoices =
    await Invoice.find({
      companyId,

      invoiceNumber: {
        $regex:
          /^INV-\d+$/
      }
    })
      .select(
        "invoiceNumber"
      )
      .lean();

  let highestNumber =
    0;

  for (
    const invoice
    of invoices
  ) {
    const match =
      String(
        invoice.invoiceNumber ||
        ""
      ).match(
        /^INV-(\d+)$/
      );

    if (!match) {
      continue;
    }

    const number =
      Number(
        match[1]
      );

    if (
      Number.isFinite(
        number
      ) &&
      number >
        highestNumber
    ) {
      highestNumber =
        number;
    }
  }

  const nextNumber =
    highestNumber +
    1;

  return `INV-${String(
    nextNumber
  ).padStart(
    3,
    "0"
  )}`;
}

/* =========================================
   NORMALIZE INVOICE ITEMS
========================================= */

function normalizeItems({
  items,
  template,
  gstDetails
}) {
  const taxMode =
    normalizeTaxMode(
      gstDetails?.taxMode
    );

  return items.map(
    item => {
      const description =
        String(
          item?.description ||
          ""
        ).trim();

      const category =
        String(
          item?.category ||
          categorize(
            description
          ) ||
          "Other"
        ).trim();

      const hsnSac =
        String(
          item?.hsnSac ||
          ""
        ).trim();

      const quantity =
        safeNumber(
          item?.quantity,
          1
        );

      const unitPrice =
        safeNumber(
          item?.unitPrice,
          0
        );

      let taxPercent =
        safeNumber(
          item?.taxPercent,
          0
        );

      const taxableValue =
        roundMoney(
          quantity *
          unitPrice
        );

      let cgstPercent =
        safeNumber(
          item?.cgstPercent,
          0
        );

      let sgstPercent =
        safeNumber(
          item?.sgstPercent,
          0
        );

      let igstPercent =
        safeNumber(
          item?.igstPercent,
          0
        );

      if (
        template ===
        "gst"
      ) {
        if (
          taxMode ===
          "cgst_sgst"
        ) {
          if (
            cgstPercent === 0 &&
            sgstPercent === 0 &&
            taxPercent > 0
          ) {
            cgstPercent =
              taxPercent /
              2;

            sgstPercent =
              taxPercent /
              2;
          }

          taxPercent =
            cgstPercent +
            sgstPercent;

          igstPercent =
            0;
        }

        if (
          taxMode ===
          "igst"
        ) {
          if (
            igstPercent === 0 &&
            taxPercent > 0
          ) {
            igstPercent =
              taxPercent;
          }

          taxPercent =
            igstPercent;

          cgstPercent =
            0;

          sgstPercent =
            0;
        }

        if (
          taxMode ===
          "none"
        ) {
          taxPercent =
            0;

          cgstPercent =
            0;

          sgstPercent =
            0;

          igstPercent =
            0;
        }
      }

      const cgstAmount =
        roundMoney(
          taxableValue *
          (
            cgstPercent /
            100
          )
        );

      const sgstAmount =
        roundMoney(
          taxableValue *
          (
            sgstPercent /
            100
          )
        );

      const igstAmount =
        roundMoney(
          taxableValue *
          (
            igstPercent /
            100
          )
        );

      return {
        description,
        category,
        hsnSac,
        quantity,
        unitPrice,
        taxPercent,
        taxableValue,
        cgstPercent,
        cgstAmount,
        sgstPercent,
        sgstAmount,
        igstPercent,
        igstAmount
      };
    }
  );
}

/* =========================================
   BUILD GST TOTALS
========================================= */

function buildGstDetails({
  template,
  items,
  gstDetails
}) {
  const taxableTotal =
    roundMoney(
      items.reduce(
        (
          sum,
          item
        ) =>
          sum +
          safeNumber(
            item.taxableValue
          ),
        0
      )
    );

  const cgstTotal =
    roundMoney(
      items.reduce(
        (
          sum,
          item
        ) =>
          sum +
          safeNumber(
            item.cgstAmount
          ),
        0
      )
    );

  const sgstTotal =
    roundMoney(
      items.reduce(
        (
          sum,
          item
        ) =>
          sum +
          safeNumber(
            item.sgstAmount
          ),
        0
      )
    );

  const igstTotal =
    roundMoney(
      items.reduce(
        (
          sum,
          item
        ) =>
          sum +
          safeNumber(
            item.igstAmount
          ),
        0
      )
    );

  return {
    supplierName:
      String(
        gstDetails?.supplierName ||
        ""
      ).trim(),

    supplierAddress:
      String(
        gstDetails?.supplierAddress ||
        ""
      ).trim(),

    supplierGstin:
      String(
        gstDetails?.supplierGstin ||
        ""
      )
        .trim()
        .toUpperCase(),

    supplierState:
      String(
        gstDetails?.supplierState ||
        ""
      ).trim(),

    supplierStateCode:
      String(
        gstDetails?.supplierStateCode ||
        ""
      ).trim(),

    customerName:
      String(
        gstDetails?.customerName ||
        ""
      ).trim(),

    customerAddress:
      String(
        gstDetails?.customerAddress ||
        ""
      ).trim(),

    customerGstin:
      String(
        gstDetails?.customerGstin ||
        ""
      )
        .trim()
        .toUpperCase(),

    customerState:
      String(
        gstDetails?.customerState ||
        ""
      ).trim(),

    customerStateCode:
      String(
        gstDetails?.customerStateCode ||
        ""
      ).trim(),

    placeOfSupply:
      String(
        gstDetails?.placeOfSupply ||
        ""
      ).trim(),

    reverseCharge:
      Boolean(
        gstDetails?.reverseCharge
      ),

    taxMode:
      normalizeTaxMode(
        gstDetails?.taxMode
      ),

    taxableTotal,
    cgstTotal,
    sgstTotal,
    igstTotal
  };
}

/* =========================================
   GET ALL INVOICES
========================================= */

router.get(
  "/",

  allowRoles(
    "accountant",
    "staff"
  ),

  async (
    req,
    res
  ) => {
    try {
      const query = {
        companyId:
          req.user.companyId
      };

      const {
        status,
        customerId,
        minAmount,
        maxAmount,
        startDate,
        endDate,
        search,
        template,
        source
      } =
        req.query;

      if (status) {
        query.status =
          status;
      }

      if (customerId) {
        query.customerId =
          customerId;
      }

      if (template) {
        query.template =
          normalizeTemplate(
            template
          );
      }

      if (source) {
        query.source =
          normalizeSource(
            source
          );
      }

      if (
        minAmount ||
        maxAmount
      ) {
        query.grandTotal =
          {};

        if (minAmount) {
          query.grandTotal.$gte =
            Number(
              minAmount
            );
        }

        if (maxAmount) {
          query.grandTotal.$lte =
            Number(
              maxAmount
            );
        }
      }

      if (
        startDate ||
        endDate
      ) {
        query.issueDate =
          {};

        if (startDate) {
          query.issueDate.$gte =
            new Date(
              startDate
            );
        }

        if (endDate) {
          const finalEndDate =
            new Date(
              endDate
            );

          finalEndDate.setHours(
            23,
            59,
            59,
            999
          );

          query.issueDate.$lte =
            finalEndDate;
        }
      }

      if (search) {
        query.invoiceNumber = {
          $regex:
            search,

          $options:
            "i"
        };
      }

      const invoices =
        await Invoice.find(
          query
        )
          .populate(
            "customerId"
          )
          .sort({
            createdAt:
              -1
          });

      return res.json(
        invoices
      );

    } catch (error) {
      console.error(
        "Get invoices error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to load invoices"
        });
    }
  }
);

/* =========================================
   OVERDUE PRIORITY LIST
========================================= */

router.get(
  "/overdue-priority/list",

  allowRoles(
    "accountant",
    "staff"
  ),

  async (
    req,
    res
  ) => {
    try {
      const now =
        new Date();

      const rows =
        await Invoice.find({
          companyId:
            req.user.companyId,

          status:
            "overdue"
        })
          .populate(
            "customerId",
            "name"
          )
          .lean();

      const ranked =
        rows
          .map(
            invoice => {
              const daysOverdue =
                Math.max(
                  0,

                  Math.floor(
                    (
                      now -
                      new Date(
                        invoice.dueDate
                      )
                    ) /
                    86400000
                  )
                );

              const balanceDue =
                safeNumber(
                  invoice.balanceDue,
                  invoice.grandTotal
                );

              const score =
                balanceDue *
                (
                  1 +
                  daysOverdue /
                  30
                );

              return {
                ...invoice,

                daysOverdue,

                priorityScore:
                  Number(
                    score.toFixed(
                      2
                    )
                  )
              };
            }
          )
          .sort(
            (
              a,
              b
            ) =>
              b.priorityScore -
              a.priorityScore
          );

      return res.json(
        ranked
      );

    } catch (error) {
      console.error(
        "Overdue priority error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to load overdue priority list"
        });
    }
  }
);

/* =========================================
   GET NEXT INVOICE NUMBER

   IMPORTANT:
   Keep this route BEFORE "/:id"
========================================= */

router.get(
  "/next-number",

  allowRoles(
    "accountant",
    "staff"
  ),

  async (
    req,
    res
  ) => {
    try {
      const invoiceNumber =
        await getNextInvoiceNumber(
          req.user.companyId
        );

      return res.json({
        invoiceNumber
      });

    } catch (error) {
      console.error(
        "Next invoice number error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to generate next invoice number"
        });
    }
  }
);

/* =========================================
   GET SINGLE INVOICE
========================================= */

router.get(
  "/:id",

  allowRoles(
    "accountant",
    "staff"
  ),

  async (
    req,
    res
  ) => {
    try {
      const invoice =
        await Invoice.findOne({
          _id:
            req.params.id,

          companyId:
            req.user.companyId
        })
          .populate(
            "customerId"
          );

      if (!invoice) {
        return res
          .status(404)
          .json({
            message:
              "Invoice not found"
          });
      }

      return res.json(
        invoice
      );

    } catch (error) {
      console.error(
        "Get single invoice error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to load invoice"
        });
    }
  }
);

/* =========================================
   CREATE INVOICE
========================================= */

router.post(
  "/",

  allowRoles(
    "accountant",
    "staff"
  ),

  async (
    req,
    res
  ) => {
    try {
      let {
        customerId,
        issueDate,
        dueDate,
        items = [],
        notes,
        template,
        source,
        gstDetails
      } =
        req.body || {};

      if (!customerId) {
        return res
          .status(400)
          .json({
            message:
              "Customer is required"
          });
      }

      if (!dueDate) {
        return res
          .status(400)
          .json({
            message:
              "Due date is required"
          });
      }

      if (
        !Array.isArray(
          items
        ) ||
        items.length ===
          0
      ) {
        return res
          .status(400)
          .json({
            message:
              "At least one invoice item is required"
          });
      }

      const customer =
        await Customer.findOne({
          _id:
            customerId,

          companyId:
            req.user.companyId
        });

      if (!customer) {
        return res
          .status(404)
          .json({
            message:
              "Customer not found"
          });
      }

      const company =
        await Company.findById(
          req.user.companyId
        );

      if (!company) {
        return res
          .status(404)
          .json({
            message:
              "Company not found"
          });
      }

      const selectedTemplate =
        normalizeTemplate(
          template ||
          company.settings
            ?.defaultTemplate ||
          "classic"
        );

      items =
        normalizeItems({
          items,

          template:
            selectedTemplate,

          gstDetails:
            gstDetails ||
            {}
        });

      const invalidItem =
        items.some(
          item =>
            !item.description ||
            item.quantity <=
              0 ||
            item.unitPrice <
              0 ||
            item.taxPercent <
              0
        );

      if (invalidItem) {
        return res
          .status(400)
          .json({
            message:
              "Invalid invoice item"
          });
      }

      const totals =
        calculateInvoice(
          items
        );

      const normalizedGstDetails =
        buildGstDetails({
          template:
            selectedTemplate,

          items,

          gstDetails:
            gstDetails ||
            {}
        });

      const finalIssueDate =
        issueDate
          ? new Date(
              issueDate
            )
          : new Date();

      if (
        Number.isNaN(
          finalIssueDate.getTime()
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Invalid issue date"
          });
      }

      const finalDueDate =
        new Date(
          dueDate
        );

      if (
        Number.isNaN(
          finalDueDate.getTime()
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Invalid due date"
          });
      }

      const duplicateStart =
        new Date(
          finalIssueDate.getTime() -
          7 *
          86400000
        );

      const duplicateEnd =
        new Date(
          finalIssueDate.getTime() +
          7 *
          86400000
        );

      const duplicate =
        await Invoice.findOne({
          companyId:
            req.user.companyId,

          customerId,

          grandTotal:
            totals.grandTotal,

          issueDate: {
            $gte:
              duplicateStart,

            $lte:
              duplicateEnd
          }
        });

      const invoiceNumber =
        await getNextInvoiceNumber(
          req.user.companyId
        );

      const invoice =
        await Invoice.create({
          companyId:
            req.user.companyId,

          customerId,

          invoiceNumber,

          issueDate:
            finalIssueDate,

          dueDate:
            finalDueDate,

          items,

          notes:
            String(
              notes ||
              ""
            ).trim(),

          template:
            selectedTemplate,

          source:
            normalizeSource(
              source
            ),

          gstDetails:
            normalizedGstDetails,

          ...totals,

          reminders:
            defaultReminders(
              finalDueDate
            ),

          publicToken:
            publicToken(),

          duplicateOf:
            duplicate?._id ||
            null
        });

      if (duplicate) {
        await notify(
          req.user.companyId,

          "Possible duplicate invoice",

          `${invoiceNumber} resembles ${duplicate.invoiceNumber}`,

          {
            type:
              "warning",

            entityType:
              "Invoice",

            entityId:
              String(
                invoice._id
              )
          }
        );
      }

      await audit(
        req,

        "invoice.create",

        "Invoice",

        invoice._id,

        {
          duplicate:
            Boolean(
              duplicate
            ),

          template:
            selectedTemplate,

          source:
            normalizeSource(
              source
            )
        }
      );

      const populatedInvoice =
        await Invoice.findById(
          invoice._id
        )
          .populate(
            "customerId"
          );

      return res
        .status(201)
        .json(
          populatedInvoice ||
          invoice
        );

    } catch (error) {
      console.error(
        "Create invoice error:",
        error
      );

      return res
        .status(400)
        .json({
          message:
            error.message ||
            "Unable to create invoice"
        });
    }
  }
);

/* =========================================
   GET INVOICE PAYMENTS
========================================= */

router.get(
  "/:id/payments",

  allowRoles(
    "accountant",
    "staff"
  ),

  async (
    req,
    res
  ) => {
    try {
      const invoice =
        await Invoice.findOne({
          _id:
            req.params.id,

          companyId:
            req.user.companyId
        });

      if (!invoice) {
        return res
          .status(404)
          .json({
            message:
              "Invoice not found"
          });
      }

      return res.json({
        invoiceId:
          invoice._id,

        invoiceNumber:
          invoice.invoiceNumber,

        grandTotal:
          roundMoney(
            invoice.grandTotal
          ),

        amountPaid:
          roundMoney(
            invoice.amountPaid
          ),

        balanceDue:
          roundMoney(
            invoice.balanceDue
          ),

        status:
          invoice.status,

        payments:
          Array.isArray(
            invoice.payments
          )
            ? invoice.payments
            : []
      });

    } catch (error) {
      console.error(
        "Get invoice payments error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to load invoice payments"
        });
    }
  }
);

/* =========================================
   RECORD PAYMENT
========================================= */

router.post(
  "/:id/payments",

  allowRoles(
    "accountant",
    "staff"
  ),

  async (
    req,
    res
  ) => {
    try {
      const {
        amount,
        paymentDate,
        method,
        reference,
        notes
      } =
        req.body ||
        {};

      const invoice =
        await Invoice.findOne({
          _id:
            req.params.id,

          companyId:
            req.user.companyId
        });

      if (!invoice) {
        return res
          .status(404)
          .json({
            message:
              "Invoice not found"
          });
      }

      if (
        invoice.status ===
        "cancelled"
      ) {
        return res
          .status(400)
          .json({
            message:
              "Cannot record payment for a cancelled invoice"
          });
      }

      const paymentAmount =
        roundMoney(
          amount
        );

      if (
        !Number.isFinite(
          Number(
            amount
          )
        ) ||
        paymentAmount <=
          0
      ) {
        return res
          .status(400)
          .json({
            message:
              "Payment amount must be greater than zero"
          });
      }

      const normalizedMethod =
        normalizePaymentMethod(
          method
        );

      if (
        !normalizedMethod
      ) {
        return res
          .status(400)
          .json({
            message:
              "Invalid payment method"
          });
      }

      const finalPaymentDate =
        paymentDate
          ? new Date(
              paymentDate
            )
          : new Date();

      if (
        Number.isNaN(
          finalPaymentDate.getTime()
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Invalid payment date"
          });
      }

      const existingPayments =
        Array.isArray(
          invoice.payments
        )
          ? invoice.payments
          : [];

      const currentPaid =
        roundMoney(
          existingPayments.reduce(
            (
              sum,
              payment
            ) =>
              sum +
              safeNumber(
                payment.amount
              ),
            0
          )
        );

      const grandTotal =
        roundMoney(
          invoice.grandTotal
        );

      if (
        invoice.status ===
          "paid" &&
        existingPayments.length ===
          0
      ) {
        return res
          .status(400)
          .json({
            message:
              "This invoice is already marked as fully paid"
          });
      }

      const balanceBefore =
        roundMoney(
          Math.max(
            grandTotal -
            currentPaid,
            0
          )
        );

      if (
        balanceBefore <=
        0
      ) {
        return res
          .status(400)
          .json({
            message:
              "This invoice has no outstanding balance"
          });
      }

      if (
        paymentAmount >
        balanceBefore
      ) {
        return res
          .status(400)
          .json({
            message:
              `Payment cannot exceed the outstanding balance of ₹${balanceBefore.toLocaleString(
                "en-IN",
                {
                  minimumFractionDigits:
                    2,

                  maximumFractionDigits:
                    2
                }
              )}`
          });
      }

      invoice.payments.push({
        amount:
          paymentAmount,

        paymentDate:
          finalPaymentDate,

        method:
          normalizedMethod,

        reference:
          String(
            reference ||
            ""
          ).trim(),

        notes:
          String(
            notes ||
            ""
          ).trim()
      });

      await invoice.save();

      if (
        invoice.status ===
        "paid" &&
        Array.isArray(
          invoice.reminders
        )
      ) {
        invoice.reminders.forEach(
          reminder => {
            if (
              reminder.status ===
              "pending"
            ) {
              reminder.status =
                "cancelled";
            }
          }
        );

        await invoice.save();
      }

      const latestPayment =
        invoice.payments[
          invoice.payments.length -
          1
        ];

      await audit(
        req,

        "invoice.payment.record",

        "Invoice",

        invoice._id,

        {
          paymentId:
            latestPayment?._id,

          amount:
            paymentAmount,

          method:
            normalizedMethod,

          reference:
            String(
              reference ||
              ""
            ).trim(),

          amountPaid:
            invoice.amountPaid,

          balanceDue:
            invoice.balanceDue,

          status:
            invoice.status
        }
      );

      await notify(
        req.user.companyId,

        invoice.status ===
          "paid"
          ? "Invoice paid"
          : "Payment received",

        invoice.status ===
          "paid"
          ? `${invoice.invoiceNumber} has been paid in full`
          : `₹${paymentAmount.toLocaleString(
              "en-IN"
            )} received for ${invoice.invoiceNumber}`,

        {
          type:
            "success",

          entityType:
            "Invoice",

          entityId:
            String(
              invoice._id
            )
        }
      );

      const updatedInvoice =
        await Invoice.findById(
          invoice._id
        )
          .populate(
            "customerId"
          );

      return res
        .status(201)
        .json({
          success:
            true,

          message:
            invoice.status ===
              "paid"
              ? "Payment recorded. Invoice is fully paid."
              : "Payment recorded successfully.",

          payment:
            latestPayment,

          invoice:
            updatedInvoice ||
            invoice
        });

    } catch (error) {
      console.error(
        "Record invoice payment error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to record payment"
        });
    }
  }
);

/* =========================================
   REVERSE / DELETE PAYMENT
========================================= */

router.delete(
  "/:id/payments/:paymentId",

  allowRoles(
    "accountant"
  ),

  async (
    req,
    res
  ) => {
    try {
      const invoice =
        await Invoice.findOne({
          _id:
            req.params.id,

          companyId:
            req.user.companyId
        });

      if (!invoice) {
        return res
          .status(404)
          .json({
            message:
              "Invoice not found"
          });
      }

      const payment =
        invoice.payments.id(
          req.params.paymentId
        );

      if (!payment) {
        return res
          .status(404)
          .json({
            message:
              "Payment not found"
          });
      }

      const removedPayment = {
        paymentId:
          payment._id,

        amount:
          payment.amount,

        paymentDate:
          payment.paymentDate,

        method:
          payment.method,

        reference:
          payment.reference
      };

      payment.deleteOne();

      const remainingPaid =
        invoice.payments.reduce(
          (
            sum,
            item
          ) =>
            sum +
            safeNumber(
              item.amount
            ),
          0
        );

      const grandTotal =
        safeNumber(
          invoice.grandTotal
        );

      if (
        remainingPaid <
        grandTotal
      ) {
        const dueDate =
          new Date(
            invoice.dueDate
          );

        const now =
          new Date();

        if (
          !Number.isNaN(
            dueDate.getTime()
          ) &&
          dueDate <
          now
        ) {
          invoice.status =
            "overdue";

        } else {
          invoice.status =
            "sent";
        }

        invoice.paidAt =
          null;

        invoice.paidDate =
          null;
      }

      await invoice.save();

      await audit(
        req,

        "invoice.payment.reverse",

        "Invoice",

        invoice._id,

        removedPayment
      );

      const updatedInvoice =
        await Invoice.findById(
          invoice._id
        )
          .populate(
            "customerId"
          );

      return res.json({
        success:
          true,

        message:
          "Payment reversed successfully",

        invoice:
          updatedInvoice ||
          invoice
      });

    } catch (error) {
      console.error(
        "Reverse invoice payment error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to reverse payment"
        });
    }
  }
);

/* =========================================
   CHANGE INVOICE STATUS
========================================= */

router.patch(
  "/:id/status",

  allowRoles(
    "accountant",
    "staff"
  ),

  async (
    req,
    res
  ) => {
    try {
      const allowedStatuses = [
        "draft",
        "sent",
        "paid",
        "overdue",
        "cancelled"
      ];

      const status =
        String(
          req.body.status ||
          ""
        )
          .trim()
          .toLowerCase();

      if (
        !allowedStatuses.includes(
          status
        )
      ) {
        return res
          .status(400)
          .json({
            message:
              "Invalid invoice status"
          });
      }

      const invoice =
        await Invoice.findOne({
          _id:
            req.params.id,

          companyId:
            req.user.companyId
        });

      if (!invoice) {
        return res
          .status(404)
          .json({
            message:
              "Invoice not found"
          });
      }

      invoice.status =
        status;

      if (
        status ===
        "paid"
      ) {
        invoice.paidAt =
          new Date();

        invoice.paidDate =
          new Date();
      } else {
        invoice.paidAt =
          null;

        invoice.paidDate =
          null;
      }

      if (
        status ===
        "paid" &&
        Array.isArray(
          invoice.reminders
        )
      ) {
        invoice.reminders.forEach(
          reminder => {
            if (
              reminder.status ===
              "pending"
            ) {
              reminder.status =
                "cancelled";
            }
          }
        );
      }

      await invoice.save();

      await audit(
        req,

        "invoice.status",

        "Invoice",

        invoice._id,

        {
          status:
            invoice.status
        }
      );

      return res.json(
        invoice
      );

    } catch (error) {
      console.error(
        "Update invoice status error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to update invoice status"
        });
    }
  }
);

/* =========================================
   GENERATE PDF
========================================= */

router.post(
  "/:id/generate-pdf",

  allowRoles(
    "accountant",
    "staff"
  ),

  async (
    req,
    res
  ) => {
    try {
      const invoice =
        await Invoice.findOne({
          _id:
            req.params.id,

          companyId:
            req.user.companyId
        });

      if (!invoice) {
        return res
          .status(404)
          .json({
            message:
              "Invoice not found"
          });
      }

      const [
        company,
        customer
      ] =
        await Promise.all([
          Company.findById(
            req.user.companyId
          ),

          Customer.findById(
            invoice.customerId
          )
        ]);

      if (!company) {
        return res
          .status(404)
          .json({
            message:
              "Company not found"
          });
      }

      if (!customer) {
        return res
          .status(404)
          .json({
            message:
              "Customer not found"
          });
      }

      const frontendUrl =
        process.env
          .PUBLIC_APP_URL ||
        process.env
          .FRONTEND_URL;

      if (!frontendUrl) {
        return res
          .status(500)
          .json({
            message:
              "Public frontend URL is not configured"
          });
      }

      const publicUrl =
        `${frontendUrl}/public/invoice/${invoice.publicToken}`;

      const buffer =
        await buildInvoicePdf({
          company,
          customer,
          invoice,
          publicUrl
        });

      if (
        process.env
          .R2_BUCKET
      ) {
        const key =
          `invoices/${req.user.companyId}/${invoice.invoiceNumber}.pdf`;

        invoice.pdfUrl =
          await uploadPdf(
            buffer,
            key
          );

        await invoice.save();

        await audit(
          req,
          "invoice.pdf",
          "Invoice",
          invoice._id
        );

        return res.json({
          pdfUrl:
            invoice.pdfUrl,

          publicUrl
        });
      }

      res.setHeader(
        "Content-Type",
        "application/pdf"
      );

      res.setHeader(
        "Content-Disposition",
        `inline; filename="${invoice.invoiceNumber}.pdf"`
      );

      return res.send(
        buffer
      );

    } catch (error) {
      console.error(
        "Generate invoice PDF error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to generate invoice PDF"
        });
    }
  }
);

/* =========================================
   SEND INVOICE
========================================= */

router.post(
  "/:id/send",

  allowRoles(
    "accountant",
    "staff"
  ),

  async (
    req,
    res
  ) => {
    try {
      const invoice =
        await Invoice.findOne({
          _id:
            req.params.id,

          companyId:
            req.user.companyId
        });

      if (!invoice) {
        return res
          .status(404)
          .json({
            message:
              "Invoice not found"
          });
      }

      const [
        company,
        customer
      ] =
        await Promise.all([
          Company.findById(
            req.user.companyId
          ),

          Customer.findById(
            invoice.customerId
          )
        ]);

      if (!company) {
        return res
          .status(404)
          .json({
            message:
              "Company not found"
          });
      }

      if (
        !customer?.email
      ) {
        return res
          .status(400)
          .json({
            message:
              "Customer email missing"
          });
      }

      const frontendUrl =
        process.env
          .PUBLIC_APP_URL ||
        process.env
          .FRONTEND_URL;

      if (!frontendUrl) {
        return res
          .status(500)
          .json({
            message:
              "Public frontend URL is not configured"
          });
      }

      const publicUrl =
        `${frontendUrl}/public/invoice/${invoice.publicToken}`;

      await sendEmail({
        to:
          customer.email,

        subject:
          `${
            invoice.template ===
            "gst"
              ? "GST Invoice"
              : "Invoice"
          } ${invoice.invoiceNumber} from ${company.name}`,

        html:
          `
            <p>
              Hello ${customer.name},
            </p>

            <p>
              ${
                invoice.template ===
                "gst"
                  ? "GST Invoice"
                  : "Invoice"
              }
              <b>${invoice.invoiceNumber}</b>
              total
              <b>₹${invoice.grandTotal}</b>
              is due
              ${new Date(
                invoice.dueDate
              ).toLocaleDateString()}.
            </p>

            <p>
              <a href="${publicUrl}">
                View invoice
              </a>
            </p>

            <p>
              ${company.name}
            </p>
          `
      });

      if (
        invoice.status !==
        "paid"
      ) {
        invoice.status =
          "sent";
      }

      await invoice.save();

      await audit(
        req,

        "invoice.send",

        "Invoice",

        invoice._id,

        {
          to:
            customer.email
        }
      );

      return res.json({
        success:
          true,

        status:
          invoice.status,

        publicUrl
      });

    } catch (error) {
      console.error(
        "Send invoice error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to send invoice"
        });
    }
  }
);

export default router;