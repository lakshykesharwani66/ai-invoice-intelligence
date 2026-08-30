# Full Setup & Deployment Steps

## 1. Accounts/tools

Install Node.js 20+ and Git. Create free-tier accounts for MongoDB Atlas, Vercel, your backend host, Gemini/Google AI Studio, Resend, and optionally Cloudflare R2.

## 2. Backend environment

Copy `backend/.env.example` to `backend/.env` and fill MongoDB/JWT first. Gemini, Resend and R2 can be left empty while testing; AI falls back to rule-based insights and email/storage integrations skip or use local response behavior.

## 3. MongoDB Atlas

Create a free cluster, DB user, network access rule, and copy the connection string to `MONGO_URI`.

## 4. Gemini

Create an API key in Google AI Studio and set `GEMINI_API_KEY`. Keep it only in backend secrets. Set `AI_DAILY_LIMIT=20` (or lower) to protect free quota.

## 5. Email

Create a Resend API key and set `RESEND_API_KEY` + `FROM_EMAIL`. For a real sender identity you may need domain verification. Without a key, the backend logs/skips email so the rest of the app still works.

## 6. Storage

Cloudflare R2 is optional. If configured, generated PDFs are uploaded there. Otherwise the PDF endpoint returns the PDF directly.

## 7. Run locally

Backend:
```bash
cd backend
npm install
npm run dev
```
Frontend:
```bash
cd frontend
npm install
npm run dev
```

## 8. Test features in order

1. Register owner.
2. Add customer.
3. Create multi-item invoice.
4. Generate PDF; confirm QR/public URL.
5. Send invoice email.
6. Mark invoice paid; confirm pending reminders are cancelled.
7. Seed demo data from Invoices page.
8. View dashboard charts + forecast.
9. Ask AI questions; test with Gemini key removed to verify fallback.
10. Create recurring invoice.
11. Create team member and log in with staff credentials.
12. View notifications and audit API.
13. Export CSV/Excel/JSON backup.

## 9. Deploy

Frontend on Vercel: root `frontend`, add `VITE_API_URL=https://YOUR-BACKEND/api`.

Backend on Render/Railway: root `backend`, build `npm install`, start `npm start`, add every production environment variable. Set `FRONTEND_URL` and `PUBLIC_APP_URL` to your deployed frontend.

## 10. Make reminders reliable on free hosting

The app includes in-process `node-cron`, but free servers may sleep. For deployment, configure any free external cron/HTTP scheduler to call:

`POST https://YOUR-BACKEND/api/jobs/run`

Header:
`x-cron-secret: YOUR_CRON_SECRET`

Run it daily or hourly. Reminder dates remain in MongoDB, so server restarts do not erase the schedule.

## 11. Free-cost principle

