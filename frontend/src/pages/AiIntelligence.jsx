import React, { useState } from "react";
import ReactMarkdown from "react-markdown";

import {
  MessageSquareText,
  BarChart3,
  PieChart,
  TriangleAlert,
  CalendarDays,
  Target,
  ShieldCheck,
  UsersRound,
  SlidersHorizontal,
  Goal,
  FileText,
  Search,
  Sparkles,
  ArrowRight,
  IndianRupee,
  Wallet,
  TrendingUp,
  Clock3
} from "lucide-react";

import { api } from "../api.js";

const featureMeta = [
  {
    id: 1,
    title: "AI Financial Copilot",
    description: "Ask any financial question in natural language.",
    icon: MessageSquareText,
    theme: "purple"
  },
  {
    id: 2,
    title: "Monthly Business Health",
    description: "Generate a clear monthly business health report.",
    icon: BarChart3,
    theme: "blue"
  },
  {
    id: 3,
    title: "Expense Categorization",
    description: "Automatically suggest expense categories using AI.",
    icon: PieChart,
    theme: "green"
  },
  {
    id: 4,
    title: "Spending Anomalies",
    description: "Detect unusual spending patterns worth reviewing.",
    icon: TriangleAlert,
    theme: "orange"
  },
  {
    id: 5,
    title: "Cash-Flow Forecast",
    description: "Estimate upcoming cash flow from recorded history.",
    icon: CalendarDays,
    theme: "violet"
  },
  {
    id: 6,
    title: "Savings Opportunities",
    description: "Find possible areas where spending can be reviewed.",
    icon: Target,
    theme: "teal"
  },
  {
    id: 7,
    title: "Customer Payment Risk",
    description: "Analyze late-payment behavior for invoice follow-up.",
    icon: ShieldCheck,
    theme: "red"
  },
  {
    id: 8,
    title: "Vendor Analysis",
    description: "Analyze vendor spending and concentration.",
    icon: UsersRound,
    theme: "blue"
  },
  {
    id: 9,
    title: "What-If Analysis",
    description: "Simulate expense reductions and see the impact.",
    icon: SlidersHorizontal,
    theme: "pink"
  },
  {
    id: 10,
    title: "Goal Assistant",
    description: "Compare your current profit with a business target.",
    icon: Goal,
    theme: "green"
  },
  {
    id: 11,
    title: "Natural-Language Report Builder",
    description: "Create business reports from plain-language requests.",
    icon: FileText,
    theme: "indigo"
  },
  {
    id: 12,
    title: "AI Smart Search",
    description: "Search expenses using natural-language filters.",
    icon: Search,
    theme: "orange"
  }
];

function FeatureCard({
  meta,
  children
}) {
  const Icon = meta.icon;

  return (
    <div className={`ai-feature-card theme-${meta.theme}`}>
      <div className="ai-feature-icon">
        <Icon size={24} />
      </div>

      <div className="ai-feature-number">
        {meta.id}.
      </div>

      <h3>{meta.title}</h3>

      <p>{meta.description}</p>

      <div className="ai-feature-action">
        {children}
      </div>
    </div>
  );
}

