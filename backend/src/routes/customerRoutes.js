import express from "express";

import Customer from "../models/Customer.js";
import Invoice from "../models/Invoice.js";
import Company from "../models/Company.js";

import {
  auth,
  allowRoles
} from "../middleware/auth.js";

import {
  audit
} from "../services/auditService.js";

import {
  customerPaymentHistory
} from "../services/financialService.js";

import {
  buildCustomerLedgerPdf
} from "../services/ledgerPdfService.js";

const router =
  express.Router();

/* =========================================
   ALL CUSTOMER ROUTES REQUIRE LOGIN
========================================= */

router.use(
  auth
);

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

function roundMoney(
  value
) {
  return Number(
    safeNumber(
      value
    ).toFixed(
      2
    )
  );
}

function validDate(
  value
) {
  if (!value) {
    return null;
  }

  const date =
    new Date(
      value
    );

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return null;
  }

  return date;
}

function safeFileName(
  value
) {
  return String(
    value ||
    "customer"
  )
    .trim()
    .replace(
      /[^a-zA-Z0-9-_]+/g,
      "-"
    )
    .replace(
      /-+/g,
      "-"
    )
    .replace(
      /^-|-$/g,
      ""
    ) ||
    "customer";
}

/* =========================================
   BUILD CUSTOMER LEDGER DATA

   IMPORTANT:

   Both:
   GET /:id/ledger
   and
   GET /:id/ledger/pdf

   use this SAME function.

   Therefore the PDF and screen always
   use exactly the same calculations.
========================================= */

