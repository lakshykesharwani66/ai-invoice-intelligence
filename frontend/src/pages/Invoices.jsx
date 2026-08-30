import React, {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  useNavigate
} from "react-router-dom";

import {
  motion,
  AnimatePresence
} from "motion/react";

import toast
  from "react-hot-toast";

import {
  ReceiptText,
  Search,
  Plus,
  Send,
  CheckCircle2,
  CalendarDays,
  UserRound,
  Hash,
  LayoutTemplate,
  Package,
  Tag,
  Boxes,
  IndianRupee,
  Percent,
  Sparkles,
  FileText,
  WalletCards,
  Clock3,
  RefreshCw,
  Eye,
  X,
  ArrowRight,
  BadgeIndianRupee,
  MapPin,
  Building2,
  FileDigit
} from "lucide-react";

import {
  api
} from "../api.js";

import CustomSelect
  from "../components/CustomSelect.jsx";

/* =========================================
   BLANK ITEM
========================================= */

const blankItem = {
  description: "",
  category: "",
  hsnSac: "",
  quantity: 1,
  unitPrice: 0,
  taxPercent: 18
};

/* =========================================
   BLANK GST DETAILS
========================================= */

const blankGstDetails = {
  supplierName: "",
  supplierAddress: "",
  supplierGstin: "",
  supplierState: "",
  supplierStateCode: "",

  customerName: "",
  customerAddress: "",
  customerGstin: "",
  customerState: "",
  customerStateCode: "",

  placeOfSupply: "",

  reverseCharge: false,

  taxMode:
    "cgst_sgst"
};

/* =========================================
   DATE
========================================= */

