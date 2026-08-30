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

import toast from "react-hot-toast";

import {
  Users,
  UserPlus,
  UserRound,
  Mail,
  Phone,
  Search,
  History,
  ReceiptText,
  IndianRupee,
  Clock3,
  CheckCircle2,
  X,
  RefreshCw,
  WalletCards,
  AlertTriangle,
  CalendarDays,
  ArrowRight,
  BookOpen,
  Download,
  Filter,
  FileText,
  BadgeIndianRupee
} from "lucide-react";

import {
  api
} from "../api.js";

import PageHeader
  from "../components/PageHeader.jsx";

/* =========================================
   HELPERS
========================================= */

function formatMoney(value) {
  return `₹${Number(
    value || 0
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

function formatDate(value) {
  if (!value) {
    return "N/A";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "N/A";
  }

  return date.toLocaleDateString(
    "en-IN",
    {
      day:
        "2-digit",

      month:
        "short",

      year:
        "numeric"
    }
  );
}

function normalizeStatus(value) {
  return String(
    value ||
    "draft"
  )
    .trim()
    .toLowerCase();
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

/* =========================================
   API BASE URL

   This assumes your backend routes are
   available under /api.

   If VITE_API_URL exists, it will use it.
========================================= */

function getApiBaseUrl() {
  const configured =
    import.meta.env
      .VITE_API_URL;

  if (
    configured
  ) {
    return configured.replace(
      /\/$/,
      ""
    );
  }

  return "/api";
}

/* =========================================
   AUTH TOKEN

   Supports common token names.

   If your api.js uses a different token
   name, change this helper.
========================================= */

function getAuthToken() {
  return (
    localStorage.getItem(
      "token"
    ) ||

    localStorage.getItem(
      "authToken"
    ) ||

    localStorage.getItem(
      "accessToken"
    ) ||

    ""
  );
}

/* =========================================
   COMPONENT
========================================= */

export default function Customers() {
  const navigate =
    useNavigate();

  /* =====================================
     CUSTOMERS
  ===================================== */

  const [
    customers,
    setCustomers
  ] = useState([]);

  const [
    form,
    setForm
  ] = useState({
    name:
      "",

    email:
      "",

    phone:
      ""
  });

  const [
    loading,
    setLoading
  ] = useState(
    true
  );

  const [
    adding,
    setAdding
  ] = useState(
    false
  );

  const [
    search,
    setSearch
  ] = useState(
    ""
  );

  /* =====================================
     PAYMENT HISTORY
  ===================================== */

  const [
    history,
    setHistory
  ] = useState(
    null
  );

  const [
    historyCustomer,
    setHistoryCustomer
  ] = useState(
    null
  );

  const [
    historyLoading,
    setHistoryLoading
  ] = useState(
    false
  );

  /* =====================================
     LEDGER
  ===================================== */

  const [
    ledgerCustomer,
    setLedgerCustomer
  ] = useState(
    null
  );

  const [
    ledger,
    setLedger
  ] = useState(
    null
  );

  const [
    ledgerLoading,
    setLedgerLoading
  ] = useState(
    false
  );

  const [
    ledgerPdfLoading,
    setLedgerPdfLoading
  ] = useState(
    false
  );

  const [
    ledgerStartDate,
    setLedgerStartDate
  ] = useState(
    ""
  );

  const [
    ledgerEndDate,
    setLedgerEndDate
  ] = useState(
    getTodayLocal()
  );

  /* =========================================
     LOAD CUSTOMERS
  ========================================= */

  async function load() {
    setLoading(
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
        "Customer load error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to load customers."
      );

    } finally {
      setLoading(
        false
      );
    }
  }

  useEffect(
    () => {
      load();
    },
    []
  );

  /* =========================================
     FORM
  ========================================= */

  function updateField(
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
     ADD CUSTOMER
  ========================================= */

  async function add(event) {
    event.preventDefault();

    if (
      !form.name.trim()
    ) {
      toast.error(
        "Customer name is required."
      );

      return;
    }

    if (
      !form.email.trim() &&
      !form.phone.trim()
    ) {
      toast.error(
        "Please enter an email or phone number."
      );

      return;
    }

    setAdding(
      true
    );

    const toastId =
      toast.loading(
        "Adding customer..."
      );

    try {
      const created =
        await api(
          "/customers",
          {
            method:
              "POST",

            body:
              JSON.stringify({
                name:
                  form.name.trim(),

                email:
                  form.email.trim(),

                phone:
                  form.phone.trim()
              })
          }
        );

      toast.success(
        `${
          created.name ||
          form.name
        } added successfully.`,
        {
          id:
            toastId
        }
      );

      setForm({
        name:
          "",

        email:
          "",

        phone:
          ""
      });

      await load();

    } catch (error) {
      console.error(
        "Add customer error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to add customer.",
        {
          id:
            toastId
        }
      );

    } finally {
      setAdding(
        false
      );
    }
  }

  /* =========================================
     PAYMENT HISTORY
  ========================================= */

  async function showHistory(
    customer
  ) {
    setHistoryCustomer(
      customer
    );

    setHistory(
      null
    );

    setHistoryLoading(
      true
    );

    try {
      const data =
        await api(
          `/customers/${customer._id}/payment-history`
        );

      setHistory(
        data ||
        {}
      );

    } catch (error) {
      console.error(
        "Payment history error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to load payment history."
      );

      setHistoryCustomer(
        null
      );

    } finally {
      setHistoryLoading(
        false
      );
    }
  }

  function closeHistory() {
    setHistoryCustomer(
      null
    );

    setHistory(
      null
    );

    setHistoryLoading(
      false
    );
  }

  /* =========================================
     LOAD LEDGER
  ========================================= */

  async function loadLedger(
    customer =
      ledgerCustomer,

    startDate =
      ledgerStartDate,

    endDate =
      ledgerEndDate
  ) {
    if (
      !customer?._id
    ) {
      return;
    }

    setLedgerLoading(
      true
    );

    try {
      const query =
        new URLSearchParams();

      if (
        startDate
      ) {
        query.set(
          "startDate",
          startDate
        );
      }

      if (
        endDate
      ) {
        query.set(
          "endDate",
          endDate
        );
      }

      const queryString =
        query.toString();

      const data =
        await api(
          `/customers/${customer._id}/ledger${
            queryString
              ? `?${queryString}`
              : ""
          }`
        );

      setLedger(
        data
      );

    } catch (error) {
      console.error(
        "Customer ledger error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to load customer ledger."
      );

    } finally {
      setLedgerLoading(
        false
      );
    }
  }

  /* =========================================
     SHOW LEDGER
  ========================================= */

  async function showLedger(
    customer
  ) {
    setLedgerCustomer(
      customer
    );

    setLedger(
      null
    );

    setLedgerStartDate(
      ""
    );

    const today =
      getTodayLocal();

    setLedgerEndDate(
      today
    );

    await loadLedger(
      customer,
      "",
      today
    );
  }

  /* =========================================
     CLOSE LEDGER
  ========================================= */

  function closeLedger() {
    setLedgerCustomer(
      null
    );

    setLedger(
      null
    );

    setLedgerLoading(
      false
    );

    setLedgerPdfLoading(
      false
    );

    setLedgerStartDate(
      ""
    );

    setLedgerEndDate(
      getTodayLocal()
    );
  }

  /* =========================================
     APPLY LEDGER FILTER
  ========================================= */

  async function applyLedgerFilter() {
    if (
      ledgerStartDate &&
      ledgerEndDate &&
      ledgerStartDate >
        ledgerEndDate
    ) {
      toast.error(
        "Start date cannot be after end date."
      );

      return;
    }

    await loadLedger(
      ledgerCustomer,
      ledgerStartDate,
      ledgerEndDate
    );
  }

  /* =========================================
     CLEAR LEDGER FILTER
  ========================================= */

  async function clearLedgerFilter() {
    const today =
      getTodayLocal();

    setLedgerStartDate(
      ""
    );

    setLedgerEndDate(
      today
    );

    await loadLedger(
      ledgerCustomer,
      "",
      today
    );
  }

  /* =========================================
     DOWNLOAD LEDGER PDF

     Sends SAME dates currently selected
     in the ledger filters.
  ========================================= */

  async function downloadLedgerPdf() {
    if (
      !ledgerCustomer?._id
    ) {
      toast.error(
        "Customer is not available."
      );

      return;
    }

    if (
      !ledger
    ) {
      toast.error(
        "Ledger is not available."
      );

      return;
    }

    if (
      ledgerStartDate &&
      ledgerEndDate &&
      ledgerStartDate >
        ledgerEndDate
    ) {
      toast.error(
        "Start date cannot be after end date."
      );

      return;
    }

    setLedgerPdfLoading(
      true
    );

    const toastId =
      toast.loading(
        "Generating ledger PDF..."
      );

    try {
      /* -----------------------------
         DATE QUERY
      ----------------------------- */

      const query =
        new URLSearchParams();

      if (
        ledgerStartDate
      ) {
        query.set(
          "startDate",
          ledgerStartDate
        );
      }

      if (
        ledgerEndDate
      ) {
        query.set(
          "endDate",
          ledgerEndDate
        );
      }

      const queryString =
        query.toString();

      /* -----------------------------
         URL
      ----------------------------- */

      const baseUrl =
        getApiBaseUrl();

      const url =
        `${baseUrl}/customers/${
          ledgerCustomer._id
        }/ledger/pdf${
          queryString
            ? `?${queryString}`
            : ""
        }`;

      /* -----------------------------
         AUTH
      ----------------------------- */

      const token =
        getAuthToken();

      const headers =
        {};

      if (
        token
      ) {
        headers.Authorization =
          `Bearer ${token}`;
      }

      /* -----------------------------
         DOWNLOAD
      ----------------------------- */

      const response =
        await fetch(
          url,
          {
            method:
              "GET",

            headers,

            /*
              Allows cookie/session auth
              if your backend uses it.
            */
            credentials:
              "include"
          }
        );

      /* -----------------------------
         ERROR RESPONSE
      ----------------------------- */

      if (
        !response.ok
      ) {
        let message =
          `Unable to generate ledger PDF (${response.status}).`;

        const contentType =
          response.headers.get(
            "content-type"
          );

        if (
          contentType?.includes(
            "application/json"
          )
        ) {
          try {
            const data =
              await response.json();

            if (
              data?.message
            ) {
              message =
                data.message;
            }

          } catch {
            // Ignore JSON parsing error.
          }

        } else {
          try {
            const text =
              await response.text();

            if (
              text
            ) {
              message =
                text;
            }

          } catch {
            // Ignore response parsing error.
          }
        }

        throw new Error(
          message
        );
      }

      /* -----------------------------
         VERIFY PDF
      ----------------------------- */

      const blob =
        await response.blob();

      if (
        !blob ||
        blob.size ===
          0
      ) {
        throw new Error(
          "The generated PDF is empty."
        );
      }

      /* -----------------------------
         GET BACKEND FILENAME
      ----------------------------- */

      const disposition =
        response.headers.get(
          "content-disposition"
        );

      let fileName =
        `${
          ledgerCustomer.name ||
          "customer"
        }-ledger.pdf`;

      if (
        disposition
      ) {
        const utfMatch =
          disposition.match(
            /filename\*=UTF-8''([^;]+)/i
          );

        const normalMatch =
          disposition.match(
            /filename="?([^";]+)"?/i
          );

        if (
          utfMatch?.[1]
        ) {
          try {
            fileName =
              decodeURIComponent(
                utfMatch[1]
              );
          } catch {
            fileName =
              utfMatch[1];
          }

        } else if (
          normalMatch?.[1]
        ) {
          fileName =
            normalMatch[1];
        }
      }

      /* -----------------------------
         SAFE FILENAME
      ----------------------------- */

      fileName =
        fileName
          .replace(
            /[<>:"/\\|?*]+/g,
            "-"
          )
          .trim();

      if (
        !fileName
          .toLowerCase()
          .endsWith(
            ".pdf"
          )
      ) {
        fileName +=
          ".pdf";
      }

      /* -----------------------------
         BROWSER DOWNLOAD
      ----------------------------- */

      const objectUrl =
        window.URL
          .createObjectURL(
            blob
          );

      const link =
        document.createElement(
          "a"
        );

      link.href =
        objectUrl;

      link.download =
        fileName;

      document.body
        .appendChild(
          link
        );

      link.click();

      link.remove();

      /*
        Delay revocation slightly so
        browsers have time to start
        downloading.
      */

      window.setTimeout(
        () => {
          window.URL
            .revokeObjectURL(
              objectUrl
            );
        },
        1000
      );

      toast.success(
        "Ledger PDF downloaded successfully.",
        {
          id:
            toastId
        }
      );

    } catch (error) {
      console.error(
        "Ledger PDF download error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to download ledger PDF.",
        {
          id:
            toastId
        }
      );

    } finally {
      setLedgerPdfLoading(
        false
      );
    }
  }

  /* =========================================
     FILTER CUSTOMERS
  ========================================= */

  const filteredCustomers =
    useMemo(
      () => {
        const query =
          search
            .trim()
            .toLowerCase();

        if (
          !query
        ) {
          return customers;
        }

        return customers.filter(
          customer =>
            customer.name
              ?.toLowerCase()
              .includes(
                query
              ) ||

            customer.email
              ?.toLowerCase()
              .includes(
                query
              ) ||

            customer.phone
              ?.toLowerCase()
              .includes(
                query
              )
        );
      },
      [
        customers,
        search
      ]
    );

  /* =========================================
     HISTORY DATA
  ========================================= */

  const historyInvoices =
    useMemo(
      () => {
        if (
          !history ||
          !Array.isArray(
            history.invoices
          )
        ) {
          return [];
        }

        return history.invoices;
      },
      [
        history
      ]
    );

  const historyStats =
    useMemo(
      () => {
        if (
          !history
        ) {
          return {
            totalInvoices:
              0,

            paidInvoices:
              0,

            unpaidInvoices:
              0,

            overdueInvoices:
              0,

            cancelledInvoices:
              0,

            totalBilled:
              0,

            totalPaid:
              0,

            outstandingAmount:
              0,

            overdueAmount:
              0,

            averagePaymentDelayDays:
              0,

            latePaymentRatePercent:
              0
          };
        }

        const invoices =
          Array.isArray(
            history.invoices
          )
            ? history.invoices
            : [];

        const calculatedPaid =
          invoices.filter(
            invoice =>
              normalizeStatus(
                invoice.status
              ) ===
              "paid"
          ).length;

        const calculatedOverdue =
          invoices.filter(
            invoice =>
              normalizeStatus(
                invoice.status
              ) ===
              "overdue"
          ).length;

        const calculatedCancelled =
          invoices.filter(
            invoice =>
              normalizeStatus(
                invoice.status
              ) ===
              "cancelled"
          ).length;

        const calculatedUnpaid =
          invoices.filter(
            invoice => {
              const status =
                normalizeStatus(
                  invoice.status
                );

              return (
                status !==
                  "paid" &&
                status !==
                  "cancelled"
              );
            }
          ).length;

        const calculatedTotalBilled =
          invoices.reduce(
            (
              sum,
              invoice
            ) => {
              if (
                normalizeStatus(
                  invoice.status
                ) ===
                "cancelled"
              ) {
                return sum;
              }

              return (
                sum +
                Number(
                  invoice.grandTotal ||
                  0
                )
              );
            },
            0
          );

        const calculatedTotalPaid =
          invoices.reduce(
            (
              sum,
              invoice
            ) => {
              if (
                normalizeStatus(
                  invoice.status
                ) !==
                "paid"
              ) {
                return sum;
              }

              return (
                sum +
                Number(
                  invoice.grandTotal ||
                  0
                )
              );
            },
            0
          );

        const calculatedOutstanding =
          invoices.reduce(
            (
              sum,
              invoice
            ) => {
              const status =
                normalizeStatus(
                  invoice.status
                );

              if (
                status ===
                  "paid" ||
                status ===
                  "cancelled"
              ) {
                return sum;
              }

              return (
                sum +
                Number(
                  invoice.grandTotal ||
                  0
                )
              );
            },
            0
          );

        const calculatedOverdueAmount =
          invoices.reduce(
            (
              sum,
              invoice
            ) => {
              if (
                normalizeStatus(
                  invoice.status
                ) !==
                "overdue"
              ) {
                return sum;
              }

              return (
                sum +
                Number(
                  invoice.grandTotal ||
                  0
                )
              );
            },
            0
          );

        return {
          totalInvoices:
            Number(
              history.totalInvoices ??
              invoices.length
            ),

          paidInvoices:
            Number(
              history.paidInvoices ??
              calculatedPaid
            ),

          unpaidInvoices:
            Number(
              history.unpaidInvoices ??
              calculatedUnpaid
            ),

          overdueInvoices:
            Number(
              history.overdueInvoices ??
              calculatedOverdue
            ),

          cancelledInvoices:
            Number(
              history.cancelledInvoices ??
              calculatedCancelled
            ),

          totalBilled:
            Number(
              history.totalBilled ??
              calculatedTotalBilled
            ),

          totalPaid:
            Number(
              history.totalPaid ??
              calculatedTotalPaid
            ),

          outstandingAmount:
            Number(
              history.outstandingAmount ??
              calculatedOutstanding
            ),

          overdueAmount:
            Number(
              history.overdueAmount ??
              calculatedOverdueAmount
            ),

          averagePaymentDelayDays:
            Number(
              history.averagePaymentDelayDays ??
              0
            ),

          latePaymentRatePercent:
            Number(
              history.latePaymentRatePercent ??
              0
            )
        };
      },
      [
        history
      ]
    );

  /* =========================================
     LEDGER DATA
  ========================================= */

  const ledgerTransactions =
    Array.isArray(
      ledger?.transactions
    )
      ? ledger.transactions
      : [];

  const ledgerSummary =
    ledger?.summary ||
    {
      openingBalance:
        0,

      totalDebit:
        0,

      totalCredit:
        0,

      closingBalance:
        0,

      transactionCount:
        0
    };

  const gstSummary =
    ledger?.gstSummary ||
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
    };

  /* =========================================
     UI
  ========================================= */

  return (
    <div className="customers-page">

      {/* =====================================
          HEADER
      ===================================== */}

      <PageHeader
        eyebrow="CUSTOMER RELATIONSHIPS"
        title="Customers"
        description="Manage customer information, payment activity and account ledgers from one workspace."
        icon={
          Users
        }
        action={
          <div className="customer-count-badge">

            <Users
              size={15}
            />

            {customers.length} customer
            {customers.length ===
            1
              ? ""
              : "s"}

          </div>
        }
      />

      {/* =====================================
          SUMMARY
      ===================================== */}

      <div className="customer-summary-grid">

        <motion.div
          className="customer-summary-card"
          whileHover={{
            y:
              -4
          }}
        >

          <div className="customer-summary-icon purple">

            <Users
              size={19}
            />

          </div>

          <div>

            <span>
              Total Customers
            </span>

            <strong>
              {customers.length}
            </strong>

          </div>

        </motion.div>

        <motion.div
          className="customer-summary-card"
          whileHover={{
            y:
              -4
          }}
        >

          <div className="customer-summary-icon green">

            <Mail
              size={19}
            />

          </div>

          <div>

            <span>
              With Email
            </span>

            <strong>
              {
                customers.filter(
                  customer =>
                    Boolean(
                      customer.email
                    )
                ).length
              }
            </strong>

          </div>

        </motion.div>

        <motion.div
          className="customer-summary-card"
          whileHover={{
            y:
              -4
          }}
        >

          <div className="customer-summary-icon amber">

            <Phone
              size={19}
            />

          </div>

          <div>

            <span>
              With Phone
            </span>

            <strong>
              {
                customers.filter(
                  customer =>
                    Boolean(
                      customer.phone
                    )
                ).length
              }
            </strong>

          </div>

        </motion.div>

      </div>

      {/* =====================================
          ADD CUSTOMER
      ===================================== */}

      <motion.form
        className="dashboard-card customer-form-card"
        onSubmit={
          add
        }
      >

        <div className="customer-section-header">

          <div>

            <span className="section-eyebrow">
              NEW CUSTOMER
            </span>

            <h2>
              Add Customer
            </h2>

            <p>
              Add contact details so you can
              create invoices and maintain
              their ledger.
            </p>

          </div>

          <div className="customer-form-icon">

            <UserPlus
              size={20}
            />

          </div>

        </div>

        <div className="customer-form-grid">

          <div className="customer-field">

            <label>
              Customer Name
            </label>

            <div className="customer-input-wrap">

              <UserRound
                size={16}
              />

              <input
                type="text"
                placeholder="Customer name"
                value={
                  form.name
                }
                onChange={
                  event =>
                    updateField(
                      "name",
                      event.target.value
                    )
                }
              />

            </div>

          </div>

          <div className="customer-field">

            <label>
              Email Address
            </label>

            <div className="customer-input-wrap">

              <Mail
                size={16}
              />

              <input
                type="email"
                placeholder="customer@example.com"
                value={
                  form.email
                }
                onChange={
                  event =>
                    updateField(
                      "email",
                      event.target.value
                    )
                }
              />

            </div>

          </div>

          <div className="customer-field">

            <label>
              Phone Number
            </label>

            <div className="customer-input-wrap">

              <Phone
                size={16}
              />

              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={
                  form.phone
                }
                onChange={
                  event =>
                    updateField(
                      "phone",
                      event.target.value
                    )
                }
              />

            </div>

          </div>

          <div className="customer-add-action">

            <motion.button
              type="submit"
              className="primary-button customer-add-button"
              disabled={
                adding
              }
              whileTap={{
                scale:
                  0.97
              }}
            >

              {adding ? (
                <>
                  <RefreshCw
                    size={16}
                    className="spin-icon"
                  />

                  Adding...
                </>
              ) : (
                <>
                  <UserPlus
                    size={16}
                  />

                  Add Customer
                </>
              )}

            </motion.button>

          </div>

        </div>

      </motion.form>

      {/* =====================================
          CUSTOMER DIRECTORY
      ===================================== */}

      <motion.section
        className="dashboard-card customer-list-card"
      >

        <div className="customer-section-header">

          <div>

            <span className="section-eyebrow">
              CUSTOMER DIRECTORY
            </span>

            <h2>
              Company Customers
            </h2>

            <p>
              Review payments, invoices and
              customer ledgers.
            </p>

          </div>

          <motion.button
            type="button"
            className="secondary"
            onClick={
              load
            }
          >

            <RefreshCw
              size={14}
            />

            Refresh

          </motion.button>

        </div>

        <div className="customer-search">

          <Search
            size={16}
          />

          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={
              search
            }
            onChange={
              event =>
                setSearch(
                  event.target.value
                )
            }
          />

        </div>

        {loading ? (

          <div className="customer-empty">

            <RefreshCw
              size={27}
              className="spin-icon"
            />

            <h3>
              Loading customers...
            </h3>

          </div>

        ) : filteredCustomers.length ===
          0 ? (

          <div className="customer-empty">

            <Users
              size={28}
            />

            <h3>
              {search
                ? "No matching customers"
                : "No customers yet"}
            </h3>

          </div>

        ) : (

          <div className="customer-list">

            <AnimatePresence>

              {filteredCustomers.map(
                (
                  customer,
                  index
                ) => (

                  <motion.div
                    className="customer-card"
                    key={
                      customer._id
                    }
                    initial={{
                      opacity:
                        0,

                      x:
                        -14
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
                  >

                    <div className="customer-avatar">

                      {customer.name
                        ?.charAt(
                          0
                        )
                        ?.toUpperCase() ||
                        "C"}

                    </div>

                    <div className="customer-main-info">

                      <strong>
                        {customer.name}
                      </strong>

                      <div className="customer-contact">

                        {customer.email && (
                          <span>

                            <Mail
                              size={12}
                            />

                            {customer.email}

                          </span>
                        )}

                        {customer.phone && (
                          <span>

                            <Phone
                              size={12}
                            />

                            {customer.phone}

                          </span>
                        )}

                      </div>

                    </div>

                    <div
                      style={{
                        display:
                          "flex",

                        gap:
                          "8px",

                        flexWrap:
                          "wrap"
                      }}
                    >

                      <motion.button
                        type="button"
                        className="customer-history-button"
                        onClick={() =>
                          showHistory(
                            customer
                          )
                        }
                      >

                        <History
                          size={14}
                        />

                        Payment History

                      </motion.button>

                      <motion.button
                        type="button"
                        className="primary-button"
                        onClick={() =>
                          showLedger(
                            customer
                          )
                        }
                      >

                        <BookOpen
                          size={14}
                        />

                        View Ledger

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
          LEDGER MODAL
      ===================================== */}

      <AnimatePresence>

        {ledgerCustomer && (

          <motion.div
            className="customer-modal-backdrop"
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
              closeLedger
            }
          >

            <motion.div
              className="customer-history-modal customer-history-modal-large customer-ledger-print"
              initial={{
                opacity:
                  0,

                y:
                  20,

                scale:
                  0.96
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
                  15,

                scale:
                  0.96
              }}
              onMouseDown={
                event =>
                  event.stopPropagation()
              }
            >

              {/* HEADER */}

              <div className="customer-history-header">

                <div>

                  <span className="section-eyebrow">
                    CUSTOMER ACCOUNT
                  </span>

                  <h2>
                    Customer Ledger
                  </h2>

                  <p>
                    {ledgerCustomer.name}
                  </p>

                  {ledgerCustomer.email && (
                    <small>
                      {ledgerCustomer.email}
                    </small>
                  )}

                </div>

                <div
                  style={{
                    display:
                      "flex",

                    gap:
                      "8px"
                  }}
                >

                  <button
                    type="button"
                    className="secondary"
                    onClick={
                      downloadLedgerPdf
                    }
                    disabled={
                      ledgerPdfLoading ||
                      ledgerLoading ||
                      !ledger
                    }
                  >

                    {ledgerPdfLoading ? (
                      <>
                        <RefreshCw
                          size={15}
                          className="spin-icon"
                        />

                        Generating PDF...
                      </>
                    ) : (
                      <>
                        <Download
                          size={15}
                        />

                        Download PDF
                      </>
                    )}

                  </button>

                  <button
                    type="button"
                    className="customer-modal-close"
                    onClick={
                      closeLedger
                    }
                  >

                    <X
                      size={17}
                    />

                  </button>

                </div>

              </div>

              {/* DATE FILTER */}

              <div
                style={{
                  display:
                    "grid",

                  gridTemplateColumns:
                    "repeat(auto-fit,minmax(180px,1fr))",

                  gap:
                    "12px",

                  marginBottom:
                    "18px"
                }}
              >

                <div className="customer-field">

                  <label>
                    From Date
                  </label>

                  <div className="customer-input-wrap">

                    <CalendarDays
                      size={15}
                    />

                    <input
                      type="date"
                      value={
                        ledgerStartDate
                      }
                      onChange={
                        event =>
                          setLedgerStartDate(
                            event.target.value
                          )
                      }
                    />

                  </div>

                </div>

                <div className="customer-field">

                  <label>
                    To Date
                  </label>

                  <div className="customer-input-wrap">

                    <CalendarDays
                      size={15}
                    />

                    <input
                      type="date"
                      value={
                        ledgerEndDate
                      }
                      onChange={
                        event =>
                          setLedgerEndDate(
                            event.target.value
                          )
                      }
                    />

                  </div>

                </div>

                <div
                  style={{
                    display:
                      "flex",

                    gap:
                      "8px",

                    alignItems:
                      "end"
                  }}
                >

                  <button
                    type="button"
                    className="primary-button"
                    onClick={
                      applyLedgerFilter
                    }
                    disabled={
                      ledgerLoading
                    }
                  >

                    {ledgerLoading ? (
                      <RefreshCw
                        size={14}
                        className="spin-icon"
                      />
                    ) : (
                      <Filter
                        size={14}
                      />
                    )}

                    Apply

                  </button>

                  <button
                    type="button"
                    className="secondary"
                    onClick={
                      clearLedgerFilter
                    }
                    disabled={
                      ledgerLoading
                    }
                  >

                    Clear

                  </button>

                </div>

              </div>

              {/* LEDGER CONTENT */}

              {ledgerLoading ? (

                <div className="customer-empty">

                  <RefreshCw
                    size={28}
                    className="spin-icon"
                  />

                  <h3>
                    Loading ledger...
                  </h3>

                </div>

              ) : ledger ? (

                <div className="customer-history-content">

                  {/* SUMMARY */}

                  <div className="customer-history-stats">

                    <div className="customer-history-stat">

                      <div className="customer-history-stat-icon purple">

                        <WalletCards
                          size={18}
                        />

                      </div>

                      <div>

                        <span>
                          Opening Balance
                        </span>

                        <strong>
                          {formatMoney(
                            ledgerSummary.openingBalance
                          )}
                        </strong>

                      </div>

                    </div>

                    <div className="customer-history-stat">

                      <div className="customer-history-stat-icon amber">

                        <ReceiptText
                          size={18}
                        />

                      </div>

                      <div>

                        <span>
                          Total Debit
                        </span>

                        <strong>
                          {formatMoney(
                            ledgerSummary.totalDebit
                          )}
                        </strong>

                      </div>

                    </div>

                    <div className="customer-history-stat">

                      <div className="customer-history-stat-icon green">

                        <IndianRupee
                          size={18}
                        />

                      </div>

                      <div>

                        <span>
                          Total Credit
                        </span>

                        <strong>
                          {formatMoney(
                            ledgerSummary.totalCredit
                          )}
                        </strong>

                      </div>

                    </div>

                    <div className="customer-history-stat">

                      <div className="customer-history-stat-icon purple">

                        <BookOpen
                          size={18}
                        />

                      </div>

                      <div>

                        <span>
                          Closing Balance
                        </span>

                        <strong>
                          {formatMoney(
                            ledgerSummary.closingBalance
                          )}
                        </strong>

                      </div>

                    </div>

                  </div>

                  {/* GST SUMMARY */}

                  {Number(
                    gstSummary.total ||
                    0
                  ) >
                  0 && (

                    <div className="customer-payment-insights">

                      <div>

                        <span>
                          GST Taxable Value
                        </span>

                        <strong>
                          {formatMoney(
                            gstSummary.taxableAmount
                          )}
                        </strong>

                      </div>

                      <div>

                        <span>
                          CGST
                        </span>

                        <strong>
                          {formatMoney(
                            gstSummary.cgst
                          )}
                        </strong>

                      </div>

                      <div>

                        <span>
                          SGST
                        </span>

                        <strong>
                          {formatMoney(
                            gstSummary.sgst
                          )}
                        </strong>

                      </div>

                      <div>

                        <span>
                          IGST
                        </span>

                        <strong>
                          {formatMoney(
                            gstSummary.igst
                          )}
                        </strong>

                      </div>

                    </div>

                  )}

                  {/* TABLE */}

                  <div
                    style={{
                      overflowX:
                        "auto",

                      marginTop:
                        "20px"
                    }}
                  >

                    <table
                      style={{
                        width:
                          "100%",

                        borderCollapse:
                          "collapse",

                        minWidth:
                          "900px"
                      }}
                    >

                      <thead>

                        <tr>

                          <th
                            style={{
                              textAlign:
                                "left",

                              padding:
                                "12px"
                            }}
                          >
                            Date
                          </th>

                          <th
                            style={{
                              textAlign:
                                "left",

                              padding:
                                "12px"
                            }}
                          >
                            Type
                          </th>

                          <th
                            style={{
                              textAlign:
                                "left",

                              padding:
                                "12px"
                            }}
                          >
                            Reference
                          </th>

                          <th
                            style={{
                              textAlign:
                                "left",

                              padding:
                                "12px"
                            }}
                          >
                            Description
                          </th>

                          <th
                            style={{
                              textAlign:
                                "right",

                              padding:
                                "12px"
                            }}
                          >
                            Debit
                          </th>

                          <th
                            style={{
                              textAlign:
                                "right",

                              padding:
                                "12px"
                            }}
                          >
                            Credit
                          </th>

                          <th
                            style={{
                              textAlign:
                                "right",

                              padding:
                                "12px"
                            }}
                          >
                            Balance
                          </th>

                          <th
                            style={{
                              textAlign:
                                "center",

                              padding:
                                "12px"
                            }}
                          >
                            Action
                          </th>

                        </tr>

                      </thead>

                      <tbody>

                        {ledgerTransactions.length ===
                        0 ? (

                          <tr>

                            <td
                              colSpan="8"
                              style={{
                                padding:
                                  "30px",

                                textAlign:
                                  "center"
                              }}
                            >

                              No ledger transactions found.

                            </td>

                          </tr>

                        ) : (

                          ledgerTransactions.map(
                            (
                              transaction,
                              index
                            ) => (

                              <tr
                                key={
                                  transaction.id ||
                                  index
                                }
                                style={{
                                  borderTop:
                                    "1px solid rgba(148,163,184,.18)"
                                }}
                              >

                                <td
                                  style={{
                                    padding:
                                      "12px"
                                  }}
                                >

                                  {formatDate(
                                    transaction.date
                                  )}

                                </td>

                                <td
                                  style={{
                                    padding:
                                      "12px"
                                  }}
                                >

                                  <span
                                    style={{
                                      display:
                                        "inline-flex",

                                      alignItems:
                                        "center",

                                      gap:
                                        "5px"
                                    }}
                                  >

                                    {transaction.type ===
                                    "payment" ? (

                                      <IndianRupee
                                        size={13}
                                      />

                                    ) : transaction.type ===
                                      "gst_invoice" ? (

                                      <BadgeIndianRupee
                                        size={13}
                                      />

                                    ) : (

                                      <FileText
                                        size={13}
                                      />

                                    )}

                                    {
                                      transaction.typeLabel ||
                                      transaction.type
                                    }

                                  </span>

                                </td>

                                <td
                                  style={{
                                    padding:
                                      "12px"
                                  }}
                                >

                                  {
                                    transaction.reference ||
                                    transaction.invoiceNumber ||
                                    "-"
                                  }

                                </td>

                                <td
                                  style={{
                                    padding:
                                      "12px"
                                  }}
                                >

                                  {
                                    transaction.description ||
                                    "-"
                                  }

                                  {transaction.paymentMethod &&
                                  transaction.type ===
                                    "payment" && (

                                    <div
                                      style={{
                                        fontSize:
                                          "12px",

                                        opacity:
                                          0.7,

                                        marginTop:
                                          "4px"
                                      }}
                                    >

                                      Method: {
                                        transaction.paymentMethod
                                      }

                                    </div>

                                  )}

                                </td>

                                <td
                                  style={{
                                    padding:
                                      "12px",

                                    textAlign:
                                      "right"
                                  }}
                                >

                                  {Number(
                                    transaction.debit ||
                                    0
                                  ) >
                                  0
                                    ? formatMoney(
                                        transaction.debit
                                      )
                                    : "-"}

                                </td>

                                <td
                                  style={{
                                    padding:
                                      "12px",

                                    textAlign:
                                      "right"
                                  }}
                                >

                                  {Number(
                                    transaction.credit ||
                                    0
                                  ) >
                                  0
                                    ? formatMoney(
                                        transaction.credit
                                      )
                                    : "-"}

                                </td>

                                <td
                                  style={{
                                    padding:
                                      "12px",

                                    textAlign:
                                      "right",

                                    fontWeight:
                                      700
                                  }}
                                >

                                  {formatMoney(
                                    transaction.balance
                                  )}

                                </td>

                                <td
                                  style={{
                                    padding:
                                      "12px",

                                    textAlign:
                                      "center"
                                  }}
                                >

                                  {transaction.invoiceId &&
                                  transaction.type !==
                                    "payment" ? (

                                    <button
                                      type="button"
                                      className="secondary"
                                      onClick={() => {
                                        closeLedger();

                                        navigate(
                                          `/invoices/${transaction.invoiceId}`
                                        );
                                      }}
                                    >

                                      View

                                      <ArrowRight
                                        size={13}
                                      />

                                    </button>

                                  ) : (
                                    "-"
                                  )}

                                </td>

                              </tr>

                            )
                          )

                        )}

                      </tbody>

                    </table>

                  </div>

                  {/* CLOSING BALANCE */}

                  <div
                    style={{
                      marginTop:
                        "20px",

                      padding:
                        "18px",

                      display:
                        "flex",

                      justifyContent:
                        "space-between",

                      alignItems:
                        "center",

                      border:
                        "1px solid rgba(148,163,184,.2)",

                      borderRadius:
                        "14px"
                    }}
                  >

                    <div>

                      <span className="section-eyebrow">
                        ACCOUNT BALANCE
                      </span>

                      <h3>
                        Closing Balance
                      </h3>

                    </div>

                    <strong
                      style={{
                        fontSize:
                          "22px"
                      }}
                    >

                      {formatMoney(
                        ledgerSummary.closingBalance
                      )}

                    </strong>

                  </div>

                </div>

              ) : (

                <div className="customer-empty">

                  <BookOpen
                    size={30}
                  />

                  <h3>
                    Ledger unavailable
                  </h3>

                </div>

              )}

            </motion.div>

          </motion.div>

        )}

      </AnimatePresence>

      {/* =====================================
          PAYMENT HISTORY MODAL
      ===================================== */}

      <AnimatePresence>

        {historyCustomer && (

          <motion.div
            className="customer-modal-backdrop"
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
              closeHistory
            }
          >

            <motion.div
              className="customer-history-modal customer-history-modal-large"
              initial={{
                opacity:
                  0,

                y:
                  20,

                scale:
                  0.96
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
                  15,

                scale:
                  0.96
              }}
              onMouseDown={
                event =>
                  event.stopPropagation()
              }
            >

              <div className="customer-history-header">

                <div>

                  <span className="section-eyebrow">
                    PAYMENT ACTIVITY
                  </span>

                  <h2>
                    {historyCustomer.name}
                  </h2>

                  <p>
                    Invoice and payment activity
                    for this customer.
                  </p>

                </div>

                <button
                  type="button"
                  className="customer-modal-close"
                  onClick={
                    closeHistory
                  }
                >

                  <X
                    size={17}
                  />

                </button>

              </div>

              {historyLoading ? (

                <div className="customer-empty">

                  <RefreshCw
                    size={27}
                    className="spin-icon"
                  />

                  <h3>
                    Loading payment history...
                  </h3>

                </div>

              ) : history ? (

                <div className="customer-history-content">

                  {/* HISTORY SUMMARY */}

                  <div className="customer-history-stats">

                    <div className="customer-history-stat">

                      <div className="customer-history-stat-icon purple">

                        <ReceiptText
                          size={18}
                        />

                      </div>

                      <div>

                        <span>
                          Total Invoices
                        </span>

                        <strong>
                          {historyStats.totalInvoices}
                        </strong>

                      </div>

                    </div>

                    <div className="customer-history-stat">

                      <div className="customer-history-stat-icon green">

                        <CheckCircle2
                          size={18}
                        />

                      </div>

                      <div>

                        <span>
                          Paid
                        </span>

                        <strong>
                          {historyStats.paidInvoices}
                        </strong>

                      </div>

                    </div>

                    <div className="customer-history-stat">

                      <div className="customer-history-stat-icon amber">

                        <Clock3
                          size={18}
                        />

                      </div>

                      <div>

                        <span>
                          Outstanding
                        </span>

                        <strong>
                          {formatMoney(
                            historyStats.outstandingAmount
                          )}
                        </strong>

                      </div>

                    </div>

                    <div className="customer-history-stat">

                      <div className="customer-history-stat-icon green">

                        <IndianRupee
                          size={18}
                        />

                      </div>

                      <div>

                        <span>
                          Total Paid
                        </span>

                        <strong>
                          {formatMoney(
                            historyStats.totalPaid
                          )}
                        </strong>

                      </div>

                    </div>

                  </div>

                  {/* PAYMENT INSIGHTS */}

                  <div className="customer-payment-insights">

                    <div>

                      <span>
                        Total Billed
                      </span>

                      <strong>
                        {formatMoney(
                          historyStats.totalBilled
                        )}
                      </strong>

                    </div>

                    <div>

                      <span>
                        Overdue Amount
                      </span>

                      <strong>
                        {formatMoney(
                          historyStats.overdueAmount
                        )}
                      </strong>

                    </div>

                    <div>

                      <span>
                        Avg. Payment Delay
                      </span>

                      <strong>
                        {
                          historyStats.averagePaymentDelayDays
                        } days
                      </strong>

                    </div>

                    <div>

                      <span>
                        Late Payment Rate
                      </span>

                      <strong>
                        {
                          historyStats.latePaymentRatePercent
                        }%
                      </strong>

                    </div>

                  </div>

                  {/* INVOICES */}

                  <div className="customer-history-invoice-section">

                    <div className="customer-history-section-title">

                      <div>

                        <span className="section-eyebrow">
                          INVOICE ACTIVITY
                        </span>

                        <h3>
                          Customer Invoices
                        </h3>

                      </div>

                    </div>

                    {historyInvoices.length ===
                    0 ? (

                      <div className="customer-empty">

                        <WalletCards
                          size={30}
                        />

                        <h3>
                          No invoices found
                        </h3>

                      </div>

                    ) : (

                      <div className="customer-history-invoice-list">

                        {historyInvoices.map(
                          (
                            invoice,
                            index
                          ) => {
                            const status =
                              normalizeStatus(
                                invoice.status
                              );

                            const paidDate =
                              invoice.paidDate ||
                              invoice.paidAt ||
                              null;

                            const paymentDelayDays =
                              invoice.paymentDelayDays;

                            const hasDelayData =
                              paymentDelayDays !==
                                null &&
                              paymentDelayDays !==
                                undefined;

                            return (
                              <motion.div
                                className="customer-history-invoice-card"
                                key={
                                  invoice._id ||
                                  index
                                }
                              >

                                <div className="customer-history-invoice-icon">

                                  <ReceiptText
                                    size={18}
                                  />

                                </div>

                                <div className="customer-history-invoice-main">

                                  <strong>
                                    {
                                      invoice.invoiceNumber ||
                                      "Invoice"
                                    }
                                  </strong>

                                  <span>

                                    <CalendarDays
                                      size={12}
                                    />

                                    Issued{" "}

                                    {formatDate(
                                      invoice.issueDate ||
                                      invoice.createdAt
                                    )}

                                  </span>

                                  <span>

                                    <Clock3
                                      size={12}
                                    />

                                    Due{" "}

                                    {formatDate(
                                      invoice.dueDate
                                    )}

                                  </span>

                                  {status ===
                                    "paid" &&
                                    paidDate && (

                                    <span className="customer-history-paid-date">

                                      <CheckCircle2
                                        size={12}
                                      />

                                      Paid{" "}

                                      {formatDate(
                                        paidDate
                                      )}

                                    </span>

                                  )}

                                  {status ===
                                    "paid" &&
                                    hasDelayData && (

                                    <span
                                      className={
                                        paymentDelayDays >
                                        0
                                          ? "customer-payment-delay customer-payment-delay-late"
                                          : "customer-payment-delay customer-payment-delay-ontime"
                                      }
                                    >

                                      {paymentDelayDays >
                                      0
                                        ? `Paid ${paymentDelayDays} day${paymentDelayDays === 1 ? "" : "s"} late`
                                        : "Paid on time"}

                                    </span>

                                  )}

                                </div>

                                <div className="customer-history-invoice-amount">

                                  <span>
                                    Amount
                                  </span>

                                  <strong>
                                    {formatMoney(
                                      invoice.grandTotal
                                    )}
                                  </strong>

                                </div>

                                <div
                                  className={
                                    `customer-history-status customer-history-status-${status}`
                                  }
                                >

                                  {status ===
                                  "paid" && (
                                    <CheckCircle2
                                      size={13}
                                    />
                                  )}

                                  {status ===
                                  "overdue" && (
                                    <AlertTriangle
                                      size={13}
                                    />
                                  )}

                                  {status ===
                                  "sent" && (
                                    <Clock3
                                      size={13}
                                    />
                                  )}

                                  {status ===
                                  "draft" && (
                                    <ReceiptText
                                      size={13}
                                    />
                                  )}

                                  {status ===
                                  "cancelled" && (
                                    <X
                                      size={13}
                                    />
                                  )}

                                  {status}

                                </div>

                                <button
                                  type="button"
                                  className="customer-history-open-invoice"
                                  onClick={() => {
                                    closeHistory();

                                    navigate(
                                      `/invoices/${invoice._id}`
                                    );
                                  }}
                                >

                                  View

                                  <ArrowRight
                                    size={14}
                                  />

                                </button>

                              </motion.div>
                            );
                          }
                        )}

                      </div>

                    )}

                  </div>

                </div>

              ) : (

                <div className="customer-empty">

                  <WalletCards
                    size={27}
                  />

                  <h3>
                    No payment history
                  </h3>

                </div>

              )}

            </motion.div>

          </motion.div>

        )}

      </AnimatePresence>

    </div>
  );
}