async function buildCustomerLedgerData({
  companyId,
  customerId,
  startDateValue,
  endDateValue
}) {
  /* =====================================
     CUSTOMER
  ===================================== */

  const customer =
    await Customer.findOne({
      _id:
        customerId,

      companyId
    })
      .lean();

  if (!customer) {
    const error =
      new Error(
        "Customer not found"
      );

    error.statusCode =
      404;

    throw error;
  }

  /* =====================================
     DATE FILTER
  ===================================== */

  const startDate =
    validDate(
      startDateValue
    );

  const endDate =
    validDate(
      endDateValue
    );

  if (
    startDateValue &&
    !startDate
  ) {
    const error =
      new Error(
        "Invalid start date"
      );

    error.statusCode =
      400;

    throw error;
  }

  if (
    endDateValue &&
    !endDate
  ) {
    const error =
      new Error(
        "Invalid end date"
      );

    error.statusCode =
      400;

    throw error;
  }

  /*
    Start date = beginning of that day.
  */

  if (startDate) {
    startDate.setHours(
      0,
      0,
      0,
      0
    );
  }

  /*
    End date = end of that day.
  */

  if (endDate) {
    endDate.setHours(
      23,
      59,
      59,
      999
    );
  }

  if (
    startDate &&
    endDate &&
    startDate >
      endDate
  ) {
    const error =
      new Error(
        "Start date cannot be after end date"
      );

    error.statusCode =
      400;

    throw error;
  }

  /* =====================================
     LOAD ALL CUSTOMER INVOICES

     We intentionally load invoices before
     startDate too because they are required
     for calculating Opening Balance.
  ===================================== */

  const invoices =
    await Invoice.find({
      companyId,

      customerId:
        customer._id,

      status: {
        $ne:
          "cancelled"
      }
    })
      .sort({
        issueDate:
          1,

        createdAt:
          1
      })
      .lean();

  /* =====================================
     ALL TRANSACTIONS
  ===================================== */

  const allTransactions =
    [];

  for (
    const invoice
    of invoices
  ) {
    const invoiceDate =
      validDate(
        invoice.issueDate
      ) ||
      validDate(
        invoice.createdAt
      ) ||
      new Date();

    const grandTotal =
      roundMoney(
        invoice.grandTotal
      );

    /* ===================================
       INVOICE = DEBIT
    =================================== */

    allTransactions.push({
      id:
        `invoice-${invoice._id}`,

      date:
        invoiceDate,

      type:
        invoice.template ===
        "gst"
          ? "gst_invoice"
          : "invoice",

      typeLabel:
        invoice.template ===
        "gst"
          ? "GST Invoice"
          : "Invoice",

      invoiceId:
        invoice._id,

      invoiceNumber:
        invoice.invoiceNumber,

      reference:
        invoice.invoiceNumber,

      description:
        invoice.template ===
        "gst"
          ? `GST Invoice ${invoice.invoiceNumber}`
          : `Invoice ${invoice.invoiceNumber}`,

      template:
        invoice.template,

      status:
        invoice.status,

      debit:
        grandTotal,

      credit:
        0,

      taxableAmount:
        invoice.template ===
        "gst"
          ? roundMoney(
              invoice.gstDetails
                ?.taxableTotal
            )
          : roundMoney(
              invoice.subtotal
            ),

      taxAmount:
        roundMoney(
          invoice.taxTotal
        ),

      cgst:
        roundMoney(
          invoice.gstDetails
            ?.cgstTotal
        ),

      sgst:
        roundMoney(
          invoice.gstDetails
            ?.sgstTotal
        ),

      igst:
        roundMoney(
          invoice.gstDetails
            ?.igstTotal
        ),

      paymentMethod:
        "",

      paymentReference:
        ""
    });

    /* ===================================
       PAYMENT RECORDS
    =================================== */

    const payments =
      Array.isArray(
        invoice.payments
      )
        ? invoice.payments
        : [];

    if (
      payments.length >
      0
    ) {
      for (
        const payment
        of payments
      ) {
        const paymentDate =
          validDate(
            payment.paymentDate
          ) ||
          validDate(
            payment.createdAt
          ) ||
          invoiceDate;

        const amount =
          roundMoney(
            payment.amount
          );

        if (
          amount <=
          0
        ) {
          continue;
        }

        allTransactions.push({
          id:
            `payment-${
              payment._id ||
              `${invoice._id}-${paymentDate.getTime()}`
            }`,

          date:
            paymentDate,

          type:
            "payment",

          typeLabel:
            "Payment",

          invoiceId:
            invoice._id,

          invoiceNumber:
            invoice.invoiceNumber,

          reference:
            payment.reference ||
            invoice.invoiceNumber,

          description:
            `Payment received for ${invoice.invoiceNumber}`,

          template:
            invoice.template,

          status:
            invoice.status,

          debit:
            0,

          credit:
            amount,

          taxableAmount:
            0,

          taxAmount:
            0,

          cgst:
            0,

          sgst:
            0,

          igst:
            0,

          paymentMethod:
            payment.method ||
            "other",

          paymentReference:
            payment.reference ||
            "",

          notes:
            payment.notes ||
            ""
        });
      }
    }

    /* ===================================
       OLD / LEGACY PAID INVOICES

       Older invoices may already have
       status = paid but no payments array.

       We add a virtual payment so old
       invoices show zero outstanding.
    =================================== */

    if (
      invoice.status ===
        "paid" &&
      payments.length ===
        0 &&
      grandTotal >
        0
    ) {
      const paymentDate =
        validDate(
          invoice.paidDate
        ) ||
        validDate(
          invoice.paidAt
        ) ||
        invoiceDate;

      allTransactions.push({
        id:
          `legacy-payment-${invoice._id}`,

        date:
          paymentDate,

        type:
          "payment",

        typeLabel:
          "Payment",

        invoiceId:
          invoice._id,

        invoiceNumber:
          invoice.invoiceNumber,

        reference:
          invoice.invoiceNumber,

        description:
          `Payment received for ${invoice.invoiceNumber}`,

        template:
          invoice.template,

        status:
          invoice.status,

        debit:
          0,

        credit:
          grandTotal,

        taxableAmount:
          0,

        taxAmount:
          0,

        cgst:
          0,

        sgst:
          0,

        igst:
          0,

        paymentMethod:
          "other",

        paymentReference:
          "",

        legacy:
          true
      });
    }
  }

  /* =====================================
     SORT TRANSACTIONS
  ===================================== */

  allTransactions.sort(
    (
      a,
      b
    ) => {
      const dateDifference =
        new Date(
          a.date
        ).getTime() -
        new Date(
          b.date
        ).getTime();

      if (
        dateDifference !==
        0
      ) {
        return dateDifference;
      }

      /*
        Same date:
        invoice first,
        payment second.
      */

      if (
        a.type !==
          "payment" &&
        b.type ===
          "payment"
      ) {
        return -1;
      }

      if (
        a.type ===
          "payment" &&
        b.type !==
          "payment"
      ) {
        return 1;
      }

      return 0;
    }
  );

  /* =====================================
     OPENING BALANCE
  ===================================== */

  let openingBalance =
    0;

  if (startDate) {
    for (
      const transaction
      of allTransactions
    ) {
      const transactionDate =
        new Date(
          transaction.date
        );

      if (
        transactionDate <
        startDate
      ) {
        openingBalance +=
          roundMoney(
            transaction.debit
          );

        openingBalance -=
          roundMoney(
            transaction.credit
          );
      }
    }
  }

  openingBalance =
    roundMoney(
      openingBalance
    );

  /* =====================================
     FILTER REQUESTED DATE PERIOD
  ===================================== */

  const filteredTransactions =
    allTransactions.filter(
      transaction => {
        const transactionDate =
          new Date(
            transaction.date
          );

        if (
          startDate &&
          transactionDate <
            startDate
        ) {
          return false;
        }

        if (
          endDate &&
          transactionDate >
            endDate
        ) {
          return false;
        }

        return true;
      }
    );

  /* =====================================
     RUNNING BALANCE
  ===================================== */

  let runningBalance =
    openingBalance;

  let totalDebit =
    0;

  let totalCredit =
    0;

  const ledgerTransactions =
    filteredTransactions.map(
      transaction => {
        const debit =
          roundMoney(
            transaction.debit
          );

        const credit =
          roundMoney(
            transaction.credit
          );

        totalDebit +=
          debit;

        totalCredit +=
          credit;

        runningBalance =
          roundMoney(
            runningBalance +
            debit -
            credit
          );

        return {
          ...transaction,

          date:
            new Date(
              transaction.date
            ),

          debit,

          credit,

          balance:
            runningBalance
        };
      }
    );

  totalDebit =
    roundMoney(
      totalDebit
    );

  totalCredit =
    roundMoney(
      totalCredit
    );

  const closingBalance =
    roundMoney(
      openingBalance +
      totalDebit -
      totalCredit
    );

  /* =====================================
     GST SUMMARY
  ===================================== */

  const gstSummary =
    filteredTransactions
      .filter(
        transaction =>
          transaction.type ===
          "gst_invoice"
      )
      .reduce(
        (
          summary,
          transaction
        ) => {
          summary.taxableAmount +=
            roundMoney(
              transaction.taxableAmount
            );

          summary.cgst +=
            roundMoney(
              transaction.cgst
            );

          summary.sgst +=
            roundMoney(
              transaction.sgst
            );

          summary.igst +=
            roundMoney(
              transaction.igst
            );

          summary.total +=
            roundMoney(
              transaction.debit
            );

          return summary;
        },
        {
          taxableAmount:
            0,

          cgst:
            0,

          sgst:
            0,

          igst:
            0,

          total:
            0
        }
      );

  gstSummary.taxableAmount =
    roundMoney(
      gstSummary.taxableAmount
    );

  gstSummary.cgst =
    roundMoney(
      gstSummary.cgst
    );

  gstSummary.sgst =
    roundMoney(
      gstSummary.sgst
    );

  gstSummary.igst =
    roundMoney(
      gstSummary.igst
    );

  gstSummary.total =
    roundMoney(
      gstSummary.total
    );

  /* =====================================
     FINAL LEDGER OBJECT
  ===================================== */

  return {
    customer: {
      _id:
        customer._id,

      name:
        customer.name,

      email:
        customer.email ||
        "",

      phone:
        customer.phone ||
        "",

      address:
        customer.address ||
        "",

      gstin:
        customer.gstin ||
        ""
    },

    period: {
      startDate:
        startDate ||
        null,

      endDate:
        endDate ||
        null
    },

    summary: {
      openingBalance,

      totalDebit,

      totalCredit,

      closingBalance,

      transactionCount:
        ledgerTransactions.length
    },

    gstSummary,

    transactions:
      ledgerTransactions
  };
}

