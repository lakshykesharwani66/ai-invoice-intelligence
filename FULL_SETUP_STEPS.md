# Full Step-by-Step Setup

## 1. Requirements

Install:
- Node.js 20+
- Git
- VS Code
- A free MongoDB Atlas account
- A Gemini API key
- A free Resend account for email
- Optional: Cloudflare R2 for persistent PDF storage

## 2. Extract the project

Open the extracted folder in VS Code.

You will see:
- `backend`
- `frontend`
- `README.md`
- `FULL_SETUP_STEPS.md`

## 3. Create MongoDB Atlas database

1. Create a free MongoDB Atlas cluster.
2. Create a database user.
3. Add your IP address in Network Access for local development.
4. Copy the MongoDB connection string.
5. Create `backend/.env` from `backend/.env.example`.
6. Put the connection string into `MONGO_URI`.

Example:
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/ai_invoice
```

## 4. Create Gemini API key

1. Open Google AI Studio.
2. Create an API key.
3. Put it only in the backend `.env`:

```env
GEMINI_API_KEY=your_key_here
AI_DAILY_LIMIT=20
```

Never put the Gemini API key in React/Vite frontend environment variables.

## 5. Configure backend environment

Create:

`backend/.env`

Example:

```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=replace_with_a_long_random_value
GEMINI_API_KEY=your_gemini_api_key
AI_DAILY_LIMIT=20

FRONTEND_URL=http://localhost:5173

RESEND_API_KEY=
FROM_EMAIL=onboarding@resend.dev

R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=
R2_PUBLIC_BASE_URL=

REMINDER_CRON=0 9 * * *
```

Email and R2 can be configured later. The main application and AI features can be tested without R2.

## 6. Install backend dependencies

Open terminal:

```bash
cd backend
npm install
npm run dev
```

Expected:
- MongoDB connected
- Reminder scheduler started
- Server running on port 5000

Check:

`http://localhost:5000/api/health`

You should get:

```json
{"ok":true}
```

## 7. Configure frontend

Open a second terminal:

```bash
cd frontend
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Then:

```bash
npm install
npm run dev
```

Open:

`http://localhost:5173`

## 8. First test

1. Register a company.
2. Login.
3. Create at least 3 customers.
4. Create invoices for them.
5. Mark some invoices as paid.
6. Leave some invoices sent/unpaid.
7. Create several expenses in different categories.
8. Add repeated expenses for the same vendor so anomaly analysis has history.

## 9. Test Expense Management

Go to Expenses and add examples:

- AWS EC2 - cloud - 8500
- Microsoft 365 - software - 5000
- Office rent - rent - 25000
- Uber - travel - 1200
- Electricity - utilities - 4000

The dashboard will calculate:
- collected revenue
- total expenses
- profit/loss
- margin
- outstanding receivables
- overdue receivables

## 10. Test the 12 AI features

Open **AI Intelligence**.

### 1. AI Financial Copilot
Ask:
`Why did I make a loss this month?`

### 2. Monthly Business Health Report
Click:
`Generate Health Report`

### 3. AI Expense Categorization
Enter:
`AWS EC2 server`
Expected suggestion:
`cloud`

### 4. AI Spending Anomaly Detection
Create at least four expenses for the same vendor/category, then one much larger amount.
Click:
`Detect Anomalies`

### 5. AI Cash-Flow Forecast
Click:
`Forecast 3 Months`

### 6. AI Savings Opportunities
Have at least two months of expense data.
Click:
`Find Opportunities`

### 7. AI Customer Payment Risk
Mark some old invoices paid after their due dates, and leave some overdue.
Click:
`Analyze Risk`

### 8. AI Vendor Analysis
Add expenses from several vendors.
Click:
`Analyze Vendors`

### 9. AI What-If Analysis
Example:
- Category: software
- Reduction: 20%

### 10. AI Goal Assistant
Example:
`100000`

### 11. AI Natural-Language Report Builder
Example:
`Create a report showing revenue, expenses, profit/loss and overdue invoices.`

### 12. AI Smart Search
Example:
`Find software expenses above 10000`

The search feature converts the request into safe filters and never gives Gemini unrestricted MongoDB access.

## 11. How AI is divided

The project intentionally avoids asking Gemini to calculate financial numbers.

Backend logic calculates:
- revenue
- expenses
- profit/loss
- margin
- overdue totals
- vendor totals
- customer payment-risk score
- anomalies
- forecasts
- savings candidates
- what-if scenarios
- goal gaps

Gemini is used for:
- natural-language explanation
- categorization when rules are uncertain
- report writing
- interpreting anomalies
- explaining forecasts
- recommendations
- understanding smart-search requests

This design reduces AI usage and makes the app continue working if Gemini is unavailable.

## 12. Free-tier protection

`AI_DAILY_LIMIT=20` limits each company to 20 Gemini calls per day.

Some features use deterministic rules before Gemini:
- Expense categorization
- Anomaly detection
- Financial calculations

If Gemini fails for explanatory features, the application returns a rule-based fallback where possible.

## 13. Resend email setup

To test real invoice/reminder emails:

1. Create a Resend account.
2. Get an API key.
3. Put it in `RESEND_API_KEY`.
4. Use an allowed sender address or verify your own domain.
5. Restart backend.

## 14. Optional Cloudflare R2

Use R2 if you want generated invoice PDFs to persist after deployment.

Fill:
```env
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=
R2_PUBLIC_BASE_URL=
```

Without R2, PDF generation can still work locally.

## 15. Deploy backend

A simple deployment choice is Render or Railway.

Backend settings:
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`

Add all backend environment variables in the host dashboard.

Set:

```env
FRONTEND_URL=https://your-frontend-domain
```

## 16. Deploy frontend

Deploy `frontend` to Vercel.

Set:

```env
VITE_API_URL=https://your-backend-domain/api
```

Then redeploy.

## 17. Reminder reliability after deployment

The included `node-cron` reminder scheduler is fine for local development and simple always-on hosting.

If the free backend sleeps, use an external cron/job service to call a protected job endpoint, or move reminders to a durable queue.

Reminder dates are stored in MongoDB, so the schedule can be reconstructed after restart.

## 18. Important project limitations

This is a strong full-stack/AI student project, not accounting software for production use.

Do not use it to claim:
- guaranteed savings
- professional accounting advice
- fraud detection certainty
- creditworthiness decisions
- guaranteed cash-flow forecasts

Use demo/synthetic financial data while using free AI tiers.
