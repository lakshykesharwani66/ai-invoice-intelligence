import mongoose from "mongoose";

/* =========================================
   INVOICE ITEM
========================================= */

const itemSchema =
  new mongoose.Schema(
    {
      description: {
        type: String,
        required: true,
        trim: true
      },

      category: {
        type: String,
        default: "Other",
        trim: true
      },

      hsnSac: {
        type: String,
        default: "",
        trim: true
      },

      quantity: {
        type: Number,
        default: 1,
        min: 0
      },

      unitPrice: {
        type: Number,
        default: 0,
        min: 0
      },

      taxPercent: {
        type: Number,
        default: 0,
        min: 0
      },

      taxableValue: {
        type: Number,
        default: 0,
        min: 0
      },

      cgstPercent: {
        type: Number,
        default: 0,
        min: 0
      },

      cgstAmount: {
        type: Number,
        default: 0,
        min: 0
      },

      sgstPercent: {
        type: Number,
        default: 0,
        min: 0
      },

      sgstAmount: {
        type: Number,
        default: 0,
        min: 0
      },

      igstPercent: {
        type: Number,
        default: 0,
        min: 0
      },

      igstAmount: {
        type: Number,
        default: 0,
        min: 0
      }
    },
    {
      _id: false
    }
  );

/* =========================================
   GST DETAILS
========================================= */

const gstDetailsSchema =
  new mongoose.Schema(
    {
      supplierName: {
        type: String,
        default: "",
        trim: true
      },

      supplierAddress: {
        type: String,
        default: "",
        trim: true
      },

      supplierGstin: {
        type: String,
        default: "",
        uppercase: true,
        trim: true
      },

      supplierState: {
        type: String,
        default: "",
        trim: true
      },

      supplierStateCode: {
        type: String,
        default: "",
        trim: true
      },

      customerName: {
        type: String,
        default: "",
        trim: true
      },

      customerAddress: {
        type: String,
        default: "",
        trim: true
      },

      customerGstin: {
        type: String,
        default: "",
        uppercase: true,
        trim: true
      },

      customerState: {
        type: String,
        default: "",
        trim: true
      },

      customerStateCode: {
        type: String,
        default: "",
        trim: true
      },

      placeOfSupply: {
        type: String,
        default: "",
        trim: true
      },

      reverseCharge: {
        type: Boolean,
        default: false
      },

      taxMode: {
        type: String,

        enum: [
          "cgst_sgst",
          "igst",
          "none"
        ],

        default: "cgst_sgst",

        lowercase: true,
        trim: true
      },

      taxableTotal: {
        type: Number,
        default: 0,
        min: 0
      },

      cgstTotal: {
        type: Number,
        default: 0,
        min: 0
      },

      sgstTotal: {
        type: Number,
        default: 0,
        min: 0
      },

      igstTotal: {
        type: Number,
        default: 0,
        min: 0
      }
    },
    {
      _id: false
    }
  );

/* =========================================
   REMINDER
========================================= */

const reminderSchema =
  new mongoose.Schema(
    {
      type: {
        type: String,
        trim: true
      },

      scheduledFor: {
        type: Date
      },

      sentAt: {
        type: Date
      },

      status: {
        type: String,

        enum: [
          "pending",
          "sent",
          "failed",
          "cancelled"
        ],

        default: "pending"
      }
    },
    {
      _id: false
    }
  );

/* =========================================
   PAYMENT

   This allows one invoice to have
   multiple / partial payments.

   Example:
   Invoice = Rs. 10,000

   Payment 1 = Rs. 4,000
   Payment 2 = Rs. 3,000

   Balance = Rs. 3,000
========================================= */

const paymentSchema =
  new mongoose.Schema(
    {
      amount: {
        type: Number,
        required: true,
        min: 0.01
      },

      paymentDate: {
        type: Date,
        default: Date.now
      },

      method: {
        type: String,

        enum: [
          "cash",
          "bank_transfer",
          "upi",
          "card",
          "cheque",
          "other"
        ],

        default: "other",

        lowercase: true,
        trim: true
      },

      reference: {
        type: String,
        default: "",
        trim: true
      },

      notes: {
        type: String,
        default: "",
        trim: true
      }
    },
    {
      timestamps: true
    }
  );

/* =========================================
   INVOICE
========================================= */

