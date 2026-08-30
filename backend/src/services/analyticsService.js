import Invoice from "../models/Invoice.js";
import Expense from "../models/Expense.js";
import Customer from "../models/Customer.js";

const num = (v) => Number(v || 0);
const round = (v) => Number(Number(v || 0).toFixed(2));

export function startOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}
export function endOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}
export function addMonths(date, n) {
  return new Date(date.getFullYear(), date.getMonth() + n, 1);
}
function mean(values) {
  return values.length ? values.reduce((a,b)=>a+b,0)/values.length : 0;
}
function std(values) {
  if (values.length < 2) return 0;
  const m = mean(values);
  return Math.sqrt(values.reduce((s,v)=>s+(v-m)**2,0)/values.length);
}
function pctChange(current, previous) {
  if (previous === 0) return current === 0 ? 0 : 100;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export async function getPeriodData(companyId, startDate, endDate) {
  const invoiceQuery = { companyId };
  const expenseQuery = { companyId };

  if (startDate || endDate) {
    invoiceQuery.issueDate = {};
    expenseQuery.expenseDate = {};
    if (startDate) {
      invoiceQuery.issueDate.$gte = new Date(startDate);
      expenseQuery.expenseDate.$gte = new Date(startDate);
    }
    if (endDate) {
      invoiceQuery.issueDate.$lte = new Date(endDate);
      expenseQuery.expenseDate.$lte = new Date(endDate);
    }
  }

  const [invoices, expenses] = await Promise.all([
    Invoice.find(invoiceQuery).populate("customerId").lean(),
    Expense.find(expenseQuery).lean()
  ]);

  const paidInvoices = invoices.filter(i => i.status === "paid");
  const revenue = paidInvoices.reduce((s,i)=>s+num(i.grandTotal),0);
  const totalExpenses = expenses.reduce((s,e)=>s+num(e.amount),0);
  const outstanding = invoices.filter(i=>i.status!=="paid").reduce((s,i)=>s+num(i.grandTotal),0);
  const overdueInvoices = invoices.filter(i=>i.status==="overdue");
  const overdueAmount = overdueInvoices.reduce((s,i)=>s+num(i.grandTotal),0);

  const expenseByCategory = {};
  const expenseByVendor = {};
  for (const e of expenses) {
    const category = e.category || "other";
    const vendor = (e.vendor || "Unknown").trim() || "Unknown";
    expenseByCategory[category] = (expenseByCategory[category] || 0) + num(e.amount);
    expenseByVendor[vendor] = (expenseByVendor[vendor] || 0) + num(e.amount);
  }

  return {
    invoices,
    expenses,
    metrics: {
      revenue: round(revenue),
      totalExpenses: round(totalExpenses),
      profitLoss: round(revenue-totalExpenses),
      marginPercent: revenue ? round(((revenue-totalExpenses)/revenue)*100) : null,
      outstanding: round(outstanding),
      overdueAmount: round(overdueAmount),
      overdueCount: overdueInvoices.length,
      invoiceCount: invoices.length,
      paidInvoiceCount: paidInvoices.length,
      expenseCount: expenses.length
    },
    expenseByCategory: Object.fromEntries(Object.entries(expenseByCategory).map(([k,v])=>[k,round(v)])),
    expenseByVendor: Object.fromEntries(Object.entries(expenseByVendor).map(([k,v])=>[k,round(v)]))
  };
}

export async function getMonthlyComparison(companyId, targetDate = new Date()) {
  const curStart = startOfMonth(targetDate);
  const curEnd = endOfMonth(targetDate);
  const prevDate = addMonths(targetDate,-1);
  const prevStart = startOfMonth(prevDate);
  const prevEnd = endOfMonth(prevDate);

  const [current, previous] = await Promise.all([
    getPeriodData(companyId, curStart, curEnd),
    getPeriodData(companyId, prevStart, prevEnd)
  ]);

  return {
    current: current.metrics,
    previous: previous.metrics,
    changes: {
      revenuePct: round(pctChange(current.metrics.revenue, previous.metrics.revenue)),
      expensesPct: round(pctChange(current.metrics.totalExpenses, previous.metrics.totalExpenses)),
      profitPct: round(pctChange(current.metrics.profitLoss, previous.metrics.profitLoss)),
      outstandingPct: round(pctChange(current.metrics.outstanding, previous.metrics.outstanding))
    },
    currentExpenseByCategory: current.expenseByCategory,
    previousExpenseByCategory: previous.expenseByCategory
  };
}

export async function getExpenseAnomalies(companyId) {
  const expenses = await Expense.find({ companyId }).sort({ expenseDate: 1 }).lean();
  const groups = {};
  for (const e of expenses) {
    const key = ((e.vendor || e.category || "other") + "").toLowerCase();
    groups[key] ||= [];
    groups[key].push(e);
  }

  const results = [];
  for (const [group, list] of Object.entries(groups)) {
    if (list.length < 4) continue;
    const amounts = list.map(e=>num(e.amount));
    const m = mean(amounts);
    const s = std(amounts);
    if (!s) continue;

    for (const e of list) {
      const z = (num(e.amount)-m)/s;
      if (z >= 2) {
        results.push({
          expenseId: e._id,
          title: e.title,
          vendor: e.vendor,
          category: e.category,
          amount: num(e.amount),
          group,
          average: round(m),
          zScore: round(z),
          reason: "Amount is unusually high compared with historical expenses in the same vendor/category group."
        });
      }
    }
  }
  return results.sort((a,b)=>b.zScore-a.zScore);
}

export async function getSavingsOpportunities(companyId) {
  const now = new Date();
  const cur = await getPeriodData(companyId, startOfMonth(now), endOfMonth(now));
  const prevDate = addMonths(now,-1);
  const prev = await getPeriodData(companyId, startOfMonth(prevDate), endOfMonth(prevDate));

  const categories = new Set([
    ...Object.keys(cur.expenseByCategory),
    ...Object.keys(prev.expenseByCategory)
  ]);

  const opportunities = [];
  for (const category of categories) {
    const current = num(cur.expenseByCategory[category]);
    const previous = num(prev.expenseByCategory[category]);
    if (current <= 0) continue;

    const changePct = round(pctChange(current, previous));
    if (changePct >= 15 || current >= Math.max(cur.metrics.totalExpenses * 0.25, 10000)) {
      opportunities.push({
        category,
        currentSpend: round(current),
        previousSpend: round(previous),
        changePct,
        note: "Possible savings opportunity. Review this category; savings are not guaranteed."
      });
    }
  }
  return opportunities.sort((a,b)=>b.currentSpend-a.currentSpend);
}

export async function getVendorAnalysis(companyId, startDate, endDate) {
  const data = await getPeriodData(companyId, startDate, endDate);
  const vendors = Object.entries(data.expenseByVendor)
    .map(([vendor,total])=>({ vendor, totalSpend: round(total) }))
    .sort((a,b)=>b.totalSpend-a.totalSpend);

  return {
    vendors,
    topVendor: vendors[0] || null,
    totalVendorSpend: round(vendors.reduce((s,v)=>s+v.totalSpend,0))
  };
}

export async function getCustomerPaymentRisk(companyId) {
  const invoices = await Invoice.find({ companyId }).populate("customerId").lean();
  const byCustomer = {};

  for (const inv of invoices) {
    const id = inv.customerId?._id?.toString() || inv.customerId?.toString();
    if (!id) continue;
    const name = inv.customerId?.name || "Unknown customer";
    byCustomer[id] ||= { customerId:id, customerName:name, total:0, paid:0, latePaid:0, overdueOpen:0, avgDaysLate:0, lateness:[] };
    const c = byCustomer[id];
    c.total++;

    if (inv.status === "paid") {
      c.paid++;
      if (inv.paidDate && inv.dueDate) {
        const days = Math.max(0, Math.ceil((new Date(inv.paidDate)-new Date(inv.dueDate))/86400000));
        c.lateness.push(days);
        if (days > 0) c.latePaid++;
      }
    } else if (inv.status === "overdue") {
      c.overdueOpen++;
    }
  }

  return Object.values(byCustomer).map(c=>{
    const lateRate = c.paid ? c.latePaid/c.paid : 0;
    const avgDaysLate = c.lateness.length ? mean(c.lateness) : 0;
    const score = Math.min(100, Math.round(
      lateRate*50 + Math.min(avgDaysLate,30)/30*30 + Math.min(c.overdueOpen,3)/3*20
    ));
    let risk = "Low";
    if (score >= 65) risk = "High";
    else if (score >= 35) risk = "Medium";
    return {
      ...c,
      avgDaysLate: round(avgDaysLate),
      lateRatePercent: round(lateRate*100),
      score,
      risk
    };
  }).sort((a,b)=>b.score-a.score);
}

export async function getCashFlowForecast(companyId, months = 3) {
  const history = [];
  const now = new Date();

  for (let i=5;i>=0;i--) {
    const d = addMonths(now,-i);
    const data = await getPeriodData(companyId, startOfMonth(d), endOfMonth(d));
    history.push({
      month: startOfMonth(d).toISOString().slice(0,7),
      revenue: data.metrics.revenue,
      expenses: data.metrics.totalExpenses,
      net: round(data.metrics.revenue-data.metrics.totalExpenses)
    });
  }

  const avgRevenue = mean(history.map(h=>h.revenue));
  const avgExpenses = mean(history.map(h=>h.expenses));

  const forecast = [];
  for (let i=1;i<=months;i++) {
    const d = addMonths(now,i);
    forecast.push({
      month: startOfMonth(d).toISOString().slice(0,7),
      expectedRevenue: round(avgRevenue),
      expectedExpenses: round(avgExpenses),
      expectedNetCashFlow: round(avgRevenue-avgExpenses)
    });
  }

  return {
    method: "6-month moving average",
    history,
    forecast,
    note: "This is an estimate based on historical averages, not a guarantee."
  };
}

export async function runWhatIf(companyId, category, reductionPercent) {
  const now = new Date();
  const data = await getPeriodData(companyId, startOfMonth(now), endOfMonth(now));
  const categorySpend = num(data.expenseByCategory[category]);
  const pct = Math.max(0, Math.min(100, num(reductionPercent)));
  const estimatedSavings = categorySpend * pct/100;
  const newExpenses = data.metrics.totalExpenses - estimatedSavings;
  const newProfit = data.metrics.revenue - newExpenses;
  const newMargin = data.metrics.revenue ? (newProfit/data.metrics.revenue)*100 : null;

  return {
    category,
    reductionPercent: pct,
    currentCategorySpend: round(categorySpend),
    estimatedSavings: round(estimatedSavings),
    currentProfitLoss: data.metrics.profitLoss,
    estimatedProfitLoss: round(newProfit),
    currentMarginPercent: data.metrics.marginPercent,
    estimatedMarginPercent: newMargin === null ? null : round(newMargin),
    note: "Scenario estimate only; actual savings may differ."
  };
}

export async function evaluateGoal(companyId, targetMonthlyProfit) {
  const now = new Date();
  const data = await getPeriodData(companyId, startOfMonth(now), endOfMonth(now));
  const target = num(targetMonthlyProfit);
  const gap = target - data.metrics.profitLoss;

  return {
    targetMonthlyProfit: round(target),
    currentProfitLoss: data.metrics.profitLoss,
    gap: round(gap),
    achieved: gap <= 0,
    currentRevenue: data.metrics.revenue,
    currentExpenses: data.metrics.totalExpenses,
    expenseByCategory: data.expenseByCategory
  };
}

export async function smartExpenseSearch(companyId, filters = {}) {
  const query = { companyId };
  if (filters.category) query.category = filters.category;
  if (filters.vendor) query.vendor = { $regex: filters.vendor, $options: "i" };
  if (filters.minAmount !== undefined || filters.maxAmount !== undefined) {
    query.amount = {};
    if (filters.minAmount !== undefined) query.amount.$gte = num(filters.minAmount);
    if (filters.maxAmount !== undefined) query.amount.$lte = num(filters.maxAmount);
  }
  if (filters.startDate || filters.endDate) {
    query.expenseDate = {};
    if (filters.startDate) query.expenseDate.$gte = new Date(filters.startDate);
    if (filters.endDate) query.expenseDate.$lte = new Date(filters.endDate);
  }

  return Expense.find(query).sort({ expenseDate:-1 }).limit(200).lean();
}

export function buildRuleBasedFallback(data, question = "") {
  const m = data.metrics || data;
  const parts = [];
  if (m.revenue !== undefined) parts.push(`Revenue: ₹${m.revenue}.`);
  if (m.totalExpenses !== undefined) parts.push(`Expenses: ₹${m.totalExpenses}.`);
  if (m.profitLoss !== undefined) parts.push(`Profit/Loss: ₹${m.profitLoss}.`);
  if (m.overdueAmount !== undefined) parts.push(`Overdue amount: ₹${m.overdueAmount}.`);
  if (m.profitLoss < 0) parts.push("Expenses are higher than collected revenue for the selected period.");
  if (m.overdueAmount > 0) parts.push("Review overdue receivables because they may affect cash flow.");
  parts.push("AI explanation is unavailable right now, so this answer is based on deterministic financial calculations.");
  return parts.join(" ");
}
