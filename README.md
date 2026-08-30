# AI Invoice Intelligence Platform — Extended Free/Low-Cost Edition

A deployable full-stack invoice + financial intelligence project designed so the core remains usable even when paid APIs are unavailable.

## Included features

- Company registration/login with JWT
- Role-based access: owner/admin/accountant/staff/viewer
- Team management
- Customer management + payment history
- Multi-item invoice generation with tax/GST calculations
- Three PDF invoice templates
- Public invoice links + QR code in PDFs
- Invoice email sending
- Automatic payment reminders
- Recurring invoices
- Paid/unpaid/overdue tracking
- Automatic stop of reminders after payment
- Search/filter invoice API
- Smart overdue priority ranking
- Rule-based expense categorization
- Duplicate invoice warning
- Dashboard charts
- Current-vs-previous-month reports
- Simple cash-flow/billing forecast
- CSV export
- Excel export
- JSON backup/export
- In-app notifications
- Audit logs
- Gemini financial copilot
- Daily AI usage limit
- Rule-based AI fallback when Gemini is unavailable/quota-limited
- Demo data seeding
- Dark mode + responsive UI
- External cron endpoint for free hosted schedulers

## Important architecture note

The free-friendly design avoids using AI for arithmetic or database facts. MongoDB/backend code computes the numbers; Gemini only explains and recommends. If Gemini is unavailable, the app still produces rule-based insights.

## Start locally

Backend:
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Frontend:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

See `SETUP_STEPS.md` for deployment instructions.


## Expense Management + AI

The application now stores business expenses separately from customer invoices.

Expense fields:
- title
- vendor
- category
- amount
- expense date
- payment method
- recurring flag
- notes

Financial summary now calculates:
- collected revenue
- total expenses
- profit/loss
- profit margin
- outstanding receivables
- overdue receivables
- expenses by category

The Gemini Financial Copilot receives these calculated facts, so it can answer questions such as:
- Why did I make a loss?
- Which expense category is highest?
- How much did I spend this month?
- What should I review to improve margin?

AI is used for explanation and recommendations; financial numbers are calculated by the backend.


## 12 AI Financial Intelligence Features

1. AI Financial Copilot
2. AI Monthly Business Health Report
3. AI Expense Categorization
4. AI Spending Anomaly Detection
5. AI Cash-Flow Forecast
6. AI Savings Opportunities
7. AI Customer Payment Risk
8. AI Vendor Analysis
9. AI What-If Analysis
10. AI Goal Assistant
11. AI Natural-Language Report Builder
12. AI Smart Search

The backend performs financial calculations and statistical analysis. Gemini is used only where natural-language understanding, explanation, classification, or report generation adds value.

See `FULL_SETUP_STEPS.md` for complete setup and deployment instructions.