function Metric({
  icon: Icon,
  title,
  value,
  theme
}) {
  return (
    <div className={`ai-result-metric metric-${theme}`}>
      <div className="ai-result-metric-icon">
        <Icon size={19} />
      </div>

      <div>
        <span>{title}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

export default function AiIntelligence() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeFeature, setActiveFeature] =
    useState("Financial Copilot");

  const [copilot, setCopilot] =
    useState("Why did I make a loss this month?");

  const [expenseText, setExpenseText] =
    useState("AWS EC2 server");

  const [whatIf, setWhatIf] =
    useState({
      category: "software",
      reductionPercent: 20
    });

  const [goal, setGoal] =
    useState(100000);

  const [report, setReport] =
    useState(
      "Create a report showing revenue, expenses, profit/loss and overdue invoices."
    );

  const [search, setSearch] =
    useState(
      "Find software expenses above 10000 from the last three months"
    );

  async function run(
    feature,
    path,
    options = {}
  ) {
    setLoading(true);
    setActiveFeature(feature);
    setResult(null);

    try {
      const data =
        await api(path, options);

      setResult(data);
    } catch (error) {
      setResult({
        error:
          error.message ||
          "Something went wrong."
      });
    } finally {
      setLoading(false);
    }
  }

  const metrics =
    result?.data?.metrics;

  function money(value) {
    return `₹${Number(
      value || 0
    ).toLocaleString("en-IN")}`;
  }

  return (
    <div className="ai-intelligence-page">

      {/* HERO */}

      <div className="ai-intelligence-hero">

        <div className="ai-intelligence-title">

          <div className="ai-title-icon">
            <Sparkles size={23} />
          </div>

          <div>
            <span className="page-label">
              GEMINI POWERED
            </span>

            <h1>
              AI Financial Intelligence
            </h1>

            <p>
              Turn your invoice, expense and
              payment data into explanations,
              forecasts and actionable business
              insights.
            </p>
          </div>

        </div>

        <div className="ai-assistant-banner">

          <div className="ai-assistant-orb">
            <Sparkles size={31} />
          </div>

          <div className="ai-assistant-copy">
            <span>
              YOUR AI FINANCE ASSISTANT
            </span>

            <h3>
              Ask questions about your business
            </h3>

            <p>
              Gemini explains your financial
              data while your backend performs
              the calculations.
            </p>

            <button
              onClick={() =>
                document
                  .getElementById(
                    "financial-copilot-card"
                  )
                  ?.scrollIntoView({
                    behavior: "smooth"
                  })
              }
            >
              Ask Anything
              <ArrowRight size={15} />
            </button>
          </div>

        </div>

      </div>

      {/* 12 AI FEATURE CARDS */}

      <div className="ai-feature-grid">

        <div id="financial-copilot-card">
          <FeatureCard meta={featureMeta[0]}>
            <textarea
              rows="3"
              value={copilot}
              onChange={e =>
                setCopilot(e.target.value)
              }
            />

            <button
              onClick={() =>
                run(
                  "Financial Copilot",
                  "/ai12/copilot",
                  {
                    method: "POST",
                    body: JSON.stringify({
                      question: copilot
                    })
                  }
                )
              }
            >
              Ask Copilot
              <ArrowRight size={14} />
            </button>
          </FeatureCard>
        </div>

        <FeatureCard meta={featureMeta[1]}>
          <button
            onClick={() =>
              run(
                "Monthly Business Health",
                "/ai12/monthly-health"
              )
            }
          >
            Generate Report
            <ArrowRight size={14} />
          </button>
        </FeatureCard>

        <FeatureCard meta={featureMeta[2]}>
          <input
            value={expenseText}
            onChange={e =>
              setExpenseText(
                e.target.value
              )
            }
          />

          <button
            onClick={() =>
              run(
                "Expense Categorization",
                "/ai12/categorize-expense",
                {
                  method: "POST",
                  body: JSON.stringify({
                    title: expenseText
                  })
                }
              )
            }
          >
            Categorize
            <ArrowRight size={14} />
          </button>
        </FeatureCard>

        <FeatureCard meta={featureMeta[3]}>
          <button
            onClick={() =>
              run(
                "Spending Anomalies",
                "/ai12/anomalies"
              )
            }
          >
            Detect Now
            <ArrowRight size={14} />
          </button>
        </FeatureCard>

        <FeatureCard meta={featureMeta[4]}>
          <button
            onClick={() =>
              run(
                "Cash-Flow Forecast",
                "/ai12/cashflow-forecast?months=3"
              )
            }
          >
            Forecast Now
            <ArrowRight size={14} />
          </button>
        </FeatureCard>

        <FeatureCard meta={featureMeta[5]}>
          <button
            onClick={() =>
              run(
                "Savings Opportunities",
                "/ai12/savings-opportunities"
              )
            }
          >
            Find Opportunities
            <ArrowRight size={14} />
          </button>
        </FeatureCard>

        <FeatureCard meta={featureMeta[6]}>
          <button
            onClick={() =>
              run(
                "Customer Payment Risk",
                "/ai12/customer-payment-risk"
              )
            }
          >
            Analyze Risk
            <ArrowRight size={14} />
          </button>
        </FeatureCard>

        <FeatureCard meta={featureMeta[7]}>
          <button
            onClick={() =>
              run(
                "Vendor Analysis",
                "/ai12/vendor-analysis"
              )
            }
          >
            Analyze Vendors
            <ArrowRight size={14} />
          </button>
        </FeatureCard>

        <FeatureCard meta={featureMeta[8]}>
          <select
            value={whatIf.category}
            onChange={e =>
              setWhatIf({
                ...whatIf,
                category:
                  e.target.value
              })
            }
          >
            {[
              "rent",
              "salary",
              "cloud",
              "software",
              "travel",
              "utilities",
              "hardware",
              "marketing",
              "office",
              "tax",
              "other"
            ].map(category => (
              <option
                key={category}
                value={category}
              >
                {category}
              </option>
            ))}
          </select>

          <input
            type="number"
            value={
              whatIf.reductionPercent
            }
            onChange={e =>
              setWhatIf({
                ...whatIf,
                reductionPercent:
                  Number(
                    e.target.value
                  )
              })
            }
          />

          <button
            onClick={() =>
              run(
                "What-If Analysis",
                "/ai12/what-if",
                {
                  method: "POST",
                  body:
                    JSON.stringify(
                      whatIf
                    )
                }
              )
            }
          >
            Run Scenario
            <ArrowRight size={14} />
          </button>
        </FeatureCard>

        <FeatureCard meta={featureMeta[9]}>
          <input
            type="number"
            value={goal}
            onChange={e =>
              setGoal(
                Number(
                  e.target.value
                )
              )
            }
          />

          <button
            onClick={() =>
              run(
                "Goal Assistant",
                "/ai12/goal-assistant",
                {
                  method: "POST",
                  body:
                    JSON.stringify({
                      targetMonthlyProfit:
                        goal
                    })
                }
              )
            }
          >
            Analyze Goal
            <ArrowRight size={14} />
          </button>
        </FeatureCard>

        <FeatureCard meta={featureMeta[10]}>
          <textarea
            rows="3"
            value={report}
            onChange={e =>
              setReport(
                e.target.value
              )
            }
          />

          <button
            onClick={() =>
              run(
                "Report Builder",
                "/ai12/report-builder",
                {
                  method: "POST",
                  body:
                    JSON.stringify({
                      request: report
                    })
                }
              )
            }
          >
            Build Report
            <ArrowRight size={14} />
          </button>
        </FeatureCard>

        <FeatureCard meta={featureMeta[11]}>
          <textarea
            rows="3"
            value={search}
            onChange={e =>
              setSearch(
                e.target.value
              )
            }
          />

          <button
            onClick={() =>
              run(
                "Smart Search",
                "/ai12/smart-search",
                {
                  method: "POST",
                  body:
                    JSON.stringify({
                      question: search
                    })
                }
              )
            }
          >
            Search Expenses
            <ArrowRight size={14} />
          </button>
        </FeatureCard>

      </div>

      {/* RESULT */}

      <div className="ai-result-panel">

        <div className="ai-result-header">

          <div>
            <span className="section-eyebrow">
              LIVE ANALYSIS
            </span>

            <h2>
              {activeFeature} Result
            </h2>

            <p>
              Real-time financial overview
              based on your recorded business
              data.
            </p>
          </div>

          {result?.quota && (
            <div className="ai-usage-pill">
              AI Usage:
              {" "}
              {result.quota.used}
              /
              {result.quota.limit}
            </div>
          )}

        </div>

        {loading && (
          <div className="ai-loading">
            <div className="loading-spinner" />

            <p>
              Analyzing your business data...
            </p>
          </div>
        )}

        {!loading && result?.error && (
          <div className="ai-error-box">
            {result.error}
          </div>
        )}

        {!loading && !result && (
          <div className="ai-empty-result">

            <Sparkles size={30} />

            <h3>
              Choose an AI tool above
            </h3>

            <p>
              Run any feature to see its
              financial analysis here.
            </p>

          </div>
        )}

        {!loading && metrics && (
          <div className="ai-result-metrics">

            <Metric
              title="Revenue"
              value={money(
                metrics.revenue
              )}
              icon={IndianRupee}
              theme="purple"
            />

            <Metric
              title="Expenses"
              value={money(
                metrics.totalExpenses
              )}
              icon={Wallet}
              theme="blue"
            />

            <Metric
              title="Profit / Loss"
              value={money(
                metrics.profitLoss
              )}
              icon={TrendingUp}
              theme="green"
            />

            <Metric
              title="Margin"
              value={
                metrics.marginPercent !==
                  null &&
                metrics.marginPercent !==
                  undefined
                  ? `${metrics.marginPercent}%`
                  : "N/A"
              }
              icon={PieChart}
              theme="orange"
            />

            <Metric
              title="Outstanding"
              value={money(
                metrics.outstanding
              )}
              icon={Clock3}
              theme="teal"
            />

            <Metric
              title="Overdue"
              value={money(
                metrics.overdueAmount
              )}
              icon={TriangleAlert}
              theme="red"
            />

          </div>
        )}

        {!loading &&
          result?.category && (
            <div className="ai-special-result">
              <span>
                Suggested Category
              </span>

              <strong>
                {result.category}
              </strong>

              <small>
                Confidence:
                {" "}
                {result.confidence ||
                  "N/A"}
              </small>
            </div>
          )}

        {!loading &&
          result?.scenario && (
            <div className="ai-mini-result-grid">

              <Metric
                title="Current Spend"
                value={money(
                  result.scenario
                    .currentCategorySpend
                )}
                icon={Wallet}
                theme="blue"
              />

              <Metric
                title="Estimated Savings"
                value={money(
                  result.scenario
                    .estimatedSavings
                )}
                icon={TrendingUp}
                theme="green"
              />

              <Metric
                title="Estimated Profit"
                value={money(
                  result.scenario
                    .estimatedProfitLoss
                )}
                icon={IndianRupee}
                theme="purple"
              />

            </div>
          )}

        {!loading &&
          result?.answer && (
            <div className="ai-analysis-card">

              <div className="ai-analysis-title">
                <Sparkles size={18} />

                <h3>
                  Gemini Analysis
                </h3>

                {result.aiUsed !==
                  undefined && (
                  <span
                    className={
                      result.aiUsed
                        ? "ai-live"
                        : "ai-fallback"
                    }
                  >
                    {result.aiUsed
                      ? "AI Generated"
                      : "Fallback"}
                  </span>
                )}
              </div>

              <div className="ai-markdown">
                <ReactMarkdown>
                  {result.answer}
                </ReactMarkdown>
              </div>

            </div>
          )}

      </div>

    </div>
  );
}