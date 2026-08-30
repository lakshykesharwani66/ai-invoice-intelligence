import React, {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  motion
} from "motion/react";

import toast from "react-hot-toast";

import {
  IndianRupee,
  Wallet,
  TrendingUp,
  Percent,
  Clock3,
  AlertTriangle,
  ReceiptText,
  Layers3,
  Sparkles,
  CalendarDays,
  Download,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  Filter,
  RotateCcw,
  BarChart3
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from "recharts";

import {
  api,
  API_URL
} from "../api.js";

import PageHeader
  from "../components/PageHeader.jsx";

import SkeletonCard
  from "../components/SkeletonCard.jsx";

const reportColors = [
  "#8b5cf6",
  "#3b82f6",
  "#22c55e",
  "#f59e0b",
  "#14b8a6",
  "#f43f5e",
  "#ec4899"
];

/* =========================================
   DATE HELPERS
========================================= */

function formatDateInput(
  date
) {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1
    ).padStart(
      2,
      "0"
    );

  const day =
    String(
      date.getDate()
    ).padStart(
      2,
      "0"
    );

  return `${year}-${month}-${day}`;
}

function getMonthRange() {
  const now =
    new Date();

  const start =
    new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

  return {
    startDate:
      formatDateInput(
        start
      ),

    endDate:
      formatDateInput(
        now
      )
  };
}

function getLast30Days() {
  const now =
    new Date();

  const start =
    new Date(now);

  start.setDate(
    now.getDate() - 29
  );

  return {
    startDate:
      formatDateInput(
        start
      ),

    endDate:
      formatDateInput(
        now
      )
  };
}

function getYearRange() {
  const now =
    new Date();

  const start =
    new Date(
      now.getFullYear(),
      0,
      1
    );

  return {
    startDate:
      formatDateInput(
        start
      ),

    endDate:
      formatDateInput(
        now
      )
  };
}

/* =========================================
   REPORT METRIC
========================================= */

function ReportMetric({
  icon: Icon,
  label,
  value,
  accent = "purple",
  delay = 0
}) {
  return (
    <motion.div
      className={
        `report-metric report-${accent}`
      }
      initial={{
        opacity: 0,
        y: 16,
        scale: 0.98
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1
      }}
      transition={{
        delay:
          delay / 1000,
        duration: 0.35
      }}
      whileHover={{
        y: -4,
        scale: 1.015
      }}
    >

      <div className="report-metric-icon">
        <Icon size={19} />
      </div>

      <div className="report-metric-content">

        <span>
          {label}
        </span>

        <strong>
          {value}
        </strong>

      </div>

    </motion.div>
  );
}

/* =========================================
   REPORTS PAGE
========================================= */

