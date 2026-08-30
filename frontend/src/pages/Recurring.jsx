import React, {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  motion,
  AnimatePresence
} from "motion/react";

import toast from "react-hot-toast";

import {
  Repeat2,
  CalendarDays,
  UserRound,
  RefreshCw,
  Plus,
  Clock3,
  IndianRupee,
  ReceiptText,
  Sparkles,
  Layers3,
  FileText,
  Settings2
} from "lucide-react";

import {
  api
} from "../api.js";

import PageHeader
  from "../components/PageHeader.jsx";

import SkeletonCard
  from "../components/SkeletonCard.jsx";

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

function formatMoney(value) {
  return `₹${Number(
    value || 0
  ).toLocaleString(
    "en-IN",
    {
      maximumFractionDigits: 2
    }
  )}`;
}

function formatDate(value) {
  if (!value) {
    return "Not scheduled";
  }

  return new Date(
    value
  ).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }
  );
}

export default function Recurring() {
  const today =
    getTodayLocal();

  const [
    rows,
    setRows
  ] = useState([]);

  const [
    customers,
    setCustomers
  ] = useState([]);

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    creating,
    setCreating
  ] = useState(false);

  const [
    form,
    setForm
  ] = useState({
    name:
      "Monthly service",

    customerId:
      "",

    frequency:
      "monthly",

    nextRunAt:
      today,

    dueDaysAfterIssue:
      7,

    items: [
      {
        description:
          "Service",

        category:
          "Software",

        quantity:
          1,

        unitPrice:
          1000,

        taxPercent:
          18
      }
    ]
  });

  /* =========================================
     LOAD
  ========================================= */

  async function load() {
    setLoading(true);

    try {
      const [
        recurringData,
        customerData
      ] =
        await Promise.all([
          api(
            "/recurring"
          ),

          api(
            "/customers"
          )
        ]);

      setRows(
        Array.isArray(
          recurringData
        )
          ? recurringData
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
        "Recurring load error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to load recurring invoices."
      );

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  /* =========================================
     FORM
  ========================================= */

  function updateField(
    field,
    value
  ) {
    setForm(prev => ({
      ...prev,
      [field]: value
    }));
  }

  function updateItem(
    field,
    value
  ) {
    setForm(prev => ({
      ...prev,

      items: [
        {
          ...prev.items[0],

          [field]:
            value
        }
      ]
    }));
  }

  /* =========================================
     CREATE
  ========================================= */

  async function add(e) {
    e.preventDefault();

    if (
      !form.name.trim()
    ) {
      toast.error(
        "Recurring rule name is required."
      );

      return;
    }

    if (
      !form.customerId
    ) {
      toast.error(
        "Please choose a customer."
      );

      return;
    }

    if (
      !form.nextRunAt
    ) {
      toast.error(
        "Please choose the next run date."
      );

      return;
    }

    if (
      form.nextRunAt <
      today
    ) {
      toast.error(
        "Next run date cannot be before today."
      );

      return;
    }

    if (
      Number(
        form.items[0]
          .unitPrice
      ) <= 0
    ) {
      toast.error(
        "Please enter a valid invoice amount."
      );

      return;
    }

    setCreating(true);

    const toastId =
      toast.loading(
        "Creating recurring rule..."
      );

    try {
      await api(
        "/recurring",
        {
          method:
            "POST",

          body:
            JSON.stringify({
              ...form,

              dueDaysAfterIssue:
                Number(
                  form.dueDaysAfterIssue
                ),

              items:
                form.items.map(
                  item => ({
                    ...item,

                    quantity:
                      Number(
                        item.quantity
                      ),

                    unitPrice:
                      Number(
                        item.unitPrice
                      ),

                    taxPercent:
                      Number(
                        item.taxPercent
                      )
                  })
                )
            })
        }
      );

      toast.success(
        "Recurring invoice rule created.",
        {
          id: toastId
        }
      );

      setForm({
        name:
          "Monthly service",

        customerId:
          "",

        frequency:
          "monthly",

        nextRunAt:
          today,

        dueDaysAfterIssue:
          7,

        items: [
          {
            description:
              "Service",

            category:
              "Software",

            quantity:
              1,

            unitPrice:
              1000,

            taxPercent:
              18
          }
        ]
      });

      await load();

    } catch (error) {
      console.error(
        "Create recurring error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to create recurring rule.",
        {
          id: toastId
        }
      );

    } finally {
      setCreating(false);
    }
  }

  /* =========================================
     SUMMARY
  ========================================= */

  const totalScheduled =
    rows.length;

  const monthlyCount =
    rows.filter(
      row =>
        row.frequency ===
        "monthly"
    ).length;

  const nextScheduled =
    useMemo(() => {
      const valid =
        rows
          .filter(
            row =>
              row.nextRunAt
          )
          .sort(
            (
              a,
              b
            ) =>
              new Date(
                a.nextRunAt
              ) -
              new Date(
                b.nextRunAt
              )
          );

      return (
        valid[0] ||
        null
      );
    }, [rows]);

  const estimatedAmount =
    useMemo(() => {
      return (
        Number(
          form.items[0]
            .quantity ||
            0
        ) *
        Number(
          form.items[0]
            .unitPrice ||
            0
        )
      );
    }, [form.items]);

  return (
    <div className="recurring-page">

      {/* =====================================
          HEADER
      ===================================== */}

      <PageHeader
        eyebrow="AUTOMATED BILLING"
        title="Recurring Invoices"
        description="Create recurring billing rules for repeat customers and automate future invoice generation."
        icon={Repeat2}
        action={
          <div className="recurring-count-badge">

            <Repeat2
              size={15}
            />

            {rows.length} rule
            {rows.length === 1
              ? ""
              : "s"}

          </div>
        }
      />

      {/* =====================================
          SUMMARY
      ===================================== */}

      <div className="recurring-summary-grid">

        <motion.div
          className="recurring-summary-card"
          initial={{
            opacity: 0,
            y: 14
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          whileHover={{
            y: -4,
            scale: 1.01
          }}
        >
          <div className="recurring-summary-icon purple">
            <Repeat2 size={18} />
          </div>

          <div>
            <span>
              Active Rules
            </span>

            <strong>
              {totalScheduled}
            </strong>
          </div>
        </motion.div>

        <motion.div
          className="recurring-summary-card"
          initial={{
            opacity: 0,
            y: 14
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          transition={{
            delay: 0.06
          }}
          whileHover={{
            y: -4,
            scale: 1.01
          }}
        >
          <div className="recurring-summary-icon green">
            <CalendarDays size={18} />
          </div>

          <div>
            <span>
              Monthly Rules
            </span>

            <strong>
              {monthlyCount}
            </strong>
          </div>
        </motion.div>

        <motion.div
          className="recurring-summary-card"
          initial={{
            opacity: 0,
            y: 14
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          transition={{
            delay: 0.12
          }}
          whileHover={{
            y: -4,
            scale: 1.01
          }}
        >
          <div className="recurring-summary-icon amber">
            <Clock3 size={18} />
          </div>

          <div>
            <span>
              Next Scheduled
            </span>

            <strong className="recurring-date-value">
              {nextScheduled
                ? formatDate(
                    nextScheduled
                      .nextRunAt
                  )
                : "N/A"}
            </strong>
          </div>
        </motion.div>

      </div>

      {/* =====================================
          CREATE RULE
      ===================================== */}

      <motion.form
        className="dashboard-card recurring-form-card"
        onSubmit={add}
        initial={{
          opacity: 0,
          y: 16
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          delay: 0.08
        }}
      >

        <div className="recurring-section-header">

          <div>

            <span className="section-eyebrow">
              NEW RECURRING RULE
            </span>

            <h2>
              Schedule recurring invoice
            </h2>

            <p>
              Define the customer, frequency,
              billing amount and next run date.
            </p>

          </div>

          <div className="recurring-form-icon">
            <Sparkles
              size={20}
            />
          </div>

        </div>

        <div className="recurring-form-grid">

          {/* RULE NAME */}

          <div className="recurring-field">

            <label>
              Rule Name
            </label>

            <div className="recurring-input-wrap">

              <FileText
                size={16}
              />

              <input
                type="text"
                placeholder="Monthly service"
                value={
                  form.name
                }
                onChange={e =>
                  updateField(
                    "name",
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          {/* CUSTOMER */}

          <div className="recurring-field">

            <label>
              Customer
            </label>

            <div className="recurring-input-wrap">

              <UserRound
                size={16}
              />

              <select
                value={
                  form.customerId
                }
                onChange={e =>
                  updateField(
                    "customerId",
                    e.target.value
                  )
                }
              >

                <option value="">
                  Choose customer
                </option>

                {customers.map(
                  customer => (
                    <option
                      value={
                        customer._id
                      }
                      key={
                        customer._id
                      }
                    >
                      {customer.name}
                    </option>
                  )
                )}

              </select>

            </div>

          </div>

          {/* FREQUENCY */}

          <div className="recurring-field">

            <label>
              Frequency
            </label>

            <div className="recurring-input-wrap">

              <Repeat2
                size={16}
              />

              <select
                value={
                  form.frequency
                }
                onChange={e =>
                  updateField(
                    "frequency",
                    e.target.value
                  )
                }
              >

                <option value="monthly">
                  Monthly
                </option>

                <option value="quarterly">
                  Quarterly
                </option>

                <option value="yearly">
                  Yearly
                </option>

              </select>

            </div>

          </div>

          {/* NEXT RUN */}

          <div className="recurring-field">

            <label>
              Next Run Date
            </label>

            <div className="recurring-input-wrap">

              <CalendarDays
                size={16}
              />

              <input
                type="date"
                min={today}
                value={
                  form.nextRunAt
                }
                onChange={e =>
                  updateField(
                    "nextRunAt",
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          {/* DESCRIPTION */}

          <div className="recurring-field">

            <label>
              Item Description
            </label>

            <div className="recurring-input-wrap">

              <ReceiptText
                size={16}
              />

              <input
                type="text"
                placeholder="Service"
                value={
                  form.items[0]
                    .description
                }
                onChange={e =>
                  updateItem(
                    "description",
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          {/* CATEGORY */}

          <div className="recurring-field">

            <label>
              Category
            </label>

            <div className="recurring-input-wrap">

              <Layers3
                size={16}
              />

              <input
                type="text"
                placeholder="Software"
                value={
                  form.items[0]
                    .category
                }
                onChange={e =>
                  updateItem(
                    "category",
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          {/* PRICE */}

          <div className="recurring-field">

            <label>
              Unit Price
            </label>

            <div className="recurring-input-wrap">

              <IndianRupee
                size={16}
              />

              <input
                type="number"
                min="0"
                step="0.01"
                value={
                  form.items[0]
                    .unitPrice
                }
                onChange={e =>
                  updateItem(
                    "unitPrice",
                    Number(
                      e.target.value
                    )
                  )
                }
              />

            </div>

          </div>

          {/* DUE DAYS */}

          <div className="recurring-field">

            <label>
              Due After Issue
            </label>

            <div className="recurring-input-wrap">

              <Clock3
                size={16}
              />

              <input
                type="number"
                min="0"
                value={
                  form.dueDaysAfterIssue
                }
                onChange={e =>
                  updateField(
                    "dueDaysAfterIssue",
                    Number(
                      e.target.value
                    )
                  )
                }
              />

              <span className="recurring-input-suffix">
                days
              </span>

            </div>

          </div>

        </div>

        <div className="recurring-form-bottom">

          <div className="recurring-preview">

            <span>
              Estimated invoice value
            </span>

            <motion.strong
              key={
                estimatedAmount
              }
              initial={{
                opacity: 0,
                y: 5
              }}
              animate={{
                opacity: 1,
                y: 0
              }}
            >
              {formatMoney(
                estimatedAmount
              )}
            </motion.strong>

          </div>

          <motion.button
            type="submit"
            className="primary-button recurring-create-button"
            disabled={
              creating
            }
            whileHover={{
              y: -2,
              scale: 1.02
            }}
            whileTap={{
              scale: 0.97
            }}
          >

            {creating ? (
              <>
                <RefreshCw
                  size={15}
                  className="spin-icon"
                />

                Creating...
              </>
            ) : (
              <>
                <Plus
                  size={15}
                />

                Create Recurring Rule
              </>
            )}

          </motion.button>

        </div>

      </motion.form>

      {/* =====================================
          RULE LIST
      ===================================== */}

      <motion.section
        className="dashboard-card recurring-list-card"
        initial={{
          opacity: 0,
          y: 16
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          delay: 0.14
        }}
      >

        <div className="recurring-section-header">

          <div>

            <span className="section-eyebrow">
              BILLING SCHEDULES
            </span>

            <h2>
              Recurring rules
            </h2>

            <p>
              Review scheduled billing rules
              and their next run dates.
            </p>

          </div>

          <motion.button
            type="button"
            className="secondary"
            onClick={
              load
            }
            whileHover={{
              y: -2
            }}
            whileTap={{
              scale: 0.96
            }}
          >
            <RefreshCw
              size={14}
            />

            Refresh
          </motion.button>

        </div>

        {loading ? (

          <div className="recurring-skeleton-list">

            <SkeletonCard
              lines={2}
              compact
            />

            <SkeletonCard
              lines={2}
              compact
            />

            <SkeletonCard
              lines={2}
              compact
            />

          </div>

        ) : rows.length === 0 ? (

          <div className="recurring-empty">

            <div className="recurring-empty-icon">
              <Repeat2 size={30} />
            </div>

            <h3>
              No recurring rules yet
            </h3>

            <p>
              Create your first automated billing rule above.
            </p>

          </div>

        ) : (

          <div className="recurring-list">

            <AnimatePresence>

              {rows.map(
                (
                  row,
                  index
                ) => (
                  <motion.div
                    className="recurring-card"
                    key={
                      row._id
                    }
                    initial={{
                      opacity: 0,
                      x: -14
                    }}
                    animate={{
                      opacity: 1,
                      x: 0
                    }}
                    transition={{
                      delay:
                        index *
                        0.04
                    }}
                    whileHover={{
                      y: -3,
                      scale: 1.004
                    }}
                  >

                    <div className="recurring-card-icon">
                      <Repeat2
                        size={19}
                      />
                    </div>

                    <div className="recurring-card-main">

                      <strong>
                        {row.name}
                      </strong>

                      <span>
                        {row.customerId
                          ?.name ||
                          "Unknown customer"}
                      </span>

                    </div>

                    <div className="recurring-frequency-badge">
                      {row.frequency}
                    </div>

                    <div className="recurring-card-date">

                      <span>
                        Next run
                      </span>

                      <strong>
                        {formatDate(
                          row.nextRunAt
                        )}
                      </strong>

                    </div>

                    <div className="recurring-card-status">
                      Active
                    </div>

                  </motion.div>
                )
              )}

            </AnimatePresence>

          </div>
        )}

      </motion.section>

    </div>
  );
}