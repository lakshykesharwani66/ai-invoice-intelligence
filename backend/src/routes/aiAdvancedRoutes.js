import express from "express";

import {
  auth,
  allowRoles
} from "../middleware/auth.js";

import {
  askGemini
} from "../services/geminiService.js";

import {
  consumeAiUsage
} from "../services/aiUsageService.js";

import {
  ruleCategory
} from "../services/categoryService.js";

import {
  getPeriodData,
  getMonthlyComparison,
  getExpenseAnomalies,
  getCashFlowForecast,
  getSavingsOpportunities,
  getCustomerPaymentRisk,
  getVendorAnalysis,
  runWhatIf,
  evaluateGoal,
  smartExpenseSearch,
  buildRuleBasedFallback
} from "../services/analyticsService.js";

const router = express.Router();

/* =========================================
   ALL ADVANCED AI ROUTES REQUIRE LOGIN
========================================= */

router.use(auth);

/* =========================================
   AI ACCESS

   Owner       ✅
   Accountant  ✅
   Sales       ❌
   Viewer      ❌
========================================= */

router.use(
  allowRoles("accountant")
);

/* =========================================
   SHARED AI EXPLANATION HELPER
========================================= */

async function explain(
  companyId,
  prompt,
  fallback
) {
  const usage =
    await consumeAiUsage(
      companyId
    );

  if (!usage.allowed) {
    return {
      answer: fallback,
      aiUsed: false,
      quota: usage
    };
  }

  try {
    const answer =
      await askGemini(
        prompt
      );

    return {
      answer,
      aiUsed: true,
      quota: usage
    };
  } catch (error) {
    return {
      answer: fallback,
      aiUsed: false,
      quota: usage,
      aiError:
        error.message
    };
  }
}

/* =========================================
   1. AI FINANCIAL COPILOT
========================================= */

