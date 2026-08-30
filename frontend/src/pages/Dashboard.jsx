import React, {
  useEffect,
  useState
} from "react";

import {
  useNavigate
} from "react-router-dom";

import {
  motion
} from "motion/react";

import BlackHole
  from "../components/BlackHole.jsx";

import SkeletonCard
  from "../components/SkeletonCard.jsx";

import AnimatedNumber
  from "../components/AnimatedNumber.jsx";

import {
  IndianRupee,
  Wallet,
  TrendingUp,
  Clock3,
  AlertTriangle,
  ReceiptText,
  Sparkles,
  ArrowRight,
  RefreshCw
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

import {
  api
} from "../api.js";

export default function Dashboard() {
  const navigate =
    useNavigate();

  const [
    data,
    setData
  ] = useState(null);

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    error,
    setError
  ] = useState("");

  /* =========================================
     LOAD DASHBOARD
  ========================================= */

  async function loadDashboard() {
    setLoading(true);

    setError("");

    try {
      const result =
        await api(
          "/dashboard"
        );

      setData(
        result
      );

    } catch (err) {
      console.error(
        "Dashboard load error:",
        err
      );

      setError(
        err.message ||
        "Unable to load dashboard."
      );

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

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
     LOADING
  ========================================= */

  if (loading) {
    return (
      <div className="dashboard-loading-page">

        <div className="dashboard-loading-hero">

          <div className="dashboard-loading-title" />

          <div className="dashboard-loading-text" />

          <div className="dashboard-loading-text short" />

        </div>

        <div className="dashboard-loading-stats">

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

        <div className="dashboard-loading-panels">

          <SkeletonCard
            lines={4}
          />

          <SkeletonCard
            lines={4}
          />

        </div>

      </div>
    );
  }

  /* =========================================
     ERROR
  ========================================= */

  if (error) {
    return (
      <motion.div
        className="dashboard-error-card"
        initial={{
          opacity: 0,
          scale: 0.96
        }}
        animate={{
          opacity: 1,
          scale: 1
        }}
      >

        <div className="dashboard-error-icon">

          <AlertTriangle
            size={24}
          />

        </div>

        <h2>
          Unable to load dashboard
        </h2>

        <p>
          {error}
        </p>

        <motion.button
          type="button"
          className="primary-button"
          onClick={
            loadDashboard
          }
          whileHover={{
            y: -2
          }}
          whileTap={{
            scale: 0.96
          }}
        >

          <RefreshCw
            size={15}
          />

          Try Again

        </motion.button>

      </motion.div>
    );
  }

  /* =========================================
     DATA
  ========================================= */

  const revenue =
    Number(
      data?.revenue || 0
    );

  const expenses =
    Number(
      data?.totalExpenses ||
      0
    );

  const profit =
    Number(
      data?.profitLoss ||
      0
    );

  const outstanding =
    Number(
      data?.outstanding ||
      0
    );

  const overdueAmount =
    Number(
      data?.overdueAmount ||
      0
    );

  const overdueCount =
    Number(
      data?.overdueCount ||
      0
    );

  const invoiceCount =
    Number(
      data?.invoiceCount ||
      0
    );

  const paidInvoiceCount =
    Number(
      data?.paidInvoiceCount ||
      0
    );

  const expenseCount =
    Number(
      data?.expenseCount ||
      0
    );

  const margin =
    data?.marginPercent !==
      null &&
    data?.marginPercent !==
      undefined
      ? Number(
          data.marginPercent
        )
      : null;

  /* =========================================
     CHART DATA
  ========================================= */

  const financialChart = [
    {
      name:
        "Revenue",

      amount:
        revenue
    },

    {
      name:
        "Expenses",

      amount:
        expenses
    },

    {
      name:
        "Profit",

      amount:
        profit
    },

    {
      name:
        "Outstanding",

      amount:
        outstanding
    }
  ];

  /* =========================================
     EXPENSE CATEGORIES
  ========================================= */

  const expenseCategories =
    Object.entries(
      data?.expenseByCategory ||
      {}
    ).sort(
      (
        a,
        b
      ) =>
        Number(
          b[1]
        ) -
        Number(
          a[1]
        )
    );

  /* =========================================
     METRIC CARDS
  ========================================= */

  const metrics = [
    {
      title:
        "Paid Revenue",

      value:
        revenue,

      icon:
        IndianRupee,

      prefix:
        "₹",

      subtitle:
        `${paidInvoiceCount} paid invoice${
          paidInvoiceCount === 1
            ? ""
            : "s"
        }`,

      tone:
        "purple"
    },

    {
      title:
        "Total Expenses",

      value:
        expenses,

      icon:
        Wallet,

      prefix:
        "₹",

      subtitle:
        `${expenseCount} recorded expense${
          expenseCount === 1
            ? ""
            : "s"
        }`,

      tone:
        "blue"
    },

    {
      title:
        "Profit / Loss",

      value:
        profit,

      icon:
        TrendingUp,

      prefix:
        "₹",

      subtitle:
        profit >= 0
          ? "Current recorded profit"
          : "Current recorded loss",

      tone:
        profit >= 0
          ? "green"
          : "red"
    },

    {
      title:
        "Outstanding",

      value:
        outstanding,

      icon:
        Clock3,

      prefix:
        "₹",

      subtitle:
        "Awaiting customer payment",

      tone:
        "amber"
    }
  ];

  /* =========================================
     PAYMENT STATUS
  ========================================= */

  const paymentItems = [
    {
      title:
        "Total Invoices",

      value:
        invoiceCount,

      icon:
        ReceiptText,

      color:
        "purple"
    },

    {
      title:
        "Paid Invoices",

      value:
        paidInvoiceCount,

      icon:
        IndianRupee,

      color:
        "green"
    },

    {
      title:
        "Overdue Invoices",

      value:
        overdueCount,

      icon:
        AlertTriangle,

      color:
        "warning"
    },

    {
      title:
        "Overdue Amount",

      value:
        overdueAmount,

      money:
        true,

      icon:
        Clock3,

      color:
        "purple"
    }
  ];

  return (
    <div className="dashboard-page">

      {/* =====================================
          HERO
      ===================================== */}

      <motion.section
        className="dashboard-hero"
        initial={{
          opacity: 0,
          y: -14
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          duration: 0.5
        }}
      >

        <BlackHole />

        <div className="dashboard-hero-content">

          <span className="page-label">
            BUSINESS OVERVIEW
          </span>

          <h1>
            Financial Dashboard
          </h1>

          <p>
            Track your revenue,
            expenses, profit and invoice
            performance from one place.
          </p>

          <div className="dashboard-hero-badges">

            <motion.span
              whileHover={{
                scale: 1.04
              }}
            >

              <Sparkles
                size={13}
              />

              AI Powered

            </motion.span>

            <motion.span
              whileHover={{
                scale: 1.04
              }}
            >

              Live Financial Data

            </motion.span>

          </div>

        </div>

        <motion.button
          type="button"
          className="primary-button dashboard-hero-button"
          onClick={() =>
            navigate(
              "/invoices"
            )
          }
          whileHover={{
            y: -3,
            scale: 1.04,
            boxShadow:
              "0 14px 35px rgba(124,58,237,.35)"
          }}
          whileTap={{
            scale: 0.97
          }}
        >

          <ReceiptText
            size={17}
          />

          Manage Invoices

        </motion.button>

      </motion.section>

      {/* =====================================
          METRICS
      ===================================== */}

      <div className="dashboard-metric-grid">

        {metrics.map(
          (
            metric,
            index
          ) => {
            const Icon =
              metric.icon;

            return (
              <motion.div
                key={
                  metric.title
                }
                className="dashboard-metric-entrance"
                initial={{
                  opacity: 0,
                  y: 18,
                  scale: 0.97
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1
                }}
                transition={{
                  delay:
                    0.06 +
                    index *
                      0.07,

                  duration:
                    0.4
                }}
              >

                <motion.div
                  className={
                    `dashboard-metric-card dashboard-metric-${metric.tone}`
                  }
                  whileHover={{
                    y: -6,
                    scale: 1.025,
                    rotateX: 2,
                    rotateY: -2
                  }}
                  whileTap={{
                    scale: 0.99
                  }}
                  transition={{
                    type:
                      "spring",

                    stiffness:
                      260,

                    damping:
                      20
                  }}
                  style={{
                    transformPerspective:
                      1100
                  }}
                >

                  <div className="dashboard-metric-shine" />

                  <div className="dashboard-metric-icon">

                    <Icon
                      size={20}
                    />

                  </div>

                  <div className="dashboard-metric-main">

                    <span>
                      {metric.title}
                    </span>

                    <strong>

                      <AnimatedNumber
                        value={
                          metric.value
                        }
                        prefix={
                          metric.prefix
                        }
                        decimals={
                          0
                        }
                      />

                    </strong>

                    <small>
                      {metric.subtitle}
                    </small>

                  </div>

                </motion.div>

              </motion.div>
            );
          }
        )}

      </div>

      {/* =====================================
          CHART + AI
      ===================================== */}

      <motion.div
        className="dashboard-grid"
        initial={{
          opacity: 0,
          y: 20
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          delay: 0.18
        }}
      >

        {/* =====================================
            CHART
        ===================================== */}

        <motion.section
          className="dashboard-card chart-card"
          whileHover={{
            y: -4
          }}
        >

          <div className="card-header">

            <div>

              <span className="section-eyebrow">
                FINANCIAL PERFORMANCE
              </span>

              <h2>
                Business Overview
              </h2>

              <p>
                Current values calculated
                from your recorded data.
              </p>

            </div>

          </div>

          <motion.div
            className="chart-container"
            initial={{
              opacity: 0,
              scale: 0.96
            }}
            animate={{
              opacity: 1,
              scale: 1
            }}
            transition={{
              delay: 0.25,
              duration: 0.5
            }}
          >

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
                  stroke="#29293a"
                  vertical={
                    false
                  }
                />

                <XAxis
                  dataKey="name"
                  stroke="#71717a"
                  tickLine={
                    false
                  }
                  axisLine={
                    false
                  }
                />

                <YAxis
                  stroke="#71717a"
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
                      formatMoney(
                        value
                      ),

                      "Amount"
                    ]
                  }
                  contentStyle={{
                    background:
                      "#15151f",

                    border:
                      "1px solid #29293a",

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
                    1100
                  }
                  animationBegin={
                    150
                  }
                />

              </BarChart>

            </ResponsiveContainer>

          </motion.div>

        </motion.section>

        {/* =====================================
            AI
        ===================================== */}

        <motion.section
          className="dashboard-card ai-card"
          whileHover={{
            y: -5,
            scale: 1.01
          }}
        >

          <motion.div
            className="ai-card-icon"
            animate={{
              y: [
                0,
                -5,
                0
              ],

              rotate: [
                0,
                3,
                -3,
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

            <Sparkles
              size={22}
            />

          </motion.div>

          <span className="ai-card-label">
            GEMINI POWERED
          </span>

          <h2>
            AI Financial Intelligence
          </h2>

          <p>
            Ask questions about your
            business, detect unusual
            spending, analyze payment
            risk, forecast cash flow
            and explore savings
            opportunities.
          </p>

          <div className="ai-card-stats">

            <motion.div
              whileHover={{
                scale:
                  1.04
              }}
            >

              <span>
                Profit Margin
              </span>

              <strong>

                {margin !== null ? (

                  <AnimatedNumber
                    value={
                      margin
                    }
                    suffix="%"
                    decimals={
                      1
                    }
                  />

                ) : (

                  "N/A"

                )}

              </strong>

            </motion.div>

            <motion.div
              whileHover={{
                scale:
                  1.04
              }}
            >

              <span>
                Overdue
              </span>

              <strong>

                <AnimatedNumber
                  value={
                    overdueCount
                  }
                />

              </strong>

            </motion.div>

          </div>

          <motion.button
            type="button"
            className="ai-button"
            onClick={() =>
              navigate(
                "/ai-intelligence"
              )
            }
            whileHover={{
              x:
                4
            }}
            whileTap={{
              scale:
                0.97
            }}
          >

            Open AI Intelligence

            <ArrowRight
              size={16}
            />

          </motion.button>

        </motion.section>

      </motion.div>

      {/* =====================================
          LOWER GRID
      ===================================== */}

      <motion.div
        className="dashboard-bottom-grid"
        initial={{
          opacity: 0,
          y: 20
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          delay: 0.26
        }}
      >

        {/* =====================================
            EXPENSE CATEGORIES
        ===================================== */}

        <motion.section
          className="dashboard-card"
          whileHover={{
            y:
              -4
          }}
        >

          <div className="card-header">

            <div>

              <span className="section-eyebrow">
                EXPENSE ANALYSIS
              </span>

              <h2>
                Expenses by Category
              </h2>

              <p>
                Where your business is
                currently spending money.
              </p>

            </div>

          </div>

          {expenseCategories.length ===
          0 ? (

            <motion.div
              className="empty-state"
              initial={{
                opacity:
                  0
              }}
              animate={{
                opacity:
                  1
              }}
            >

              <Wallet
                size={28}
              />

              <h3>
                No expenses recorded
              </h3>

              <p>
                Add expenses to see your
                category breakdown and
                AI spending analysis.
              </p>

              <motion.button
                type="button"
                onClick={() =>
                  navigate(
                    "/expenses"
                  )
                }
                whileHover={{
                  scale:
                    1.04
                }}
                whileTap={{
                  scale:
                    0.97
                }}
              >

                Add Expenses

              </motion.button>

            </motion.div>

          ) : (

            <div className="category-list">

              {expenseCategories.map(
                (
                  [
                    category,
                    amount
                  ],
                  index
                ) => {
                  const percentage =
                    expenses > 0
                      ? (
                          Number(
                            amount
                          ) /
                          expenses
                        ) *
                        100
                      : 0;

                  return (
                    <motion.div
                      className="category-item"
                      key={
                        category
                      }
                      initial={{
                        opacity:
                          0,

                        x:
                          -15
                      }}
                      animate={{
                        opacity:
                          1,

                        x:
                          0
                      }}
                      transition={{
                        delay:
                          0.2 +
                          index *
                            0.06
                      }}
                      whileHover={{
                        x:
                          3
                      }}
                    >

                      <div className="category-row">

                        <span>
                          {category}
                        </span>

                        <strong>
                          {formatMoney(
                            amount
                          )}
                        </strong>

                      </div>

                      <div className="progress-track">

                        <motion.div
                          className="progress-value"
                          initial={{
                            width:
                              0
                          }}
                          animate={{
                            width:
                              `${Math.min(
                                percentage,
                                100
                              )}%`
                          }}
                          transition={{
                            duration:
                              0.9,

                            delay:
                              0.25 +
                              index *
                                0.05
                          }}
                        />

                      </div>

                    </motion.div>
                  );
                }
              )}

            </div>
          )}

        </motion.section>

        {/* =====================================
            PAYMENT STATUS
        ===================================== */}

        <motion.section
          className="dashboard-card"
          whileHover={{
            y:
              -4
          }}
        >

          <div className="card-header">

            <div>

              <span className="section-eyebrow">
                INVOICE HEALTH
              </span>

              <h2>
                Payment Status
              </h2>

              <p>
                Quick overview of your
                receivables.
              </p>

            </div>

          </div>

          <div className="payment-summary">

            {paymentItems.map(
              (
                item,
                index
              ) => {
                const Icon =
                  item.icon;

                return (
                  <motion.div
                    className="payment-summary-item"
                    key={
                      item.title
                    }
                    initial={{
                      opacity:
                        0,

                      y:
                        12
                    }}
                    animate={{
                      opacity:
                        1,

                      y:
                        0
                    }}
                    transition={{
                      delay:
                        0.3 +
                        index *
                          0.07
                    }}
                    whileHover={{
                      scale:
                        1.03,

                      y:
                        -2
                    }}
                  >

                    <div
                      className={
                        `summary-icon ${item.color}`
                      }
                    >

                      <Icon
                        size={19}
                      />

                    </div>

                    <div>

                      <span>
                        {item.title}
                      </span>

                      <strong>

                        <AnimatedNumber
                          value={
                            item.value
                          }
                          prefix={
                            item.money
                              ? "₹"
                              : ""
                          }
                        />

                      </strong>

                    </div>

                  </motion.div>
                );
              }
            )}

          </div>

        </motion.section>

      </motion.div>

    </div>
  );
}