const invoiceSchema =
  new mongoose.Schema(
    {
      /* =====================================
         COMPANY
      ===================================== */

      companyId: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref:
          "Company",

        required:
          true,

        index:
          true
      },

      /* =====================================
         CUSTOMER
      ===================================== */

      customerId: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref:
          "Customer",

        required:
          true,

        index:
          true
      },

      /* =====================================
         INVOICE NUMBER
      ===================================== */

      invoiceNumber: {
        type: String,
        required: true,
        trim: true
      },

      /* =====================================
         DATES
      ===================================== */

      issueDate: {
        type: Date,
        default: Date.now
      },

      dueDate: {
        type: Date,
        required: true
      },

      paidAt: {
        type: Date,
        default: null
      },

      paidDate: {
        type: Date,
        default: null
      },

      /* =====================================
         ITEMS
      ===================================== */

      items: {
        type: [
          itemSchema
        ],

        default: []
      },

      /* =====================================
         FINANCIAL TOTALS
      ===================================== */

      subtotal: {
        type: Number,
        default: 0,
        min: 0
      },

      taxTotal: {
        type: Number,
        default: 0,
        min: 0
      },

      grandTotal: {
        type: Number,
        default: 0,
        min: 0
      },

      /* =====================================
         PAYMENTS / LEDGER

         amountPaid and balanceDue are
         automatically synchronized from
         the payments array.

         Legacy invoices that were simply
         marked "paid" are also supported.
      ===================================== */

      payments: {
        type: [
          paymentSchema
        ],

        default: []
      },

      amountPaid: {
        type: Number,
        default: 0,
        min: 0
      },

      balanceDue: {
        type: Number,
        default: 0,
        min: 0
      },

      /* =====================================
         GST INFORMATION
      ===================================== */

      gstDetails: {
        type:
          gstDetailsSchema,

        default:
          () => ({})
      },

      /* =====================================
         STATUS
      ===================================== */

      status: {
        type: String,

        enum: [
          "draft",
          "sent",
          "paid",
          "overdue",
          "cancelled"
        ],

        default: "draft",

        index: true
      },

      /* =====================================
         TEMPLATE
      ===================================== */

      template: {
        type: String,

        enum: [
          "classic",
          "minimal",
          "modern",
          "gst"
        ],

        default: "classic",

        lowercase: true,
        trim: true
      },

      /* =====================================
         PDF
      ===================================== */

      pdfUrl: {
        type: String,
        default: "",
        trim: true
      },

      /* =====================================
         PUBLIC INVOICE LINK
      ===================================== */

      publicToken: {
        type: String,

        unique: true,
        sparse: true,
        index: true,
        trim: true
      },

      /* =====================================
         DUPLICATE DETECTION
      ===================================== */

      duplicateOf: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref:
          "Invoice",

        default: null
      },

      /* =====================================
         REMINDERS
      ===================================== */

      reminders: {
        type: [
          reminderSchema
        ],

        default: []
      },

      /* =====================================
         NOTES
      ===================================== */

      notes: {
        type: String,
        default: "",
        trim: true
      },

      /* =====================================
         RECURRING
      ===================================== */

      recurring: {
        type: Boolean,
        default: false
      },

      recurrence: {
        type: String,

        enum: [
          "none",
          "monthly",
          "quarterly",
          "yearly"
        ],

        default: "none",

        lowercase: true,
        trim: true
      },

      /* =====================================
         RECORD SOURCE
      ===================================== */

      source: {
        type: String,

        enum: [
          "manual",
          "demo",
          "recurring",
          "scanner"
        ],

        default: "manual",

        lowercase: true,
        trim: true
      }
    },
    {
      timestamps: true
    }
  );

/* =========================================
   PRE-VALIDATION
========================================= */