export default function Reports() {
  const defaultRange =
    getMonthRange();

  const [
    data,
    setData
  ] = useState(null);

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    exporting,
    setExporting
  ] = useState("");

  const [
    filters,
    setFilters
  ] = useState({
    startDate:
      defaultRange.startDate,

    endDate:
      defaultRange.endDate
  });

  const [
    appliedFilters,
    setAppliedFilters
  ] = useState({
    startDate:
      defaultRange.startDate,

    endDate:
      defaultRange.endDate
  });

  /* =========================================
     MONEY
  ========================================= */

  function money(value) {
    return `₹${Number(
      value || 0
    ).toLocaleString(
      "en-IN"
    )}`;
  }

  /* =========================================
     LOAD REPORT
  ========================================= */

  async function loadReport(
    range = appliedFilters,
    showToast = false
  ) {
    setLoading(true);

    try {
      const params =
        new URLSearchParams();

      if (
        range.startDate
      ) {
        params.set(
          "startDate",
          range.startDate
        );
      }

      if (
        range.endDate
      ) {
        params.set(
          "endDate",
          range.endDate
        );
      }

      const query =
        params.toString();

      const result =
        await api(
          `/dashboard${
            query
              ? `?${query}`
              : ""
          }`
        );

      setData(
        result
      );

      if (
        showToast
      ) {
        toast.success(
          "Report updated."
        );
      }

    } catch (error) {
      console.error(
        "Report load error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to load report."
      );

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReport(
      appliedFilters
    );
  }, []);

  /* =========================================
     FILTERS
  ========================================= */

  function updateFilter(
    field,
    value
  ) {
    setFilters(
      prev => ({
        ...prev,
        [field]: value
      })
    );
  }

  async function applyFilters(
    e
  ) {
    e?.preventDefault();

    if (
      filters.startDate &&
      filters.endDate &&
      filters.startDate >
        filters.endDate
    ) {
      toast.error(
        "Start date cannot be after end date."
      );

      return;
    }

    const next = {
      ...filters
    };

    setAppliedFilters(
      next
    );

    await loadReport(
      next,
      true
    );
  }

  async function setQuickRange(
    range
  ) {
    setFilters(
      range
    );

    setAppliedFilters(
      range
    );

    await loadReport(
      range,
      true
    );
  }

  async function clearFilters() {
    const empty = {
      startDate: "",
      endDate: ""
    };

    setFilters(
      empty
    );

    setAppliedFilters(
      empty
    );

    await loadReport(
      empty,
      true
    );
  }

  /* =========================================
     EXPORT
  ========================================= */

  async function downloadExport(
    type
  ) {
    const token =
      localStorage.getItem(
        "token"
      );

    if (!token) {
      toast.error(
        "Please sign in again."
      );

      return;
    }

    const endpoint =
      type === "xlsx"
        ? "/exports/invoices.xlsx"
        : "/exports/invoices.csv";

    const filename =
      type === "xlsx"
        ? "invoices.xlsx"
        : "invoices.csv";

    setExporting(
      type
    );

    const toastId =
      toast.loading(
        type === "xlsx"
          ? "Preparing Excel export..."
          : "Preparing CSV export..."
      );

    try {
      const response =
        await fetch(
          `${API_URL}${endpoint}`,
          {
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
          "Unable to export report.";

        try {
          const errorData =
            await response.json();

          message =
            errorData.message ||
            message;
        } catch {
          // ignore JSON parsing failure
        }

        throw new Error(
          message
        );
      }

      const blob =
        await response.blob();

      const url =
        window.URL.createObjectURL(
          blob
        );

      const link =
        document.createElement(
          "a"
        );

      link.href =
        url;

      link.download =
        filename;

      document.body.appendChild(
        link
      );

      link.click();

      link.remove();

      window.URL.revokeObjectURL(
        url
      );

      toast.success(
        type === "xlsx"
          ? "Excel report downloaded."
          : "CSV report downloaded.",
        {
          id: toastId
        }
      );

    } catch (error) {
      console.error(
        "Export error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to download report.",
        {
          id: toastId
        }
      );

    } finally {
      setExporting("");
    }
  }

  /* =========================================
     CATEGORY DATA
  ========================================= */

  const categories =
    useMemo(() => {
      return Object.entries(
        data?.expenseByCategory ||
        {}
      ).map(
        (
          [
            name,
            value
          ]
        ) => ({
          name,
          value:
            Number(
              value || 0
            )
        })
      );
    }, [data]);

  /* =========================================
     CHART DATA
  ========================================= */

  const financialChart =
    data
      ? [
          {
            name:
              "Revenue",

            amount:
              Number(
                data.revenue ||
                0
              )
          },

          {
            name:
              "Expenses",

            amount:
              Number(
                data.totalExpenses ||
                0
              )
          },

          {
            name:
              "Profit",

            amount:
              Number(
                data.profitLoss ||
                0
              )
          },

          {
            name:
              "Outstanding",

            amount:
              Number(
                data.outstanding ||
                0
              )
          }
        ]
      : [];

  return (
    <div className="reports-page">

      {/* =====================================
          PAGE HEADER
      ===================================== */}

      <PageHeader
        eyebrow="FINANCIAL ANALYTICS"
        title="Financial Reports"
        description="Analyze revenue, expenses, profit, receivables and invoice health for any selected period."
        icon={BarChart3}
        action={
          <div className="reports-header-badge">

            <Sparkles
              size={15}
            />

            <div>

              <span>
                AI READY
              </span>

              <strong>
                Business insights
              </strong>

            </div>

          </div>
        }
      />

      {/* =====================================
          FILTER + EXPORT
      ===================================== */}

      <motion.section
        className="dashboard-card reports-filter-card"
        initial={{
          opacity: 0,
          y: 14
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
      >

        <div className="reports-filter-header">

          <div>

            <span className="section-eyebrow">
              REPORT PERIOD
            </span>

            <h2>
              Filter financial data
            </h2>

            <p>
              Choose a custom period or
              use a quick range.
            </p>

          </div>

          <div className="reports-export-actions">

            <motion.button
              type="button"
              className="report-export-button"
              disabled={
                !!exporting
              }
              onClick={() =>
                downloadExport(
                  "csv"
                )
              }
              whileHover={{
                y: -2
              }}
              whileTap={{
                scale: 0.96
              }}
            >

              {exporting ===
              "csv" ? (
                <RefreshCw
                  size={15}
                  className="spin-icon"
                />
              ) : (
                <FileText
                  size={15}
                />
              )}

              CSV

            </motion.button>

            <motion.button
              type="button"
              className="report-export-button report-export-excel"
              disabled={
                !!exporting
              }
              onClick={() =>
                downloadExport(
                  "xlsx"
                )
              }
              whileHover={{
                y: -2
              }}
              whileTap={{
                scale: 0.96
              }}
            >

              {exporting ===
              "xlsx" ? (
                <RefreshCw
                  size={15}
                  className="spin-icon"
                />
              ) : (
                <FileSpreadsheet
                  size={15}
                />
              )}

              Excel

            </motion.button>

          </div>

        </div>

        <form
          className="reports-filter-form"
          onSubmit={
            applyFilters
          }
        >

          <div className="reports-date-field">

            <label>
              Start Date
            </label>

            <div className="reports-date-input">

              <CalendarDays
                size={15}
              />

              <input
                type="date"
                value={
                  filters.startDate
                }
                onChange={e =>
                  updateFilter(
                    "startDate",
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          <div className="reports-date-field">

            <label>
              End Date
            </label>

            <div className="reports-date-input">

              <CalendarDays
                size={15}
              />

              <input
                type="date"
                value={
                  filters.endDate
                }
                onChange={e =>
                  updateFilter(
                    "endDate",
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          <motion.button
            type="submit"
            className="primary-button reports-apply-button"
            disabled={
              loading
            }
            whileHover={{
              y: -2
            }}
            whileTap={{
              scale: 0.96
            }}
          >
            <Filter
              size={15}
            />

            Apply
          </motion.button>

          <motion.button
            type="button"
            className="secondary reports-clear-button"
            onClick={
              clearFilters
            }
            whileHover={{
              y: -2
            }}
            whileTap={{
              scale: 0.96
            }}
          >
            <RotateCcw
              size={14}
            />

            All Time
          </motion.button>

        </form>

        <div className="reports-quick-ranges">

          <span>
            Quick range:
          </span>

          <button
            type="button"
            onClick={() =>
              setQuickRange(
                getMonthRange()
              )
            }
          >
            This Month
          </button>

          <button
            type="button"
            onClick={() =>
              setQuickRange(
                getLast30Days()
              )
            }
          >
            Last 30 Days
          </button>

          <button
            type="button"
            onClick={() =>
              setQuickRange(
                getYearRange()
              )
            }
          >
            This Year
          </button>

        </div>

      </motion.section>

      {/* =====================================
          LOADING
      ===================================== */}

      {loading ? (

        <>
          <div className="reports-skeleton-grid">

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

            <SkeletonCard
              lines={2}
              compact
            />

          </div>

          <div className="reports-loading-panels">

            <SkeletonCard
              lines={4}
            />

            <SkeletonCard
              lines={4}
            />

          </div>
        </>

      ) : data ? (

        <>
          {/* =====================================
              METRICS
          ===================================== */}

          <div className="reports-metrics-grid">

            <ReportMetric
              icon={
                IndianRupee
              }
              label="Paid Revenue"
              value={money(
                data.revenue
              )}
              accent="purple"
              delay={0}
            />

            <ReportMetric
              icon={Wallet}
              label="Total Expenses"
              value={money(
                data.totalExpenses
              )}
              accent="blue"
              delay={70}
            />

            <ReportMetric
              icon={
                TrendingUp
              }
              label="Profit / Loss"
              value={money(
                data.profitLoss
              )}
              accent={
                Number(
                  data.profitLoss
                ) >= 0
                  ? "green"
                  : "red"
              }
              delay={140}
            />

            <ReportMetric
              icon={
                Percent
              }
              label="Profit Margin"
              value={
                data.marginPercent !==
                  null &&
                data.marginPercent !==
                  undefined
                  ? `${data.marginPercent}%`
                  : "N/A"
              }
              accent="orange"
              delay={210}
            />

            <ReportMetric
              icon={Clock3}
              label="Outstanding"
              value={money(
                data.outstanding
              )}
              accent="teal"
              delay={280}
            />

            <ReportMetric
              icon={
                AlertTriangle
              }
              label="Overdue Amount"
              value={money(
                data.overdueAmount
              )}
              accent="red"
              delay={350}
            />

            <ReportMetric
              icon={
                ReceiptText
              }
              label="Total Invoices"
              value={
                data.invoiceCount ||
                0
              }
              accent="indigo"
              delay={420}
            />

            <ReportMetric
              icon={
                Layers3
              }
              label="Expenses Recorded"
              value={
                data.expenseCount ||
                0
              }
              accent="pink"
              delay={490}
            />

          </div>

          {/* =====================================
              CHARTS
          ===================================== */}

          <div className="reports-main-grid">

            <motion.div
              className="report-panel report-chart-panel"
              initial={{
                opacity: 0,
                y: 15
              }}
              animate={{
                opacity: 1,
                y: 0
              }}
            >

              <div className="report-panel-header">

                <div>

                  <span>
                    PERFORMANCE
                  </span>

                  <h2>
                    Financial Overview
                  </h2>

                  <p>
                    Financial values for
                    the selected period.
                  </p>

                </div>

              </div>

              <div className="report-chart-wrap">

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >

                  <BarChart
                    data={
                      financialChart
                    }
                  >

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#26334a"
                      vertical={
                        false
                      }
                    />

                    <XAxis
                      dataKey="name"
                      stroke="#718096"
                      tickLine={
                        false
                      }
                      axisLine={
                        false
                      }
                    />

                    <YAxis
                      stroke="#718096"
                      tickLine={
                        false
                      }
                      axisLine={
                        false
                      }
                    />

                    <Tooltip
                      formatter={
                        value => [
                          money(
                            value
                          ),
                          "Amount"
                        ]
                      }
                      contentStyle={{
                        background:
                          "#111b2c",

                        border:
                          "1px solid #26334a",

                        borderRadius:
                          "12px",

                        color:
                          "#f8fafc"
                      }}
                    />

                    <Bar
                      dataKey="amount"
                      fill="#8b5cf6"
                      radius={[
                        8,
                        8,
                        0,
                        0
                      ]}
                      animationDuration={
                        900
                      }
                    />

                  </BarChart>

                </ResponsiveContainer>

              </div>

            </motion.div>

            {/* EXPENSE PIE */}

            <motion.div
              className="report-panel"
              initial={{
                opacity: 0,
                y: 15
              }}
              animate={{
                opacity: 1,
                y: 0
              }}
              transition={{
                delay: 0.08
              }}
            >

              <div className="report-panel-header">

                <div>

                  <span>
                    EXPENSE MIX
                  </span>

                  <h2>
                    Expenses by Category
                  </h2>

                </div>

              </div>

              {categories.length ===
              0 ? (

                <div className="report-empty">

                  <Wallet
                    size={30}
                  />

                  <h3>
                    No expense data yet
                  </h3>

                  <p>
                    Add expenses to unlock
                    your category breakdown.
                  </p>

                </div>

              ) : (

                <div className="expense-visual">

                  <div className="report-donut">

                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >

                      <PieChart>

                        <Pie
                          data={
                            categories
                          }
                          dataKey="value"
                          nameKey="name"
                          innerRadius={
                            55
                          }
                          outerRadius={
                            80
                          }
                          paddingAngle={
                            4
                          }
                          animationDuration={
                            900
                          }
                        >

                          {categories.map(
                            (
                              _,
                              index
                            ) => (
                              <Cell
                                key={
                                  index
                                }
                                fill={
                                  reportColors[
                                    index %
                                    reportColors.length
                                  ]
                                }
                              />
                            )
                          )}

                        </Pie>

                      </PieChart>

                    </ResponsiveContainer>

                  </div>

                  <div className="expense-legend">

                    {categories.map(
                      (
                        category,
                        index
                      ) => (
                        <div
                          className="expense-legend-row"
                          key={
                            category.name
                          }
                        >

                          <span
                            className="legend-dot"
                            style={{
                              background:
                                reportColors[
                                  index %
                                  reportColors.length
                                ]
                            }}
                          />

                          <div>

                            <span>
                              {category.name}
                            </span>

                            <strong>
                              {money(
                                category.value
                              )}
                            </strong>

                          </div>

                        </div>
                      )
                    )}

                  </div>

                </div>
              )}

            </motion.div>

          </div>

          {/* =====================================
              BUSINESS SUMMARY
          ===================================== */}

          <motion.div
            className="report-panel business-summary-panel"
            initial={{
              opacity: 0,
              y: 15
            }}
            animate={{
              opacity: 1,
              y: 0
            }}
            transition={{
              delay: 0.12
            }}
          >

            <div className="report-panel-header">

              <div>

                <span>
                  SUMMARY
                </span>

                <h2>
                  Business Summary
                </h2>

                <p>
                  Key figures from the
                  selected financial period.
                </p>

              </div>

            </div>

            <div className="business-summary-grid">

              <div>
                <span>
                  Revenue
                </span>

                <strong>
                  {money(
                    data.revenue
                  )}
                </strong>
              </div>

              <div>
                <span>
                  Expenses
                </span>

                <strong>
                  {money(
                    data.totalExpenses
                  )}
                </strong>
              </div>

              <div>
                <span>
                  Profit / Loss
                </span>

                <strong
                  className={
                    Number(
                      data.profitLoss
                    ) >= 0
                      ? "summary-positive"
                      : "summary-negative"
                  }
                >
                  {money(
                    data.profitLoss
                  )}
                </strong>
              </div>

              <div>
                <span>
                  Outstanding
                </span>

                <strong>
                  {money(
                    data.outstanding
                  )}
                </strong>
              </div>

              <div>
                <span>
                  Overdue
                </span>

                <strong>
                  {money(
                    data.overdueAmount
                  )}
                </strong>
              </div>

              <div>
                <span>
                  Overdue Invoices
                </span>

                <strong>
                  {data.overdueCount ||
                    0}
                </strong>
              </div>

            </div>

          </motion.div>

        </>

      ) : (

        <div className="report-error-card">

          <AlertTriangle
            size={22}
          />

          <h2>
            No report data available
          </h2>

          <p>
            Try selecting another
            reporting period.
          </p>

        </div>

      )}

    </div>
  );
}