/* =========================================
   GET ALL CUSTOMERS
========================================= */

router.get(
  "/",

  allowRoles(
    "accountant",
    "sales"
  ),

  async (
    req,
    res
  ) => {
    try {
      const customers =
        await Customer.find({
          companyId:
            req.user.companyId
        })
          .sort({
            createdAt:
              -1
          });

      return res.json(
        customers
      );

    } catch (error) {
      console.error(
        "Get customers error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to load customers"
        });
    }
  }
);

/* =========================================
   CUSTOMER LEDGER PDF

   EXAMPLE:

   /api/customers/123/ledger/pdf

   With filters:

   /api/customers/123/ledger/pdf
   ?startDate=2026-04-01
   &endDate=2027-03-31

   IMPORTANT:

   PDF uses the SAME date filtering and
   opening/closing balance calculations
   as the ledger screen.
========================================= */

router.get(
  "/:id/ledger/pdf",

  allowRoles(
    "accountant",
    "sales"
  ),

  async (
    req,
    res
  ) => {
    try {
      /* =====================================
         BUILD FILTERED LEDGER
      ===================================== */

      const ledger =
        await buildCustomerLedgerData({
          companyId:
            req.user.companyId,

          customerId:
            req.params.id,

          startDateValue:
            req.query.startDate,

          endDateValue:
            req.query.endDate
        });

      /* =====================================
         COMPANY
      ===================================== */

      const company =
        await Company.findById(
          req.user.companyId
        )
          .lean();

      if (!company) {
        return res
          .status(404)
          .json({
            message:
              "Company not found"
          });
      }

      /* =====================================
         CREATE PDF
      ===================================== */

      const pdfBuffer =
        await buildCustomerLedgerPdf({
          company,

          customer:
            ledger.customer,

          ledger
        });

      /* =====================================
         FILE NAME
      ===================================== */

      const customerName =
        safeFileName(
          ledger.customer
            ?.name
        );

      const fromText =
        req.query.startDate
          ? `-${req.query.startDate}`
          : "";

      const toText =
        req.query.endDate
          ? `-to-${req.query.endDate}`
          : "";

      const fileName =
        `${customerName}-ledger${fromText}${toText}.pdf`;

      /* =====================================
         DOWNLOAD
      ===================================== */

      res.setHeader(
        "Content-Type",
        "application/pdf"
      );

      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${fileName}"`
      );

      res.setHeader(
        "Content-Length",
        pdfBuffer.length
      );

      return res.send(
        pdfBuffer
      );

    } catch (error) {
      console.error(
        "Customer ledger PDF error:",
        error
      );

      return res
        .status(
          error.statusCode ||
          500
        )
        .json({
          message:
            error.message ||
            "Unable to generate customer ledger PDF"
        });
    }
  }
);

