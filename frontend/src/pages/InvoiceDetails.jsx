import React, {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  useNavigate,
  useParams
} from "react-router-dom";

import {
  motion
} from "motion/react";

import toast from "react-hot-toast";

import {
  ArrowLeft,
  ReceiptText,
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  Hash,
  IndianRupee,
  Percent,
  Send,
  CheckCircle2,
  Download,
  RefreshCw,
  AlertTriangle,
  Clock3,
  FileText,
  Package,
  WalletCards,
  BadgeIndianRupee,
  MapPin,
  Building2,
  Landmark,
  CircleDollarSign
} from "lucide-react";

import {
  api,
  API_URL
} from "../api.js";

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

function formatDate(
  value
) {
  if (!value) {
    return "N/A";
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

function getTemplateLabel(
  value
) {
  const template =
    String(
      value ||
      "classic"
    ).toLowerCase();

  if (
    template ===
    "modern"
  ) {
    return "Modern";
  }

  if (
    template ===
    "minimal"
  ) {
    return "Minimal";
  }

  if (
    template ===
    "gst"
  ) {
    return "GST Invoice";
  }

  return "Classic";
}

function getTaxModeLabel(
  value
) {
  if (
    value ===
    "igst"
  ) {
    return "IGST";
  }

  if (
    value ===
    "none"
  ) {
    return "No GST";
  }

  return "CGST + SGST";
}

/* =========================================
   COMPONENT
========================================= */

export default function InvoiceDetails() {
  const {
    id
  } =
    useParams();

  const navigate =
    useNavigate();

  const [
    invoice,
    setInvoice
  ] =
    useState(
      null
    );

  const [
    loading,
    setLoading
  ] =
    useState(
      true
    );

  const [
    sending,
    setSending
  ] =
    useState(
      false
    );

  const [
    markingPaid,
    setMarkingPaid
  ] =
    useState(
      false
    );

  const [
    generatingPdf,
    setGeneratingPdf
  ] =
    useState(
      false
    );

  /* =========================================
     LOAD INVOICE
  ========================================= */

  async function loadInvoice() {
    setLoading(
      true
    );

    try {
      const data =
        await api(
          `/invoices/${id}`
        );

      setInvoice(
        data
      );

    } catch (error) {
      console.error(
        "Invoice details error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to load invoice."
      );

    } finally {
      setLoading(
        false
      );
    }
  }

  useEffect(
    () => {
      loadInvoice();
    },
    [
      id
    ]
  );

  /* =========================================
     SEND
  ========================================= */

  async function sendInvoice() {
    if (
      !invoice
    ) {
      return;
    }

    setSending(
      true
    );

    const toastId =
      toast.loading(
        "Sending invoice..."
      );

    try {
      await api(
        `/invoices/${invoice._id}/send`,
        {
          method:
            "POST"
        }
      );

      toast.success(
        "Invoice sent successfully.",
        {
          id:
            toastId
        }
      );

      await loadInvoice();

    } catch (error) {
      toast.error(
        error.message ||
        "Unable to send invoice.",
        {
          id:
            toastId
        }
      );

    } finally {
      setSending(
        false
      );
    }
  }

  /* =========================================
     MARK PAID
  ========================================= */

  async function markPaid() {
    if (
      !invoice
    ) {
      return;
    }

    if (
      invoice.status ===
      "paid"
    ) {
      toast.success(
        "Invoice is already paid."
      );

      return;
    }

    setMarkingPaid(
      true
    );

    const toastId =
      toast.loading(
        "Updating invoice status..."
      );

    try {
      await api(
        `/invoices/${invoice._id}/status`,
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
            toastId
        }
      );

      await loadInvoice();

    } catch (error) {
      toast.error(
        error.message ||
        "Unable to mark invoice as paid.",
        {
          id:
            toastId
        }
      );

    } finally {
      setMarkingPaid(
        false
      );
    }
  }

  /* =========================================
     GENERATE / VIEW PDF
  ========================================= */

  async function generatePdf() {
    if (
      !invoice
    ) {
      return;
    }

    const token =
      localStorage.getItem(
        "token"
      );

    if (
      !token
    ) {
      toast.error(
        "Please sign in again."
      );

      return;
    }

    setGeneratingPdf(
      true
    );

    const toastId =
      toast.loading(
        "Generating invoice PDF..."
      );

    try {
      const response =
        await fetch(
          `${API_URL}/invoices/${invoice._id}/generate-pdf`,
          {
            method:
              "POST",

            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

      if (
        !response.ok
      ) {
        let message =
          "Unable to generate PDF.";

        try {
          const errorData =
            await response.json();

          message =
            errorData.message ||
            message;

        } catch {
          // not JSON
        }

        throw new Error(
          message
        );
      }

      const contentType =
        response.headers.get(
          "content-type"
        ) ||
        "";

      if (
        contentType.includes(
          "application/json"
        )
      ) {
        const data =
          await response.json();

        if (
          data.pdfUrl
        ) {
          window.open(
            data.pdfUrl,
            "_blank",
            "noopener,noreferrer"
          );

          toast.success(
            "Invoice PDF ready.",
            {
              id:
                toastId
            }
          );

          return;
        }

        throw new Error(
          "PDF URL was not returned."
        );
      }

      const blob =
        await response.blob();

      const url =
        window.URL.createObjectURL(
          blob
        );

      window.open(
        url,
        "_blank"
      );

      setTimeout(
        () => {
          window.URL.revokeObjectURL(
            url
          );
        },
        30000
      );

      toast.success(
        "Invoice PDF generated.",
        {
          id:
            toastId
        }
      );

    } catch (error) {
      console.error(
        "Generate PDF error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to generate invoice PDF.",
        {
          id:
            toastId
        }
      );

    } finally {
      setGeneratingPdf(
        false
      );
    }
  }

  /* =========================================
     TOTALS
  ========================================= */

  const subtotal =
    useMemo(
      () => {
        if (
          !invoice
        ) {
          return 0;
        }

        if (
          invoice.subtotal !==
            undefined &&
          invoice.subtotal !==
            null
        ) {
          return safeNumber(
            invoice.subtotal
          );
        }

        return (
          invoice.items ||
          []
        ).reduce(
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
        invoice
      ]
    );

  const taxTotal =
    useMemo(
      () => {
        if (
          !invoice
        ) {
          return 0;
        }

        if (
          invoice.taxTotal !==
            undefined &&
          invoice.taxTotal !==
            null
        ) {
          return safeNumber(
            invoice.taxTotal
          );
        }

        return (
          invoice.items ||
          []
        ).reduce(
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
        invoice
      ]
    );

  /* =========================================
     LOADING
  ========================================= */

  if (
    loading
  ) {
    return (
      <div className="invoice-details-loading">

        <RefreshCw
          size={28}
          className="spin-icon"
        />

        <h2>
          Loading invoice...
        </h2>

        <p>
          Preparing invoice details.
        </p>

      </div>
    );
  }

  /* =========================================
     NOT FOUND
  ========================================= */

  if (
    !invoice
  ) {
    return (
      <motion.div
        className="invoice-details-error"
        initial={{
          opacity:
            0,

          scale:
            0.97
        }}
        animate={{
          opacity:
            1,

          scale:
            1
        }}
      >

        <AlertTriangle
          size={28}
        />

        <h2>
          Invoice not found
        </h2>

        <p>
          This invoice may have been removed
          or you may not have access to it.
        </p>

        <button
          type="button"
          className="primary-button"
          onClick={() =>
            navigate(
              "/invoices"
            )
          }
        >
          <ArrowLeft
            size={15}
          />

          Back to Invoices
        </button>

      </motion.div>
    );
  }

  /* =========================================
     NORMALIZATION
  ========================================= */

  const customer =
    invoice.customerId ||
    {};

  const items =
    Array.isArray(
      invoice.items
    )
      ? invoice.items
      : [];

  const template =
    String(
      invoice.template ||
      "classic"
    ).toLowerCase();

  const isGst =
    template ===
    "gst";

  const gst =
    invoice.gstDetails ||
    {};

  const taxMode =
    gst.taxMode ||
    "cgst_sgst";

  const taxableTotal =
    safeNumber(
      gst.taxableTotal
    ) ||
    subtotal;

  const cgstTotal =
    safeNumber(
      gst.cgstTotal
    );

  const sgstTotal =
    safeNumber(
      gst.sgstTotal
    );

  const igstTotal =
    safeNumber(
      gst.igstTotal
    );

  /* =========================================
     UI
  ========================================= */

  return (
    <div className="invoice-details-page">

      {/* =====================================
          TOP BAR
      ===================================== */}

      <motion.div
        className="invoice-details-topbar"
        initial={{
          opacity:
            0,

          y:
            -10
        }}
        animate={{
          opacity:
            1,

          y:
            0
        }}
      >

        <button
          type="button"
          className="invoice-back-button"
          onClick={() =>
            navigate(
              "/invoices"
            )
          }
        >

          <ArrowLeft
            size={16}
          />

          Back to Invoices

        </button>

        <div className="invoice-details-actions">

          <motion.button
            type="button"
            className="secondary"
            onClick={
              generatePdf
            }
            disabled={
              generatingPdf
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

            {generatingPdf ? (
              <RefreshCw
                size={15}
                className="spin-icon"
              />
            ) : (
              <Download
                size={15}
              />
            )}

            {generatingPdf
              ? "Generating..."
              : "View PDF"}

          </motion.button>

          <motion.button
            type="button"
            className="secondary"
            onClick={
              sendInvoice
            }
            disabled={
              sending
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

            {sending ? (
              <RefreshCw
                size={15}
                className="spin-icon"
              />
            ) : (
              <Send
                size={15}
              />
            )}

            {sending
              ? "Sending..."
              : "Send Invoice"}

          </motion.button>

          <motion.button
            type="button"
            className="primary-button"
            onClick={
              markPaid
            }
            disabled={
              markingPaid ||
              invoice.status ===
                "paid"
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

            {markingPaid ? (
              <RefreshCw
                size={15}
                className="spin-icon"
              />
            ) : (
              <CheckCircle2
                size={15}
              />
            )}

            {invoice.status ===
            "paid"
              ? "Paid"
              : markingPaid
                ? "Updating..."
                : "Mark Paid"}

          </motion.button>

        </div>

      </motion.div>

      {/* =====================================
          HERO
      ===================================== */}

      <motion.section
        className={
          `invoice-details-hero invoice-template-hero-${template}`
        }
        initial={{
          opacity:
            0,

          y:
            14
        }}
        animate={{
          opacity:
            1,

          y:
            0
        }}
      >

        <div className="invoice-details-hero-icon">

          {isGst ? (
            <BadgeIndianRupee
              size={26}
            />
          ) : (
            <ReceiptText
              size={26}
            />
          )}

        </div>

        <div className="invoice-details-hero-main">

          <span className="section-eyebrow">

            {isGst
              ? "GST TAX INVOICE"
              : "INVOICE DETAILS"}

          </span>

          <h1>
            {invoice.invoiceNumber}
          </h1>

          <p>

            {isGst
              ? "Review GST, HSN/SAC, taxable values and invoice details."
              : "Review invoice information, customer details and payment status."}

          </p>

        </div>

        <div
          className={
            `invoice-status invoice-status-${invoice.status}`
          }
        >
          {invoice.status}
        </div>

      </motion.section>

      {/* =====================================
          SUMMARY
      ===================================== */}

      <div className="invoice-details-summary-grid">

        <motion.div
          className="invoice-details-summary-card"
          whileHover={{
            y:
              -4
          }}
        >

          <div className="invoice-details-summary-icon">

            <IndianRupee
              size={18}
            />

          </div>

          <div>

            <span>
              Invoice Total
            </span>

            <strong>
              {formatMoney(
                invoice.grandTotal
              )}
            </strong>

          </div>

        </motion.div>

        <motion.div
          className="invoice-details-summary-card"
          whileHover={{
            y:
              -4
          }}
        >

          <div className="invoice-details-summary-icon">

            <CalendarDays
              size={18}
            />

          </div>

          <div>

            <span>
              Issue Date
            </span>

            <strong>
              {formatDate(
                invoice.issueDate ||
                invoice.createdAt
              )}
            </strong>

          </div>

        </motion.div>

        <motion.div
          className="invoice-details-summary-card"
          whileHover={{
            y:
              -4
          }}
        >

          <div className="invoice-details-summary-icon">

            <Clock3
              size={18}
            />

          </div>

          <div>

            <span>
              Due Date
            </span>

            <strong>
              {formatDate(
                invoice.dueDate
              )}
            </strong>

          </div>

        </motion.div>

        <motion.div
          className="invoice-details-summary-card"
          whileHover={{
            y:
              -4
          }}
        >

          <div className="invoice-details-summary-icon">

            <FileText
              size={18}
            />

          </div>

          <div>

            <span>
              Template
            </span>

            <strong className="invoice-template-name">
              {getTemplateLabel(
                template
              )}
            </strong>

          </div>

        </motion.div>

      </div>

      {/* =====================================
          GST INVOICE SHEET
      ===================================== */}

      {isGst && (

        <motion.section
          className="dashboard-card gst-invoice-sheet"
          initial={{
            opacity:
              0,

            y:
              16
          }}
          animate={{
            opacity:
              1,

            y:
              0
          }}
          transition={{
            delay:
              0.05
          }}
        >

          {/* =================================
              GST HEADER
          ================================= */}

          <div className="gst-invoice-title-row">

            <div className="gst-supplier-block">

              <span className="section-eyebrow">
                SUPPLIER / SELLER
              </span>

              <h2>
                {gst.supplierName ||
                  "Company"}
              </h2>

              {gst.supplierAddress && (
                <p>
                  {gst.supplierAddress}
                </p>
              )}

              <div className="gst-inline-details">

                <span>
                  GSTIN
                </span>

                <strong>
                  {gst.supplierGstin ||
                    "Not provided"}
                </strong>

              </div>

              {(gst.supplierState ||
                gst.supplierStateCode) && (

                <div className="gst-inline-details">

                  <span>
                    State
                  </span>

                  <strong>
                    {gst.supplierState ||
                      "—"}

                    {gst.supplierStateCode
                      ? ` (${gst.supplierStateCode})`
                      : ""}
                  </strong>

                </div>

              )}

            </div>

            <div className="gst-tax-invoice-title">

              <span>
                TAX INVOICE
              </span>

              <strong>
                Original for Recipient
              </strong>

            </div>

          </div>

          {/* =================================
              BUYER + INVOICE META
          ================================= */}

          <div className="gst-party-grid">

            <div>

              <span className="gst-party-label">
                BUYER / BILL TO
              </span>

              <strong className="gst-party-name">
                {gst.customerName ||
                  customer.name ||
                  "Customer"}
              </strong>

              {gst.customerAddress && (
                <p>
                  {gst.customerAddress}
                </p>
              )}

              <small>
                GSTIN:{" "}

                <strong>
                  {gst.customerGstin ||
                    "Not provided"}
                </strong>
              </small>

              {(gst.customerState ||
                gst.customerStateCode) && (

                <small>
                  State:{" "}

                  <strong>
                    {gst.customerState ||
                      "—"}

                    {gst.customerStateCode
                      ? ` (${gst.customerStateCode})`
                      : ""}
                  </strong>
                </small>

              )}

            </div>

            <div>

              <span className="gst-party-label">
                INVOICE INFORMATION
              </span>

              <small>
                Invoice Number:{" "}

                <strong>
                  {invoice.invoiceNumber}
                </strong>
              </small>

              <small>
                Invoice Date:{" "}

                <strong>
                  {formatDate(
                    invoice.issueDate
                  )}
                </strong>
              </small>

              <small>
                Due Date:{" "}

                <strong>
                  {formatDate(
                    invoice.dueDate
                  )}
                </strong>
              </small>

              <small>
                Place of Supply:{" "}

                <strong>
                  {gst.placeOfSupply ||
                    "Not provided"}
                </strong>
              </small>

              <small>
                Tax Mode:{" "}

                <strong>
                  {getTaxModeLabel(
                    taxMode
                  )}
                </strong>
              </small>

              <small>
                Reverse Charge:{" "}

                <strong>
                  {gst.reverseCharge
                    ? "Yes"
                    : "No"}
                </strong>
              </small>

            </div>

          </div>

          {/* =================================
              GST ITEM TABLE
          ================================= */}

          <div className="gst-table-wrap">

            <table className="gst-invoice-table">

              <thead>

                <tr>

                  <th>
                    #
                  </th>

                  <th>
                    Description
                  </th>

                  <th>
                    HSN/SAC
                  </th>

                  <th>
                    Qty
                  </th>

                  <th>
                    Unit Rate
                  </th>

                  <th>
                    Taxable Value
                  </th>

                  {taxMode ===
                    "cgst_sgst" && (
                    <>
                      <th>
                        CGST
                      </th>

                      <th>
                        SGST
                      </th>
                    </>
                  )}

                  {taxMode ===
                    "igst" && (
                    <th>
                      IGST
                    </th>
                  )}

                  <th>
                    Total
                  </th>

                </tr>

              </thead>

              <tbody>

                {items.map(
                  (
                    item,
                    index
                  ) => {
                    const taxable =
                      safeNumber(
                        item.taxableValue
                      ) ||
                      (
                        safeNumber(
                          item.quantity
                        ) *
                        safeNumber(
                          item.unitPrice
                        )
                      );

                    let cgstPercent =
                      safeNumber(
                        item.cgstPercent
                      );

                    let sgstPercent =
                      safeNumber(
                        item.sgstPercent
                      );

                    let igstPercent =
                      safeNumber(
                        item.igstPercent
                      );

                    const combinedTax =
                      safeNumber(
                        item.taxPercent
                      );

                    if (
                      taxMode ===
                        "cgst_sgst" &&
                      cgstPercent ===
                        0 &&
                      sgstPercent ===
                        0 &&
                      combinedTax >
                        0
                    ) {
                      cgstPercent =
                        combinedTax /
                        2;

                      sgstPercent =
                        combinedTax /
                        2;
                    }

                    if (
                      taxMode ===
                        "igst" &&
                      igstPercent ===
                        0
                    ) {
                      igstPercent =
                        combinedTax;
                    }

                    const cgstAmount =
                      safeNumber(
                        item.cgstAmount
                      ) ||
                      (
                        taxable *
                        cgstPercent /
                        100
                      );

                    const sgstAmount =
                      safeNumber(
                        item.sgstAmount
                      ) ||
                      (
                        taxable *
                        sgstPercent /
                        100
                      );

                    const igstAmount =
                      safeNumber(
                        item.igstAmount
                      ) ||
                      (
                        taxable *
                        igstPercent /
                        100
                      );

                    const total =
                      taxable +
                      cgstAmount +
                      sgstAmount +
                      igstAmount;

                    return (
                      <motion.tr
                        key={
                          item._id ||
                          index
                        }
                        initial={{
                          opacity:
                            0,

                          y:
                            6
                        }}
                        animate={{
                          opacity:
                            1,

                          y:
                            0
                        }}
                        transition={{
                          delay:
                            index *
                            0.04
                        }}
                      >

                        <td>
                          {index + 1}
                        </td>

                        <td>

                          <strong>
                            {item.description ||
                              "Unnamed item"}
                          </strong>

                          {item.category && (
                            <small className="gst-item-category">
                              {item.category}
                            </small>
                          )}

                        </td>

                        <td>
                          {item.hsnSac ||
                            "—"}
                        </td>

                        <td>
                          {item.quantity}
                        </td>

                        <td>
                          {formatMoney(
                            item.unitPrice
                          )}
                        </td>

                        <td>
                          {formatMoney(
                            taxable
                          )}
                        </td>

                        {taxMode ===
                          "cgst_sgst" && (
                          <>
                            <td>

                              <strong>
                                {cgstPercent}%
                              </strong>

                              <small>
                                {formatMoney(
                                  cgstAmount
                                )}
                              </small>

                            </td>

                            <td>

                              <strong>
                                {sgstPercent}%
                              </strong>

                              <small>
                                {formatMoney(
                                  sgstAmount
                                )}
                              </small>

                            </td>
                          </>
                        )}

                        {taxMode ===
                          "igst" && (

                          <td>

                            <strong>
                              {igstPercent}%
                            </strong>

                            <small>
                              {formatMoney(
                                igstAmount
                              )}
                            </small>

                          </td>

                        )}

                        <td>

                          <strong>
                            {formatMoney(
                              total
                            )}
                          </strong>

                        </td>

                      </motion.tr>
                    );
                  }
                )}

              </tbody>

            </table>

          </div>

          {/* =================================
              GST TOTALS
          ================================= */}

          <div className="gst-total-panel">

            <div>

              <span>
                Taxable Value
              </span>

              <strong>
                {formatMoney(
                  taxableTotal
                )}
              </strong>

            </div>

            {taxMode ===
              "cgst_sgst" && (
              <>
                <div>

                  <span>
                    CGST
                  </span>

                  <strong>
                    {formatMoney(
                      cgstTotal
                    )}
                  </strong>

                </div>

                <div>

                  <span>
                    SGST
                  </span>

                  <strong>
                    {formatMoney(
                      sgstTotal
                    )}
                  </strong>

                </div>
              </>
            )}

            {taxMode ===
              "igst" && (

              <div>

                <span>
                  IGST
                </span>

                <strong>
                  {formatMoney(
                    igstTotal
                  )}
                </strong>

              </div>

            )}

            <div className="gst-grand-total">

              <span>
                Grand Total
              </span>

              <strong>
                {formatMoney(
                  invoice.grandTotal
                )}
              </strong>

            </div>

          </div>

        </motion.section>

      )}

      {/* =====================================
          CUSTOMER + INVOICE INFO
      ===================================== */}

      <div className="invoice-details-info-grid">

        <motion.section
          className="dashboard-card invoice-details-info-card"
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

          <div className="invoice-details-section-header">

            <div>

              <span className="section-eyebrow">
                CUSTOMER
              </span>

              <h2>
                Customer Details
              </h2>

            </div>

            <UserRound
              size={19}
            />

          </div>

          <div className="invoice-customer-profile">

            <div className="invoice-customer-avatar">

              {customer.name
                ?.charAt(0)
                ?.toUpperCase() ||
                "C"}

            </div>

            <div>

              <strong>
                {customer.name ||
                  gst.customerName ||
                  "Unknown customer"}
              </strong>

              <span>
                Invoice recipient
              </span>

            </div>

          </div>

          <div className="invoice-details-info-list">

            <div>

              <Mail
                size={14}
              />

              <span>
                Email
              </span>

              <strong>
                {customer.email ||
                  "Not provided"}
              </strong>

            </div>

            <div>

              <Phone
                size={14}
              />

              <span>
                Phone
              </span>

              <strong>
                {customer.phone ||
                  "Not provided"}
              </strong>

            </div>

            {isGst && (

              <div>

                <BadgeIndianRupee
                  size={14}
                />

                <span>
                  GSTIN
                </span>

                <strong>
                  {gst.customerGstin ||
                    "Not provided"}
                </strong>

              </div>

            )}

          </div>

        </motion.section>

        <motion.section
          className="dashboard-card invoice-details-info-card"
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
              0.06
          }}
        >

          <div className="invoice-details-section-header">

            <div>

              <span className="section-eyebrow">
                BILLING
              </span>

              <h2>
                Invoice Information
              </h2>

            </div>

            <ReceiptText
              size={19}
            />

          </div>

          <div className="invoice-details-info-list">

            <div>

              <Hash
                size={14}
              />

              <span>
                Invoice Number
              </span>

              <strong>
                {invoice.invoiceNumber}
              </strong>

            </div>

            <div>

              <CalendarDays
                size={14}
              />

              <span>
                Created
              </span>

              <strong>
                {formatDate(
                  invoice.createdAt
                )}
              </strong>

            </div>

            <div>

              <WalletCards
                size={14}
              />

              <span>
                Status
              </span>

              <strong className="invoice-details-status-text">
                {invoice.status}
              </strong>

            </div>

            <div>

              <FileText
                size={14}
              />

              <span>
                Source
              </span>

              <strong>
                {invoice.source ||
                  "manual"}
              </strong>

            </div>

          </div>

        </motion.section>

      </div>

      {/* =====================================
          STANDARD LINE ITEMS
          NOT SHOWN FOR GST BECAUSE GST HAS
          ITS OWN TABLE ABOVE
      ===================================== */}

      {!isGst && (

        <motion.section
          className={
            `dashboard-card invoice-details-items-card invoice-template-card-${template}`
          }
          initial={{
            opacity:
              0,

            y:
              16
          }}
          animate={{
            opacity:
              1,

            y:
              0
          }}
          transition={{
            delay:
              0.1
          }}
        >

          <div className="invoice-details-section-header">

            <div>

              <span className="section-eyebrow">
                LINE ITEMS
              </span>

              <h2>
                Invoice Items
              </h2>

              <p>
                Products and services included
                in this invoice.
              </p>

            </div>

            <Package
              size={19}
            />

          </div>

          {items.length ===
          0 ? (

            <div className="invoice-details-empty">

              <Package
                size={28}
              />

              <h3>
                No invoice items
              </h3>

              <p>
                This invoice does not contain
                any line items.
              </p>

            </div>

          ) : (

            <div className="invoice-details-table-wrap">

              <table className="invoice-details-table">

                <thead>

                  <tr>

                    <th>
                      Item
                    </th>

                    <th>
                      Category
                    </th>

                    <th>
                      Qty
                    </th>

                    <th>
                      Price
                    </th>

                    <th>
                      Tax
                    </th>

                    <th>
                      Total
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {items.map(
                    (
                      item,
                      index
                    ) => {
                      const base =
                        safeNumber(
                          item.quantity
                        ) *
                        safeNumber(
                          item.unitPrice
                        );

                      const tax =
                        base *
                        (
                          safeNumber(
                            item.taxPercent
                          ) /
                          100
                        );

                      const total =
                        base +
                        tax;

                      return (
                        <motion.tr
                          key={
                            item._id ||
                            index
                          }
                          initial={{
                            opacity:
                              0,

                            x:
                              -10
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

                          <td>

                            <div className="invoice-item-name">

                              <div className="invoice-item-mini-icon">

                                <Package
                                  size={14}
                                />

                              </div>

                              <span>
                                {item.description ||
                                  "Unnamed item"}
                              </span>

                            </div>

                          </td>

                          <td>
                            {item.category ||
                              "—"}
                          </td>

                          <td>
                            {item.quantity}
                          </td>

                          <td>
                            {formatMoney(
                              item.unitPrice
                            )}
                          </td>

                          <td>

                            <span className="invoice-tax-badge">

                              <Percent
                                size={11}
                              />

                              {item.taxPercent ||
                                0}%

                            </span>

                          </td>

                          <td>

                            <strong>
                              {formatMoney(
                                total
                              )}
                            </strong>

                          </td>

                        </motion.tr>
                      );
                    }
                  )}

                </tbody>

              </table>

            </div>

          )}

          {/* =================================
              STANDARD TOTALS
          ================================= */}

          <div className="invoice-details-total-area">

            <div />

            <div className="invoice-details-totals">

              <div>

                <span>
                  Subtotal
                </span>

                <strong>
                  {formatMoney(
                    subtotal
                  )}
                </strong>

              </div>

              <div>

                <span>
                  Tax
                </span>

                <strong>
                  {formatMoney(
                    taxTotal
                  )}
                </strong>

              </div>

              <div className="invoice-details-grand-total">

                <span>
                  Grand Total
                </span>

                <strong>
                  {formatMoney(
                    invoice.grandTotal
                  )}
                </strong>

              </div>

            </div>

          </div>

        </motion.section>

      )}

      {/* =====================================
          NOTES
      ===================================== */}

      {invoice.notes && (

        <motion.section
          className="dashboard-card invoice-details-notes"
          initial={{
            opacity:
              0,

            y:
              14
          }}
          animate={{
            opacity:
              1,

            y:
              0
          }}
        >

          <div className="invoice-details-section-header">

            <div>

              <span className="section-eyebrow">
                NOTES
              </span>

              <h2>
                Invoice Notes
              </h2>

            </div>

            <FileText
              size={18}
            />

          </div>

          <p>
            {invoice.notes}
          </p>

        </motion.section>

      )}

    </div>
  );
}