function getTodayLocal() {
  const now =
    new Date();

  const year =
    now.getFullYear();

  const month =
    String(
      now.getMonth() + 1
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

/* =========================================
   MONEY
========================================= */

function formatMoney(
  value
) {
  return `₹${Number(
    value || 0
  ).toLocaleString(
    "en-IN",
    {
      maximumFractionDigits:
        2
    }
  )}`;
}

/* =========================================
   SAFE NUMBER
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

/* =========================================
   COMPONENT
========================================= */

export default function Invoices() {
  const navigate =
    useNavigate();

  const today =
    getTodayLocal();

  /* =========================================
     STATE
  ========================================= */

  const [
    invoices,
    setInvoices
  ] = useState([]);

  const [
    customers,
    setCustomers
  ] = useState([]);

  const [
    filter,
    setFilter
  ] = useState("");

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    creating,
    setCreating
  ] = useState(false);

  const [
    createdInvoice,
    setCreatedInvoice
  ] = useState(null);

  const [
    form,
    setForm
  ] = useState({
    customerId: "",
    invoiceNumber: "",
    issueDate: today,
    dueDate: today,

    template:
      "classic",

    gstDetails: {
      ...blankGstDetails
    },

    items: [
      {
        ...blankItem
      }
    ]
  });

  /* =========================================
     IS GST
  ========================================= */

  const isGst =
    form.template ===
    "gst";

  /* =========================================
     LOAD
  ========================================= */

  async function load() {
    setLoading(
      true
    );

    try {
      const [
        invoiceData,
        customerData
      ] =
        await Promise.all([
          api(
            `/invoices${
              filter
                ? `?search=${encodeURIComponent(
                    filter
                  )}`
                : ""
            }`
          ),

          api(
            "/customers"
          )
        ]);

      setInvoices(
        Array.isArray(
          invoiceData
        )
          ? invoiceData
          : []
      );

      setCustomers(
        Array.isArray(
          customerData
        )
          ? customerData
          : []
      );

    } catch (error) {
      console.error(
        "Invoice load error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to load invoices."
      );

    } finally {
      setLoading(
        false
      );
    }
  }

  async function loadNextInvoiceNumber() {
    try {
      const data =
        await api(
          "/invoices/next-number"
        );

      setForm(
        previous => ({
          ...previous,

          invoiceNumber:
            data?.invoiceNumber ||
            "INV-001"
        })
      );

    } catch (error) {
      console.error(
        "Next invoice number error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to load next invoice number."
      );
    }
  }

  useEffect(
    () => {
      load();
      loadNextInvoiceNumber();
    },
    []
  );

  /* =========================================
     CUSTOMER OPTIONS
  ========================================= */

  const customerOptions =
    useMemo(
      () => {
        return customers.map(
          customer => ({
            value:
              customer._id,

            label:
              customer.email
                ? `${customer.name} — ${customer.email}`
                : customer.name
          })
        );
      },
      [
        customers
      ]
    );

  /* =========================================
     TEMPLATE OPTIONS
  ========================================= */

  const templateOptions = [
    {
      value:
        "classic",

      label:
        "Classic"
    },

    {
      value:
        "minimal",

      label:
        "Minimal"
    },

    {
      value:
        "modern",

      label:
        "Modern"
    },

    {
      value:
        "gst",

      label:
        "GST Invoice"
    }
  ];

  /* =========================================
     SELECTED CUSTOMER
  ========================================= */

  const selectedCustomer =
    useMemo(
      () => {
        return customers.find(
          customer =>
            customer._id ===
            form.customerId
        );
      },
      [
        customers,
        form.customerId
      ]
    );

  /* =========================================
     AUTO COPY CUSTOMER NAME
  ========================================= */

  useEffect(
    () => {
      if (
        !selectedCustomer
      ) {
        return;
      }

      setForm(
        previous => ({
          ...previous,

          gstDetails: {
            ...previous.gstDetails,

            customerName:
              previous.gstDetails
                .customerName ||
              selectedCustomer.name ||
              "",

            customerGstin:
              previous.gstDetails
                .customerGstin ||
              selectedCustomer.gstin ||
              "",

            customerAddress:
              previous.gstDetails
                .customerAddress ||
              selectedCustomer.address ||
              ""
          }
        })
      );
    },
    [
      selectedCustomer
    ]
  );

  /* =========================================
     UPDATE FORM FIELD
  ========================================= */

  function updateForm(
    field,
    value
  ) {
    setForm(
      previous => ({
        ...previous,

        [field]:
          value
      })
    );
  }

  /* =========================================
     UPDATE GST
  ========================================= */

  function updateGst(
    field,
    value
  ) {
    setForm(
      previous => ({
        ...previous,

        gstDetails: {
          ...previous.gstDetails,

          [field]:
            value
        }
      })
    );
  }

  /* =========================================
     ITEMS
  ========================================= */

  function updateItem(
    index,
    key,
    value
  ) {
    setForm(
      previous => {
        const items = [
          ...previous.items
        ];

        items[index] = {
          ...items[index],

          [key]:
            value
        };

        return {
          ...previous,
          items
        };
      }
    );
  }

  function addItem() {
    setForm(
      previous => ({
        ...previous,

        items: [
          ...previous.items,

          {
            ...blankItem
          }
        ]
      })
    );

    toast.success(
      "New invoice item added."
    );
  }

  function removeItem(
    index
  ) {
    if (
      form.items.length ===
      1
    ) {
      toast.error(
        "At least one invoice item is required."
      );

      return;
    }

    setForm(
      previous => ({
        ...previous,

        items:
          previous.items.filter(
            (
              _,
              currentIndex
            ) =>
              currentIndex !==
              index
          )
      })
    );

    toast.success(
      "Invoice item removed."
    );
  }

  /* =========================================
     TOTALS
  ========================================= */

  const previewSubtotal =
    useMemo(
      () => {
        return form.items.reduce(
          (
            sum,
            item
          ) =>
            sum +
            safeNumber(
              item.quantity
            ) *
            safeNumber(
              item.unitPrice
            ),
          0
        );
      },
      [
        form.items
      ]
    );

  const previewTax =
    useMemo(
      () => {
        return form.items.reduce(
          (
            sum,
            item
          ) => {
            const base =
              safeNumber(
                item.quantity
              ) *
              safeNumber(
                item.unitPrice
              );

            return (
              sum +
              base *
              (
                safeNumber(
                  item.taxPercent
                ) /
                100
              )
            );
          },
          0
        );
      },
      [
        form.items
      ]
    );

  const previewTotal =
    previewSubtotal +
    previewTax;

  const previewCgst =
    isGst &&
    form.gstDetails
      .taxMode ===
      "cgst_sgst"
      ? previewTax /
        2
      : 0;

  const previewSgst =
    isGst &&
    form.gstDetails
      .taxMode ===
      "cgst_sgst"
      ? previewTax /
        2
      : 0;

  const previewIgst =
    isGst &&
    form.gstDetails
      .taxMode ===
      "igst"
      ? previewTax
      : 0;

  /* =========================================
     CREATE INVOICE
  ========================================= */

  async function create(
    event
  ) {
    event.preventDefault();

    if (
      !form.customerId
    ) {
      toast.error(
        "Please choose a customer."
      );

      return;
    }

    if (
      !form.dueDate
    ) {
      toast.error(
        "Please choose a due date."
      );

      return;
    }

    if (
      form.dueDate <
      today
    ) {
      toast.error(
        "Due date cannot be before today's date."
      );

      return;
    }

    const hasInvalidItem =
      form.items.some(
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
      hasInvalidItem
    ) {
      toast.error(
        "Please complete all invoice items correctly."
      );

      return;
    }

    if (
      isGst &&
      !form.gstDetails
        .taxMode
    ) {
      toast.error(
        "Please choose a GST tax mode."
      );

      return;
    }

    setCreating(
      true
    );

    const creatingToast =
      toast.loading(
        "Creating invoice..."
      );

    try {
      const payload = {
        customerId:
          form.customerId,

        issueDate:
          form.issueDate ||
          today,

        dueDate:
          form.dueDate,

        template:
          form.template,

        source:
          "manual",

        items:
          form.items.map(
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

              taxPercent:
                safeNumber(
                  item.taxPercent
                )
            })
          )
      };

      if (
        isGst
      ) {
        payload.gstDetails = {
          supplierName:
            String(
              form.gstDetails
                .supplierName ||
              ""
            ).trim(),

          supplierAddress:
            String(
              form.gstDetails
                .supplierAddress ||
              ""
            ).trim(),

          supplierGstin:
            String(
              form.gstDetails
                .supplierGstin ||
              ""
            )
              .trim()
              .toUpperCase(),

          supplierState:
            String(
              form.gstDetails
                .supplierState ||
              ""
            ).trim(),

          supplierStateCode:
            String(
              form.gstDetails
                .supplierStateCode ||
              ""
            ).trim(),

          customerName:
            String(
              form.gstDetails
                .customerName ||
              selectedCustomer
                ?.name ||
              ""
            ).trim(),

          customerAddress:
            String(
              form.gstDetails
                .customerAddress ||
              ""
            ).trim(),

          customerGstin:
            String(
              form.gstDetails
                .customerGstin ||
              ""
            )
              .trim()
              .toUpperCase(),

          customerState:
            String(
              form.gstDetails
                .customerState ||
              ""
            ).trim(),

          customerStateCode:
            String(
              form.gstDetails
                .customerStateCode ||
              ""
            ).trim(),

          placeOfSupply:
            String(
              form.gstDetails
                .placeOfSupply ||
              ""
            ).trim(),

          reverseCharge:
            Boolean(
              form.gstDetails
                .reverseCharge
            ),

          taxMode:
            form.gstDetails
              .taxMode
        };
      }

      const created =
        await api(
          "/invoices",
          {
            method:
              "POST",

            body:
              JSON.stringify(
                payload
              )
          }
        );

      toast.success(
        `Invoice ${created.invoiceNumber} created successfully.`,
        {
          id:
            creatingToast
        }
      );

      setCreatedInvoice(
        created
      );

      setForm({
        customerId: "",
        invoiceNumber: "",
        issueDate: today,
        dueDate: today,

        template:
          "classic",

        gstDetails: {
          ...blankGstDetails
        },

        items: [
          {
            ...blankItem
          }
        ]
      });

      await load();
      await loadNextInvoiceNumber();

    } catch (error) {
      console.error(
        "Create invoice error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to create invoice.",
        {
          id:
            creatingToast
        }
      );

    } finally {
      setCreating(
        false
      );
    }
  }

  /* =========================================
     SEND
  ========================================= */

  async function send(
    id
  ) {
    const sendingToast =
      toast.loading(
        "Sending invoice..."
      );

    try {
      await api(
        `/invoices/${id}/send`,
        {
          method:
            "POST"
        }
      );

      toast.success(
        "Invoice sent successfully.",
        {
          id:
            sendingToast
        }
      );

      await load();

    } catch (error) {
      console.error(
        "Send invoice error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to send invoice.",
        {
          id:
            sendingToast
        }
      );
    }
  }

  /* =========================================
     MARK PAID
  ========================================= */

  async function paid(
    id
  ) {
    const paidToast =
      toast.loading(
        "Updating invoice status..."
      );

    try {
      await api(
        `/invoices/${id}/status`,
        {
          method:
            "PATCH",

          body:
            JSON.stringify({
              status:
                "paid"
            })
        }
      );

      toast.success(
        "Invoice marked as paid.",
        {
          id:
            paidToast
        }
      );

      await load();

    } catch (error) {
      console.error(
        "Mark paid error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to mark invoice as paid.",
        {
          id:
            paidToast
        }
      );
    }
  }

  /* =========================================
     DEMO
  ========================================= */

  async function demo() {
    const demoToast =
      toast.loading(
        "Adding demo data..."
      );

    try {
      await api(
        "/demo/seed",
        {
          method:
            "POST"
        }
      );

      toast.success(
        "Demo data added successfully.",
        {
          id:
            demoToast
        }
      );

      await load();

    } catch (error) {
      console.error(
        "Demo seed error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to seed demo data.",
        {
          id:
            demoToast
        }
      );
    }
  }

  /* =========================================
     MODAL
  ========================================= */

  function closeCreatedModal() {
    setCreatedInvoice(
      null
    );
  }

  function viewCreatedInvoice() {
    if (
      !createdInvoice?._id
    ) {
      toast.error(
        "Invoice ID is missing."
      );

      return;
    }

    navigate(
      `/invoices/${createdInvoice._id}`
    );
  }

  /* =========================================
     SUMMARY
  ========================================= */

  const paidCount =
    invoices.filter(
      invoice =>
        invoice.status ===
        "paid"
    ).length;

  const outstandingCount =
    invoices.filter(
      invoice =>
        invoice.status !==
          "paid" &&
        invoice.status !==
          "cancelled"
    ).length;

  /* =========================================
     UI
  ========================================= */

  return (
    <div className="invoice-page">

      {/* =====================================
          HERO
      ===================================== */}

      <motion.section
        className="invoice-hero"
        initial={{
          opacity:
            0,

          y:
            -12
        }}
        animate={{
          opacity:
            1,

          y:
            0
        }}
        transition={{
          duration:
            0.4
        }}
      >

        <div>

          <span className="invoice-eyebrow">
            BILLING & RECEIVABLES
          </span>

          <h1>
            Invoices
          </h1>

          <p>
            Create, send and track customer
            invoices from one workspace.
          </p>

        </div>

        <motion.div
          className="invoice-hero-icon"
          animate={{
            y: [
              0,
              -4,
              0
            ],

            rotate: [
              0,
              2,
              -2,
              0
            ]
          }}
          transition={{
            duration:
              4,

            repeat:
              Infinity,

            ease:
              "easeInOut"
          }}
        >

          <ReceiptText
            size={25}
          />

        </motion.div>

      </motion.section>

      {/* =====================================
          SUMMARY
      ===================================== */}

      <div className="invoice-summary-grid">

        {[
          {
            label:
              "Total Invoices",

            value:
              invoices.length,

            icon:
              FileText,

            tone:
              "purple"
          },

          {
            label:
              "Paid",

            value:
              paidCount,

            icon:
              CheckCircle2,

            tone:
              "green"
          },

          {
            label:
              "Outstanding",

            value:
              outstandingCount,

            icon:
              Clock3,

            tone:
              "amber"
          }
        ].map(
          (
            item,
            index
          ) => {
            const Icon =
              item.icon;

            return (
              <motion.div
                key={
                  item.label
                }
                className="invoice-summary-card"
                initial={{
                  opacity:
                    0,

                  y:
                    15,

                  scale:
                    0.98
                }}
                animate={{
                  opacity:
                    1,

                  y:
                    0,

                  scale:
                    1
                }}
                transition={{
                  delay:
                    0.05 +
                    index *
                    0.05
                }}
                whileHover={{
                  y:
                    -5,

                  scale:
                    1.02
                }}
              >

                <div
                  className={
                    `invoice-summary-icon ${item.tone}`
                  }
                >

                  <Icon
                    size={18}
                  />

                </div>

                <div>

                  <span>
                    {item.label}
                  </span>

                  <strong>
                    {item.value}
                  </strong>

                </div>

              </motion.div>
            );
          }
        )}

      </div>

      {/* =====================================
          SEARCH
      ===================================== */}

      <motion.div
        className="invoice-toolbar"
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

        <div className="invoice-search">

          <Search
            size={16}
          />

          <input
            placeholder="Search invoice number..."
            value={
              filter
            }
            onChange={
              event =>
                setFilter(
                  event.target.value
                )
            }
            onKeyDown={
              event => {
                if (
                  event.key ===
                  "Enter"
                ) {
                  load();
                }
              }
            }
          />

        </div>

        <motion.button
          type="button"
          onClick={
            load
          }
          className="invoice-search-button"
          whileHover={{
            y:
              -2,

            scale:
              1.02
          }}
          whileTap={{
            scale:
              0.97
          }}
        >

          <Search
            size={15}
          />

          Search

        </motion.button>

        <motion.button
          type="button"
          className="secondary"
          onClick={
            demo
          }
          whileHover={{
            y:
              -2,

            scale:
              1.02
          }}
          whileTap={{
            scale:
              0.97
          }}
        >

          <Sparkles
            size={15}
          />

          Seed Demo Data

        </motion.button>

      </motion.div>

      {/* =====================================
          CREATE INVOICE
      ===================================== */}

      <motion.form
        className="dashboard-card invoice-create-card"
        onSubmit={
          create
        }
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
        transition={{
          delay:
            0.08
        }}
      >

        <div className="invoice-section-header">

          <div>

            <span className="section-eyebrow">
              NEW INVOICE
            </span>

            <h2>
              Create Invoice
            </h2>

            <p>
              Add customer details,
              dates, template and billable items.
            </p>

          </div>

          <div className="invoice-create-icon">

            <Plus
              size={20}
            />

          </div>

        </div>

        {/* =====================================
            BASIC DETAILS
        ===================================== */}

        <div className="invoice-details-grid">

          <div className="invoice-field">

            <label>
              Customer
            </label>

            <CustomSelect
              value={
                form.customerId
              }
              onChange={
                value =>
                  updateForm(
                    "customerId",
                    value
                  )
              }
              options={
                customerOptions
              }
              placeholder="Choose customer"
              icon={
                UserRound
              }
            />

          </div>

          <div className="invoice-field">

            <label>
              Invoice Number
            </label>

            <div className="invoice-input-wrap">

              <Hash
                size={16}
              />

              <input
                placeholder="Loading..."
                value={
                  form.invoiceNumber
                }
                readOnly
                aria-readonly="true"
                title="Invoice number is generated automatically"
              />

            </div>

          </div>

          <div className="invoice-field">

            <label>
              Issue Date
            </label>

            <div className="invoice-input-wrap">

              <CalendarDays
                size={16}
              />

              <input
                type="date"
                value={
                  form.issueDate
                }
                onChange={
                  event =>
                    updateForm(
                      "issueDate",
                      event.target.value
                    )
                }
              />

            </div>

          </div>

          <div className="invoice-field">

            <label>
              Due Date
            </label>

            <div className="invoice-input-wrap">

              <CalendarDays
                size={16}
              />

              <input
                type="date"
                min={
                  today
                }
                value={
                  form.dueDate
                }
                onChange={
                  event =>
                    updateForm(
                      "dueDate",
                      event.target.value
                    )
                }
              />

            </div>

          </div>

          <div className="invoice-field">

            <label>
              Template
            </label>

            <CustomSelect
              value={
                form.template
              }
              onChange={
                value =>
                  updateForm(
                    "template",
                    value
                  )
              }
              options={
                templateOptions
              }
              icon={
                LayoutTemplate
              }
            />

          </div>

        </div>

        {/* =====================================
            GST SECTION
        ===================================== */}

        <AnimatePresence>

          {isGst && (

            <motion.div
              className="invoice-gst-section"
              initial={{
                opacity:
                  0,

                y:
                  -8
              }}
              animate={{
                opacity:
                  1,

                y:
                  0
              }}
              exit={{
                opacity:
                  0,

                y:
                  -8
              }}
            >

              <div className="invoice-items-title">

                <div>

                  <span className="section-eyebrow">
                    GST DETAILS
                  </span>

                  <h3>
                    Tax Invoice Information
                  </h3>

                  <p>
                    Enter GST information that should
                    appear on the tax invoice.
                  </p>

                </div>

                <BadgeIndianRupee
                  size={20}
                />

              </div>

              <div className="invoice-gst-grid">

                <div className="invoice-field">

                  <label>
                    Supplier Name
                  </label>

                  <div className="invoice-input-wrap">

                    <Building2
                      size={15}
                    />

                    <input
                      placeholder="Supplier / company name"
                      value={
                        form.gstDetails
                          .supplierName
                      }
                      onChange={
                        event =>
                          updateGst(
                            "supplierName",
                            event.target.value
                          )
                      }
                    />

                  </div>

                </div>

                <div className="invoice-field">

                  <label>
                    Supplier GSTIN
                  </label>

                  <div className="invoice-input-wrap">

                    <FileDigit
                      size={15}
                    />

                    <input
                      placeholder="GSTIN"
                      value={
                        form.gstDetails
                          .supplierGstin
                      }
                      onChange={
                        event =>
                          updateGst(
                            "supplierGstin",
                            event.target.value
                              .toUpperCase()
                          )
                      }
                    />

                  </div>

                </div>

                <div className="invoice-field">

                  <label>
                    Supplier State
                  </label>

                  <input
                    placeholder="State"
                    value={
                      form.gstDetails
                        .supplierState
                    }
                    onChange={
                      event =>
                        updateGst(
                          "supplierState",
                          event.target.value
                        )
                    }
                  />

                </div>

                <div className="invoice-field">

                  <label>
                    Supplier State Code
                  </label>

                  <input
                    placeholder="State code"
                    value={
                      form.gstDetails
                        .supplierStateCode
                    }
                    onChange={
                      event =>
                        updateGst(
                          "supplierStateCode",
                          event.target.value
                        )
                    }
                  />

                </div>

                <div className="invoice-field">

                  <label>
                    Customer GSTIN
                  </label>

                  <input
                    placeholder="Customer GSTIN"
                    value={
                      form.gstDetails
                        .customerGstin
                    }
                    onChange={
                      event =>
                        updateGst(
                          "customerGstin",
                          event.target.value
                            .toUpperCase()
                        )
                    }
                  />

                </div>

                <div className="invoice-field">

                  <label>
                    Customer State
                  </label>

                  <input
                    placeholder="Customer state"
                    value={
                      form.gstDetails
                        .customerState
                    }
                    onChange={
                      event =>
                        updateGst(
                          "customerState",
                          event.target.value
                        )
                    }
                  />

                </div>

                <div className="invoice-field">

                  <label>
                    Customer State Code
                  </label>

                  <input
                    placeholder="State code"
                    value={
                      form.gstDetails
                        .customerStateCode
                    }
                    onChange={
                      event =>
                        updateGst(
                          "customerStateCode",
                          event.target.value
                        )
                    }
                  />

                </div>

                <div className="invoice-field">

                  <label>
                    Place of Supply
                  </label>

                  <div className="invoice-input-wrap">

                    <MapPin
                      size={15}
                    />

                    <input
                      placeholder="Place of supply"
                      value={
                        form.gstDetails
                          .placeOfSupply
                      }
                      onChange={
                        event =>
                          updateGst(
                            "placeOfSupply",
                            event.target.value
                          )
                      }
                    />

                  </div>

                </div>

                <div className="invoice-field">

                  <label>
                    Tax Mode
                  </label>

                  <select
                    value={
                      form.gstDetails
                        .taxMode
                    }
                    onChange={
                      event =>
                        updateGst(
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

                </div>

                <div className="invoice-field">

                  <label>
                    Reverse Charge
                  </label>

                  <select
                    value={
                      form.gstDetails
                        .reverseCharge
                        ? "yes"
                        : "no"
                    }
                    onChange={
                      event =>
                        updateGst(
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

                </div>

              </div>

              <div className="invoice-gst-address-grid">

                <label>

                  <span>
                    Supplier Address
                  </span>

                  <textarea
                    rows="3"
                    placeholder="Supplier address"
                    value={
                      form.gstDetails
                        .supplierAddress
                    }
                    onChange={
                      event =>
                        updateGst(
                          "supplierAddress",
                          event.target.value
                        )
                    }
                  />

                </label>

                <label>

                  <span>
                    Customer Address
                  </span>

                  <textarea
                    rows="3"
                    placeholder="Customer address"
                    value={
                      form.gstDetails
                        .customerAddress
                    }
                    onChange={
                      event =>
                        updateGst(
                          "customerAddress",
                          event.target.value
                        )
                    }
                  />

                </label>

              </div>

            </motion.div>

          )}

        </AnimatePresence>

        {/* =====================================
            ITEMS
        ===================================== */}

        <div className="invoice-items-section">

          <div className="invoice-items-title">

            <div>

              <span className="section-eyebrow">
                LINE ITEMS
              </span>

              <h3>
                Invoice Items
              </h3>

            </div>

            <motion.button
              type="button"
              className="invoice-add-item"
              onClick={
                addItem
              }
              whileHover={{
                scale:
                  1.03
              }}
              whileTap={{
                scale:
                  0.97
              }}
            >

              <Plus
                size={14}
              />

              Add Item

            </motion.button>

          </div>

          <div className="invoice-auto-items">

            <AnimatePresence
              initial={false}
            >

              {form.items.map(
                (
                  currentItem,
                  index
                ) => (

                  <motion.div
                    className={
                      `invoice-item-card ${
                        isGst
                          ? "invoice-item-card-gst"
                          : ""
                      }`
                    }
                    key={
                      `invoice-item-${index}`
                    }
                    initial={{
                      opacity:
                        0,

                      y:
                        12,

                      scale:
                        0.97
                    }}
                    animate={{
                      opacity:
                        1,

                      y:
                        0,

                      scale:
                        1
                    }}
                    exit={{
                      opacity:
                        0,

                      x:
                        -18,

                      scale:
                        0.96
                    }}
                    transition={{
                      duration:
                        0.22
                    }}
                    layout
                  >

                    <div className="invoice-item-number">
                      {index + 1}
                    </div>

                    <div className="invoice-item-field invoice-description-field">

                      <span>

                        <Package
                          size={13}
                        />

                        Description

                      </span>

                      <input
                        placeholder="Service or product description"
                        value={
                          currentItem.description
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

                    </div>

                    <div className="invoice-item-field">

                      <span>

                        <Tag
                          size={13}
                        />

                        Category

                      </span>

                      <input
                        placeholder="Optional"
                        value={
                          currentItem.category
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

                    </div>

                    {isGst && (

                      <div className="invoice-item-field">

                        <span>

                          <FileDigit
                            size={13}
                          />

                          HSN/SAC

                        </span>

                        <input
                          placeholder="HSN / SAC"
                          value={
                            currentItem.hsnSac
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

                      </div>

                    )}

                    <div className="invoice-item-field">

                      <span>

                        <Boxes
                          size={13}
                        />

                        Qty

                      </span>

                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={
                          currentItem.quantity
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

                    </div>

                    <div className="invoice-item-field">

                      <span>

                        <IndianRupee
                          size={13}
                        />

                        Price

                      </span>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={
                          currentItem.unitPrice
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

                    </div>

                    <div className="invoice-item-field">

                      <span>

                        <Percent
                          size={13}
                        />

                        {isGst
                          ? "GST %"
                          : "Tax"}

                      </span>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={
                          currentItem.taxPercent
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

                    </div>

                    {form.items.length >
                      1 && (

                      <motion.button
                        type="button"
                        className="invoice-remove-item"
                        onClick={() =>
                          removeItem(
                            index
                          )
                        }
                        whileHover={{
                          scale:
                            1.08
                        }}
                        whileTap={{
                          scale:
                            0.93
                        }}
                      >
                        ×
                      </motion.button>

                    )}

                  </motion.div>

                )
              )}

            </AnimatePresence>

          </div>

        </div>

        {/* =====================================
            TOTALS
        ===================================== */}

        <div className="invoice-create-bottom">

          <div className="invoice-total-preview">

            <div>

              <span>
                Subtotal
              </span>

              <strong>
                {formatMoney(
                  previewSubtotal
                )}
              </strong>

            </div>

            {isGst &&
            form.gstDetails
              .taxMode ===
              "cgst_sgst" ? (
              <>
                <div>

                  <span>
                    CGST
                  </span>

                  <strong>
                    {formatMoney(
                      previewCgst
                    )}
                  </strong>

                </div>

                <div>

                  <span>
                    SGST
                  </span>

                  <strong>
                    {formatMoney(
                      previewSgst
                    )}
                  </strong>

                </div>
              </>
            ) : isGst &&
              form.gstDetails
                .taxMode ===
                "igst" ? (

              <div>

                <span>
                  IGST
                </span>

                <strong>
                  {formatMoney(
                    previewIgst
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
                    previewTax
                  )}
                </strong>

              </div>

            )}

            <div className="invoice-grand-total">

              <span>
                Estimated Total
              </span>

              <motion.strong
                key={
                  previewTotal
                }
                initial={{
                  opacity:
                    0,

                  y:
                    5,

                  scale:
                    0.97
                }}
                animate={{
                  opacity:
                    1,

                  y:
                    0,

                  scale:
                    1
                }}
              >

                {formatMoney(
                  previewTotal
                )}

              </motion.strong>

            </div>

          </div>

          <motion.button
            type="submit"
            className="primary-button invoice-create-button"
            disabled={
              creating
            }
            whileHover={{
              y:
                -3,

              scale:
                1.03,

              boxShadow:
                "0 14px 35px rgba(124,58,237,.35)"
            }}
            whileTap={{
              scale:
                0.96
            }}
          >

            {creating ? (
              <>
                <RefreshCw
                  size={16}
                  className="spin-icon"
                />

                Creating...
              </>
            ) : (
              <>
                {isGst ? (
                  <BadgeIndianRupee
                    size={16}
                  />
                ) : (
                  <ReceiptText
                    size={16}
                  />
                )}

                {isGst
                  ? "Create GST Invoice"
                  : "Create Invoice"}
              </>
            )}

          </motion.button>

        </div>

      </motion.form>

      {/* =====================================
          HISTORY
      ===================================== */}

      <motion.section
        className="dashboard-card invoice-list-card"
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

        <div className="invoice-section-header">

          <div>

            <span className="section-eyebrow">
              RECENT INVOICES
            </span>

            <h2>
              Invoice History
            </h2>

            <p>
              Click an invoice to view
              full details.
            </p>

          </div>

          <ReceiptText
            size={20}
          />

        </div>

        {loading ? (

          <div className="invoice-empty">

            <RefreshCw
              size={28}
              className="spin-icon"
            />

            <h3>
              Loading invoices...
            </h3>

          </div>

        ) : invoices.length ===
          0 ? (

          <div className="invoice-empty">

            <WalletCards
              size={48}
            />

            <h3>
              No invoices yet
            </h3>

            <p>
              Create your first invoice above.
            </p>

          </div>

        ) : (

          <div className="invoice-list">

            <AnimatePresence
              initial={false}
            >

              {invoices.map(
                (
                  invoice,
                  index
                ) => (

                  <motion.div
                    className="invoice-list-item invoice-list-item-clickable"
                    key={
                      invoice._id
                    }
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      navigate(
                        `/invoices/${invoice._id}`
                      )
                    }
                    initial={{
                      opacity:
                        0,

                      x:
                        -18
                    }}
                    animate={{
                      opacity:
                        1,

                      x:
                        0
                    }}
                    transition={{
                      delay:
                        index *
                        0.04
                    }}
                    whileHover={{
                      x:
                        4,

                      scale:
                        1.005
                    }}
                  >

                    <div className="invoice-list-icon">

                      {invoice.template ===
                      "gst" ? (
                        <BadgeIndianRupee
                          size={18}
                        />
                      ) : (
                        <ReceiptText
                          size={18}
                        />
                      )}

                    </div>

                    <div className="invoice-list-main">

                      <strong>
                        {invoice.invoiceNumber}
                      </strong>

                      <span>
                        {invoice.customerId
                          ?.name ||
                          "Unknown customer"}
                      </span>

                      {invoice.template ===
                        "gst" && (

                        <small className="gst-badge">
                          GST Invoice
                        </small>

                      )}

                    </div>

                    <div className="invoice-list-amount">

                      <span>
                        Total
                      </span>

                      <strong>
                        {formatMoney(
                          invoice.grandTotal
                        )}
                      </strong>

                    </div>

                    <div
                      className={
                        `invoice-status invoice-status-${invoice.status}`
                      }
                    >
                      {invoice.status}
                    </div>

                    {invoice.duplicateOf && (
                      <span className="badge">
                        Possible duplicate
                      </span>
                    )}

                    <div className="invoice-list-actions">

                      <motion.button
                        type="button"
                        className="invoice-view-button"
                        onClick={
                          event => {
                            event.stopPropagation();

                            navigate(
                              `/invoices/${invoice._id}`
                            );
                          }
                        }
                        whileHover={{
                          y:
                            -2
                        }}
                        whileTap={{
                          scale:
                            0.96
                        }}
                      >

                        <Eye
                          size={14}
                        />

                        View

                      </motion.button>

                      <motion.button
                        type="button"
                        onClick={
                          event => {
                            event.stopPropagation();

                            send(
                              invoice._id
                            );
                          }
                        }
                        whileHover={{
                          y:
                            -2
                        }}
                        whileTap={{
                          scale:
                            0.96
                        }}
                      >

                        <Send
                          size={14}
                        />

                        Send

                      </motion.button>

                      <motion.button
                        type="button"
                        className="secondary"
                        disabled={
                          invoice.status ===
                          "paid"
                        }
                        onClick={
                          event => {
                            event.stopPropagation();

                            paid(
                              invoice._id
                            );
                          }
                        }
                        whileHover={{
                          y:
                            -2
                        }}
                        whileTap={{
                          scale:
                            0.96
                        }}
                      >

                        <CheckCircle2
                          size={14}
                        />

                        {invoice.status ===
                        "paid"
                          ? "Paid"
                          : "Mark Paid"}

                      </motion.button>

                    </div>

                  </motion.div>

                )
              )}

            </AnimatePresence>

          </div>

        )}

      </motion.section>

      {/* =====================================
          SUCCESS MODAL
      ===================================== */}

      <AnimatePresence>

        {createdInvoice && (

          <motion.div
            className="invoice-success-backdrop"
            initial={{
              opacity:
                0
            }}
            animate={{
              opacity:
                1
            }}
            exit={{
              opacity:
                0
            }}
            onMouseDown={
              closeCreatedModal
            }
          >

            <motion.div
              className="invoice-success-modal"
              initial={{
                opacity:
                  0,

                y:
                  24,

                scale:
                  0.92
              }}
              animate={{
                opacity:
                  1,

                y:
                  0,

                scale:
                  1
              }}
              exit={{
                opacity:
                  0,

                y:
                  16,

                scale:
                  0.94
              }}
              transition={{
                type:
                  "spring",

                stiffness:
                  260,

                damping:
                  22
              }}
              onMouseDown={
                event =>
                  event.stopPropagation()
              }
            >

              <button
                type="button"
                className="invoice-success-close"
                onClick={
                  closeCreatedModal
                }
              >

                <X
                  size={17}
                />

              </button>

              <div className="invoice-success-lottie">

                <motion.div
                  initial={{
                    opacity:
                      0,

                    scale:
                      0,

                    rotate:
                      -25
                  }}
                  animate={{
                    opacity:
                      1,

                    scale:
                      1,

                    rotate:
                      0
                  }}
                  transition={{
                    type:
                      "spring",

                    stiffness:
                      260,

                    damping:
                      16
                  }}
                >

                  <CheckCircle2
                    size={72}
                  />

                </motion.div>

              </div>

              <span className="section-eyebrow">
                INVOICE CREATED
              </span>

              <h2>
                Invoice successfully created
              </h2>

              <p>
                Your invoice{" "}

                <strong>
                  {
                    createdInvoice.invoiceNumber
                  }
                </strong>

                {" "}is ready.
              </p>

              <div className="invoice-success-summary">

                <div>

                  <span>
                    Invoice
                  </span>

                  <strong>
                    {
                      createdInvoice.invoiceNumber
                    }
                  </strong>

                </div>

                <div>

                  <span>
                    Template
                  </span>

                  <strong>
                    {createdInvoice.template ===
                    "gst"
                      ? "GST Invoice"
                      : createdInvoice.template ||
                        "classic"}
                  </strong>

                </div>

                <div>

                  <span>
                    Total
                  </span>

                  <strong>
                    {formatMoney(
                      createdInvoice.grandTotal
                    )}
                  </strong>

                </div>

                <div>

                  <span>
                    Status
                  </span>

                  <strong className="invoice-success-status">
                    {
                      createdInvoice.status ||
                      "draft"
                    }
                  </strong>

                </div>

              </div>

              <div className="invoice-success-actions">

                <motion.button
                  type="button"
                  className="secondary"
                  onClick={
                    closeCreatedModal
                  }
                  whileHover={{
                    y:
                      -2
                  }}
                  whileTap={{
                    scale:
                      0.96
                  }}
                >

                  <Plus
                    size={15}
                  />

                  Create Another

                </motion.button>

                <motion.button
                  type="button"
                  className="primary-button"
                  onClick={
                    viewCreatedInvoice
                  }
                  whileHover={{
                    y:
                      -2,

                    scale:
                      1.02
                  }}
                  whileTap={{
                    scale:
                      0.96
                  }}
                >

                  View Invoice

                  <ArrowRight
                    size={15}
                  />

                </motion.button>

              </div>

            </motion.div>

          </motion.div>

        )}

      </AnimatePresence>

    </div>
  );
}