/* =========================================
   CUSTOMER LEDGER JSON
========================================= */

router.get(
  "/:id/ledger",

  allowRoles(
    "accountant",
    "sales"
  ),

  async (
    req,
    res
  ) => {
    try {
      const ledger =
        await buildCustomerLedgerData({
          companyId:
            req.user.companyId,

          customerId:
            req.params.id,

          startDateValue:
            req.query.startDate,

          endDateValue:
            req.query.endDate
        });

      return res.json(
        ledger
      );

    } catch (error) {
      console.error(
        "Customer ledger error:",
        error
      );

      return res
        .status(
          error.statusCode ||
          500
        )
        .json({
          message:
            error.message ||
            "Unable to load customer ledger"
        });
    }
  }
);

/* =========================================
   CUSTOMER PAYMENT HISTORY
========================================= */

router.get(
  "/:id/payment-history",

  allowRoles(
    "accountant",
    "sales"
  ),

  async (
    req,
    res
  ) => {
    try {
      const customer =
        await Customer.findOne({
          _id:
            req.params.id,

          companyId:
            req.user.companyId
        })
          .select(
            "_id"
          )
          .lean();

      if (!customer) {
        return res
          .status(404)
          .json({
            message:
              "Customer not found"
          });
      }

      const history =
        await customerPaymentHistory(
          req.user.companyId,
          req.params.id
        );

      return res.json(
        history
      );

    } catch (error) {
      console.error(
        "Customer payment history error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to load customer payment history"
        });
    }
  }
);

/* =========================================
   CREATE CUSTOMER
========================================= */

router.post(
  "/",

  allowRoles(
    "accountant",
    "sales"
  ),

  async (
    req,
    res
  ) => {
    try {
      const customer =
        await Customer.create({
          ...req.body,

          companyId:
            req.user.companyId
        });

      await audit(
        req,
        "customer.create",
        "Customer",
        customer._id
      );

      return res
        .status(201)
        .json(
          customer
        );

    } catch (error) {
      console.error(
        "Create customer error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to create customer"
        });
    }
  }
);

/* =========================================
   UPDATE CUSTOMER
========================================= */

router.put(
  "/:id",

  allowRoles(
    "accountant",
    "sales"
  ),

  async (
    req,
    res
  ) => {
    try {
      const {
        companyId,
        _id,
        ...update
      } =
        req.body ||
        {};

      const customer =
        await Customer.findOneAndUpdate(
          {
            _id:
              req.params.id,

            companyId:
              req.user.companyId
          },

          update,

          {
            new:
              true,

            runValidators:
              true
          }
        );

      if (!customer) {
        return res
          .status(404)
          .json({
            message:
              "Customer not found"
          });
      }

      await audit(
        req,
        "customer.update",
        "Customer",
        customer._id
      );

      return res.json(
        customer
      );

    } catch (error) {
      console.error(
        "Update customer error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to update customer"
        });
    }
  }
);

/* =========================================
   DELETE CUSTOMER

   OWNER ONLY
========================================= */

router.delete(
  "/:id",

  allowRoles(),

  async (
    req,
    res
  ) => {
    try {
      const customer =
        await Customer.findOneAndDelete({
          _id:
            req.params.id,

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

      await audit(
        req,
        "customer.delete",
        "Customer",
        req.params.id
      );

      return res.json({
        success:
          true
      });

    } catch (error) {
      console.error(
        "Delete customer error:",
        error
      );

      return res
        .status(500)
        .json({
          message:
            error.message ||
            "Unable to delete customer"
        });
    }
  }
);

export default router;