invoiceSchema.pre(
  "validate",

  function (
    next
  ) {
    /* =====================================
       NORMALIZE TEMPLATE
    ===================================== */

    if (
      this.template
    ) {
      this.template =
        String(
          this.template
        )
          .trim()
          .toLowerCase();
    }

    /* =====================================
       NORMALIZE GSTIN
    ===================================== */

    if (
      this.gstDetails
        ?.supplierGstin
    ) {
      this.gstDetails
        .supplierGstin =
        String(
          this.gstDetails
            .supplierGstin
        )
          .trim()
          .toUpperCase();
    }

    if (
      this.gstDetails
        ?.customerGstin
    ) {
      this.gstDetails
        .customerGstin =
        String(
          this.gstDetails
            .customerGstin
        )
          .trim()
          .toUpperCase();
    }

    /* =====================================
       GST CALCULATION
    ===================================== */

    if (
      this.template ===
        "gst" &&
      Array.isArray(
        this.items
      )
    ) {
      let taxableTotal =
        0;

      let cgstTotal =
        0;

      let sgstTotal =
        0;

      let igstTotal =
        0;

      const taxMode =
        this.gstDetails
          ?.taxMode ||
        "cgst_sgst";

      this.items.forEach(
        item => {
          const quantity =
            Number(
              item.quantity ||
              0
            );

          const unitPrice =
            Number(
              item.unitPrice ||
              0
            );

          const base =
            quantity *
            unitPrice;

          if (
            !Number(
              item.taxableValue
            )
          ) {
            item.taxableValue =
              base;
          }

          const taxable =
            Number(
              item.taxableValue ||
              base
            );

          taxableTotal +=
            taxable;

          const combinedTaxPercent =
            Number(
              item.taxPercent ||
              0
            );

          if (
            taxMode ===
            "cgst_sgst"
          ) {
            if (
              !Number(
                item.cgstPercent
              ) &&
              !Number(
                item.sgstPercent
              ) &&
              combinedTaxPercent >
                0
            ) {
              item.cgstPercent =
                combinedTaxPercent /
                2;

              item.sgstPercent =
                combinedTaxPercent /
                2;
            }

            if (
              !Number(
                item.cgstAmount
              )
            ) {
              item.cgstAmount =
                taxable *
                Number(
                  item.cgstPercent ||
                  0
                ) /
                100;
            }

            if (
              !Number(
                item.sgstAmount
              )
            ) {
              item.sgstAmount =
                taxable *
                Number(
                  item.sgstPercent ||
                  0
                ) /
                100;
            }

            item.igstPercent =
              0;

            item.igstAmount =
              0;
          }

          if (
            taxMode ===
            "igst"
          ) {
            if (
              !Number(
                item.igstPercent
              ) &&
              combinedTaxPercent >
                0
            ) {
              item.igstPercent =
                combinedTaxPercent;
            }

            if (
              !Number(
                item.igstAmount
              )
            ) {
              item.igstAmount =
                taxable *
                Number(
                  item.igstPercent ||
                  0
                ) /
                100;
            }

            item.cgstPercent =
              0;

            item.cgstAmount =
              0;

            item.sgstPercent =
              0;

            item.sgstAmount =
              0;
          }

          if (
            taxMode ===
            "none"
          ) {
            item.cgstPercent =
              0;

            item.cgstAmount =
              0;

            item.sgstPercent =
              0;

            item.sgstAmount =
              0;

            item.igstPercent =
              0;

            item.igstAmount =
              0;
          }

          cgstTotal +=
            Number(
              item.cgstAmount ||
              0
            );

          sgstTotal +=
            Number(
              item.sgstAmount ||
              0
            );

          igstTotal +=
            Number(
              item.igstAmount ||
              0
            );
        }
      );

      this.gstDetails
        .taxableTotal =
        Number(
          taxableTotal.toFixed(
            2
          )
        );

      this.gstDetails
        .cgstTotal =
        Number(
          cgstTotal.toFixed(
            2
          )
        );

      this.gstDetails
        .sgstTotal =
        Number(
          sgstTotal.toFixed(
            2
          )
        );

      this.gstDetails
        .igstTotal =
        Number(
          igstTotal.toFixed(
            2
          )
        );
    }

    /* =====================================
       PAYMENT / BALANCE CALCULATION
    ===================================== */

    const grandTotal =
      Math.max(
        0,
        Number(
          this.grandTotal ||
          0
        )
      );

    let paymentTotal =
      0;

    if (
      Array.isArray(
        this.payments
      )
    ) {
      paymentTotal =
        this.payments.reduce(
          (
            sum,
            payment
          ) => {
            const amount =
              Number(
                payment?.amount ||
                0
              );

            return (
              sum +
              (
                Number.isFinite(
                  amount
                )
                  ? Math.max(
                      0,
                      amount
                    )
                  : 0
              )
            );
          },
          0
        );
    }

    /*
      IMPORTANT:

      Old invoices may already be marked
      as "paid" but have no payment records.

      We preserve those invoices by treating
      their full amount as paid.
    */

    if (
      this.status ===
        "paid" &&
      paymentTotal ===
        0 &&
      grandTotal >
        0
    ) {
      this.amountPaid =
        grandTotal;

      this.balanceDue =
        0;

    } else {
      this.amountPaid =
        Number(
          Math.min(
            paymentTotal,
            grandTotal
          ).toFixed(
            2
          )
        );

      this.balanceDue =
        Number(
          Math.max(
            grandTotal -
            this.amountPaid,
            0
          ).toFixed(
            2
          )
        );

      /*
        Automatically mark invoice paid
        when the balance reaches zero.

        Draft invoices with zero total are
        not automatically marked paid.
      */

      if (
        grandTotal >
          0 &&
        this.balanceDue <=
          0
      ) {
        this.status =
          "paid";

        if (
          !this.paidAt
        ) {
          this.paidAt =
            new Date();
        }

        if (
          !this.paidDate
        ) {
          this.paidDate =
            this.paidAt;
        }
      }
    }

    next();
  }
);

/* =========================================
   INDEXES
========================================= */

/*
  Invoice number must be unique
  inside each company.
*/

invoiceSchema.index(
  {
    companyId:
      1,

    invoiceNumber:
      1
  },
  {
    unique:
      true
  }
);

/*
  Dashboard / overdue / status.
*/

invoiceSchema.index({
  companyId:
    1,

  status:
    1,

  dueDate:
    1
});

/*
  Customer invoice history / ledger.
*/

invoiceSchema.index({
  companyId:
    1,

  customerId:
    1,

  issueDate:
    1
});

/*
  Recent invoices.
*/

invoiceSchema.index({
  companyId:
    1,

  issueDate:
    -1
});

/*
  Invoice history sorting.
*/

invoiceSchema.index({
  companyId:
    1,

  createdAt:
    -1
});

/*
  Template filtering.
*/

invoiceSchema.index({
  companyId:
    1,

  template:
    1,

  createdAt:
    -1
});

/*
  Scanner/source filtering.
*/

invoiceSchema.index({
  companyId:
    1,

  source:
    1,

  createdAt:
    -1
});

/* =========================================
   MODEL
========================================= */

export default mongoose.model(
  "Invoice",
  invoiceSchema
);