router.post(
  "/copilot",
  async (req, res) => {
    try {
      const {
        question,
        startDate,
        endDate
      } = req.body;

      if (!question) {
        return res
          .status(400)
          .json({
            message:
              "question is required"
          });
      }

      const data =
        await getPeriodData(
          req.user.companyId,
          startDate,
          endDate
        );

      const fallback =
        buildRuleBasedFallback(
          data,
          question
        );

      const result =
        await explain(
          req.user.companyId,
          `
You are a financial copilot for a small-business invoice platform.

Use only the supplied facts.

Never invent:
- amounts
- trends
- revenue
- expenses
- profit
- losses
- receivables
- overdue amounts

Do not give legal, tax, investment, or accounting advice.

Clearly separate:
1. Facts
2. Possible explanations
3. Practical next steps

Facts:

${JSON.stringify(
  {
    metrics:
      data.metrics,

    expenseByCategory:
      data.expenseByCategory,

    expenseByVendor:
      data.expenseByVendor
  },
  null,
  2
)}

Question:

${question}
`,
          fallback
        );

      return res.json({
        data: {
          metrics:
            data.metrics,

          expenseByCategory:
            data.expenseByCategory
        },

        ...result
      });
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   2. MONTHLY BUSINESS HEALTH
========================================= */

router.get(
  "/monthly-health",
  async (req, res) => {
    try {
      const target =
        req.query.date
          ? new Date(
              req.query.date
            )
          : new Date();

      const comparison =
        await getMonthlyComparison(
          req.user.companyId,
          target
        );

      const fallback =
        `Current revenue is ₹${comparison.current.revenue}, expenses are ₹${comparison.current.totalExpenses}, and profit/loss is ₹${comparison.current.profitLoss}.`;

      const result =
        await explain(
          req.user.companyId,
          `
Create a concise monthly business health report using only this JSON:

${JSON.stringify(
  comparison,
  null,
  2
)}

Include:
- revenue
- expenses
- profit/loss
- receivables
- overdue risk
- major month-over-month changes
- 3 practical actions

Use the phrase "possible action" for suggestions.
`,
          fallback
        );

      return res.json({
        comparison,
        ...result
      });
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   3. EXPENSE CATEGORIZATION
========================================= */

router.post(
  "/categorize-expense",
  async (req, res) => {
    try {
      const text =
        `${
          req.body.title ||
          ""
        } ${
          req.body.vendor ||
          ""
        } ${
          req.body.notes ||
          ""
        }`.trim();

      if (!text) {
        return res
          .status(400)
          .json({
            message:
              "Expense description is required"
          });
      }

      const rule =
        ruleCategory(
          text
        );

      if (
        rule.confidence ===
        "high"
      ) {
        return res.json({
          ...rule,
          aiUsed: false
        });
      }

      const usage =
        await consumeAiUsage(
          req.user.companyId
        );

      if (!usage.allowed) {
        return res.json({
          category:
            "other",

          confidence:
            "low",

          source:
            "fallback",

          aiUsed:
            false,

          quota:
            usage
        });
      }

      try {
        const answer =
          await askGemini(
            `
Classify this expense into exactly one category:

rent
salary
cloud
software
travel
utilities
hardware
marketing
office
tax
other

Return ONLY the category word.

Expense:
${text}
`
          );

        const allowed = [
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
        ];

        const normalized =
          answer
            .trim()
            .toLowerCase();

        const category =
          allowed.includes(
            normalized
          )
            ? normalized
            : "other";

        return res.json({
          category,

          confidence:
            "medium",

          source:
            "gemini",

          aiUsed:
            true,

          quota:
            usage
        });
      } catch (error) {
        return res.json({
          category:
            "other",

          confidence:
            "low",

          source:
            "fallback",

          aiUsed:
            false,

          quota:
            usage,

          aiError:
            error.message
        });
      }
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   4. SPENDING ANOMALIES
========================================= */

router.get(
  "/anomalies",
  async (req, res) => {
    try {
      const anomalies =
        await getExpenseAnomalies(
          req.user.companyId
        );

      const fallback =
        anomalies.length
          ? `${anomalies.length} unusual expense(s) were detected statistically.`
          : "No strong statistical anomalies were detected.";

      const result =
        await explain(
          req.user.companyId,
          `
Explain these statistically detected spending anomalies in plain language.

Do not call them fraud.

Say they are items worth reviewing.

Data:

${JSON.stringify(
  anomalies.slice(
    0,
    20
  ),
  null,
  2
)}
`,
          fallback
        );

      return res.json({
        anomalies,
        ...result
      });
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   5. CASH-FLOW FORECAST
========================================= */

router.get(
  "/cashflow-forecast",
  async (req, res) => {
    try {
      const months =
        Math.max(
          1,
          Math.min(
            6,
            Number(
              req.query.months ||
              3
            )
          )
        );

      const forecast =
        await getCashFlowForecast(
          req.user.companyId,
          months
        );

      const fallback =
        `Forecast uses a ${forecast.method}. Estimated monthly net cash flow is ₹${forecast.forecast[0]?.expectedNetCashFlow || 0}.`;

      const result =
        await explain(
          req.user.companyId,
          `
Explain this cash-flow forecast.

State clearly:
- it is an estimate
- it is not a guarantee
- mention the method
- mention the main risk or limitation

Data:

${JSON.stringify(
  forecast,
  null,
  2
)}
`,
          fallback
        );

      return res.json({
        forecast,
        ...result
      });
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   6. SAVINGS OPPORTUNITIES
========================================= */

router.get(
  "/savings-opportunities",
  async (req, res) => {
    try {
      const opportunities =
        await getSavingsOpportunities(
          req.user.companyId
        );

      const fallback =
        opportunities.length
          ? `${opportunities.length} possible savings area(s) were identified from spending changes.`
          : "No strong savings opportunity was detected from the current comparison.";

      const result =
        await explain(
          req.user.companyId,
          `
Review these calculated spending changes and suggest possible savings opportunities.

Never promise guaranteed savings.

Data:

${JSON.stringify(
  opportunities,
  null,
  2
)}
`,
          fallback
        );

      return res.json({
        opportunities,
        ...result
      });
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   7. CUSTOMER PAYMENT RISK
========================================= */

router.get(
  "/customer-payment-risk",
  async (req, res) => {
    try {
      const risks =
        await getCustomerPaymentRisk(
          req.user.companyId
        );

      const fallback =
        risks.length
          ? `Highest calculated payment risk: ${risks[0].customerName} (${risks[0].risk}).`
          : "Not enough customer payment history.";

      const result =
        await explain(
          req.user.companyId,
          `
Explain these rule-based customer payment risk scores.

Do not:
- claim creditworthiness
- make lending decisions

Use the score only to prioritize invoice follow-up.

Data:

${JSON.stringify(
  risks.slice(
    0,
    20
  ),
  null,
  2
)}
`,
          fallback
        );

      return res.json({
        risks,
        ...result
      });
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   8. VENDOR ANALYSIS
========================================= */

router.get(
  "/vendor-analysis",
  async (req, res) => {
    try {
      const analysis =
        await getVendorAnalysis(
          req.user.companyId,
          req.query.startDate,
          req.query.endDate
        );

      const fallback =
        analysis.topVendor
          ? `Top vendor by recorded spend is ${analysis.topVendor.vendor} at ₹${analysis.topVendor.totalSpend}.`
          : "No vendor expense data found.";

      const result =
        await explain(
          req.user.companyId,
          `
Summarize vendor spending using only this calculated data.

Mention:
- concentration
- vendors worth reviewing

Do not claim wrongdoing.

Data:

${JSON.stringify(
  analysis,
  null,
  2
)}
`,
          fallback
        );

      return res.json({
        analysis,
        ...result
      });
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   9. WHAT-IF ANALYSIS
========================================= */

router.post(
  "/what-if",
  async (req, res) => {
    try {
      const {
        category,
        reductionPercent
      } = req.body;

      if (!category) {
        return res
          .status(400)
          .json({
            message:
              "category is required"
          });
      }

      const scenario =
        await runWhatIf(
          req.user.companyId,
          category,
          reductionPercent
        );

      const fallback =
        `Reducing ${category} expenses by ${scenario.reductionPercent}% would save an estimated ₹${scenario.estimatedSavings} and change estimated profit/loss to ₹${scenario.estimatedProfitLoss}.`;

      const result =
        await explain(
          req.user.companyId,
          `
Explain this what-if scenario.

Do not change any numbers.

State clearly that it is an estimate.

Data:

${JSON.stringify(
  scenario,
  null,
  2
)}
`,
          fallback
        );

      return res.json({
        scenario,
        ...result
      });
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   10. GOAL ASSISTANT
========================================= */

router.post(
  "/goal-assistant",
  async (req, res) => {
    try {
      const {
        targetMonthlyProfit
      } = req.body;

      if (
        targetMonthlyProfit ===
          undefined ||
        targetMonthlyProfit ===
          null
      ) {
        return res
          .status(400)
          .json({
            message:
              "targetMonthlyProfit is required"
          });
      }

      const goal =
        await evaluateGoal(
          req.user.companyId,
          targetMonthlyProfit
        );

      const fallback =
        goal.achieved
          ? `The current recorded profit/loss already meets the target of ₹${goal.targetMonthlyProfit}.`
          : `The gap to the target is ₹${goal.gap}.`;

      const result =
        await explain(
          req.user.companyId,
          `
The business has this monthly profit goal:

${JSON.stringify(
  goal,
  null,
  2
)}

Suggest measurable areas to investigate.

Do not:
- invent savings
- guarantee the target
`,
          fallback
        );

      return res.json({
        goal,
        ...result
      });
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   11. NATURAL-LANGUAGE REPORT BUILDER
========================================= */

router.post(
  "/report-builder",
  async (req, res) => {
    try {
      const {
        startDate,
        endDate,
        request
      } = req.body;

      const data =
        await getPeriodData(
          req.user.companyId,
          startDate,
          endDate
        );

      const fallback =
        buildRuleBasedFallback(
          data,
          request
        );

      const result =
        await explain(
          req.user.companyId,
          `
Build a business report for this requested period using only these calculated facts.

Requested report:

${request || "Revenue, expenses, profit/loss, receivables, overdue invoices"}

Data:

${JSON.stringify(
  {
    metrics:
      data.metrics,

    expenseByCategory:
      data.expenseByCategory,

    expenseByVendor:
      data.expenseByVendor
  },
  null,
  2
)}

Use headings and concise bullet points.
`,
          fallback
        );

      return res.json({
        data: {
          metrics:
            data.metrics,

          expenseByCategory:
            data.expenseByCategory,

          expenseByVendor:
            data.expenseByVendor
        },

        ...result
      });
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   12. AI SMART SEARCH
========================================= */

router.post(
  "/smart-search",
  async (req, res) => {
    try {
      const {
        question
      } = req.body;

      if (!question) {
        return res
          .status(400)
          .json({
            message:
              "question is required"
          });
      }

      const usage =
        await consumeAiUsage(
          req.user.companyId
        );

      if (!usage.allowed) {
        return res
          .status(429)
          .json({
            message:
              "Daily AI limit reached",

            quota:
              usage
          });
      }

      let filters = {};

      try {
        const answer =
          await askGemini(
            `
Convert the user's expense search request into JSON only.

Allowed keys:
- category
- vendor
- minAmount
- maxAmount
- startDate
- endDate

Allowed categories:
rent
salary
cloud
software
travel
utilities
hardware
marketing
office
tax
other

Dates must be YYYY-MM-DD.

Do not include MongoDB operators.

Request:

${question}
`
          );

        const cleaned =
          answer
            .replace(
              /```json|```/g,
              ""
            )
            .trim();

        filters =
          JSON.parse(
            cleaned
          );
      } catch (error) {
        return res
          .status(400)
          .json({
            message:
              "Could not understand the search request",

            details:
              error.message
          });
      }

      const allowed = [
        "category",
        "vendor",
        "minAmount",
        "maxAmount",
        "startDate",
        "endDate"
      ];

      filters =
        Object.fromEntries(
          Object.entries(
            filters
          ).filter(
            ([key]) =>
              allowed.includes(
                key
              )
          )
        );

      const results =
        await smartExpenseSearch(
          req.user.companyId,
          filters
        );

      return res.json({
        filters,
        results,
        quota: usage
      });
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

export default router;