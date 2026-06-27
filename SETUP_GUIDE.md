PREMIUM ALTS — MINECRAFT ACCOUNT SHOP
======================================
Complete Setup Guide & Requirements
======================================

TABLE OF CONTENTS
-----------------
1.  System Requirements
2.  Environment Variables (must configure)
3.  Local Development Setup
4.  Database Setup (PostgreSQL)
5.  Vercel Deployment
6.  Litecoin Payment Configuration
7.  Email Delivery Setup
8.  Admin Panel Usage
9.  Adding Accounts
10. Customization Guide
11. Troubleshooting


1. SYSTEM REQUIREMENTS
----------------------
- Node.js 20+ (recommended: 22 LTS)
- npm 10+
- PostgreSQL 14+ (local dev) or Vercel Postgres (production)
- Git
- Vercel account (free tier is sufficient)
- BlockCypher account (free, for LTC payment processing)
- SMTP provider (Gmail, SendGrid, Resend, etc.)

Tech Stack:
├── Next.js 16.2.9 (React 19)
├── TypeScript 5
├── Tailwind CSS 4
├── Prisma 7 (PostgreSQL)
├── SQLite (local dev only)
├── Nodemailer (email delivery)
├── BlockCypher API (LTC payments)
├── CoinGecko API (live USD/EUR rates)
└── Vercel (hosting/deployment)


2. ENVIRONMENT VARIABLES (must configure)
-----------------------------------------
Copy .env.example to .env and fill in every value.
All placeholders use YOUR_* naming so you know exactly what to swap.

┌─────────────────────────┬──────────────────────────────────────────────────┐
│ Variable                │ What to put                                      │
├─────────────────────────┼──────────────────────────────────────────────────┤
│ DATABASE_URL            │ PostgreSQL connection string                      │
│                         │ Format: postgresql://user:pass@host:5432/db       │
│                         │ Vercel provides this automatically                │
├─────────────────────────┼──────────────────────────────────────────────────┤
│ JWT_SECRET              │ Random string for auth token signing              │
│                         │ Generate: openssl rand -base64 32                │
├─────────────────────────┼──────────────────────────────────────────────────┤
│ LTC_ADDRESS             │ Your Litecoin wallet address to receive payments │
│                         │ Default: LaFVNUG5Um5T1KmX9G8kEs4rmfWQcHMb1n      │
├─────────────────────────┼──────────────────────────────────────────────────┤
│ BLOCKCYPHER_TOKEN       │ Optional: BlockCypher API token for higher limits│
├─────────────────────────┼──────────────────────────────────────────────────┤
│ BLOCKCYPHER_WEBHOOK_    │ Secret to verify webhook callbacks from          │
│ SECRET                  │ BlockCypher (prevents fake payment notifications) │
├─────────────────────────┼──────────────────────────────────────────────────┤
│ SMTP_HOST               │ Your SMTP server (e.g. smtp.gmail.com)            │
├─────────────────────────┼──────────────────────────────────────────────────┤
│ SMTP_PORT               │ SMTP port (587 for TLS, 465 for SSL)             │
├─────────────────────────┼──────────────────────────────────────────────────┤
│ SMTP_USER               │ SMTP login username (usually your email)         │
├─────────────────────────┼──────────────────────────────────────────────────┤
│ SMTP_PASS               │ SMTP password or app-specific password            │
├─────────────────────────┼──────────────────────────────────────────────────┤
│ SMTP_FROM               │ Sender address: "Premium Alts <noreply@x.com>"   │
├─────────────────────────┼──────────────────────────────────────────────────┤
│ COINGECKO_API_KEY       │ Optional: CoinGecko API key for higher rate      │
│                         │ limits on live USD/EUR price feeds               │
└─────────────────────────┴──────────────────────────────────────────────────┘


3. LOCAL DEVELOPMENT SETUP
--------------------------
Step 1: Clone & install
  git clone <repo-url>
  cd altsshop
  npm install

Step 2: Configure .env
  Copy .env.example to .env and fill in values.
  For local dev you have two database options:

  OPTION A — SQLite (simpler, no external DB needed):
    DATABASE_URL="file:./dev.db"
    Then change prisma/schema.prisma line 7 to:
      provider = "sqlite"
    Change prisma.ts and seed.ts to use PrismaBetterSqlite3 adapter.

  OPTION B — PostgreSQL (same as production):
    DATABASE_URL="postgresql://user:pass@localhost:5432/altsshop"

Step 3: Build database & seed
  npx prisma generate
  npx prisma db push
  npx tsx prisma/seed.ts

Step 4: Run dev server
  npm run dev
  Opens at http://localhost:3000

Step 5: Login as admin
  URL: http://localhost:3000/login
  Email: admin@altsshop.com
  Password: admin123


4. DATABASE SETUP (PostgreSQL)
-------------------------------
For Vercel deployment, use Vercel Postgres (free, 256MB storage):

  1. Go to https://vercel.com/devy124s-projects/altsshop/storage
  2. Click "Create Database" → "Postgres" → "Create"
  3. In the "Quickstart" tab, copy the .env snippet containing DATABASE_URL
  4. Go to Settings → Environment Variables → add DATABASE_URL

For local development with PostgreSQL:

  1. Install PostgreSQL locally (brew, apt, or postgres.app)
  2. Create database: createdb altsshop
  3. Set DATABASE_URL in .env

After the database is connected:

  npx prisma db push          # Create tables
  npx tsx prisma/seed.ts       # Seed 50 sample accounts + 2 users


5. VERCEL DEPLOYMENT
---------------------
Prerequisites:
  - Vercel CLI installed (npm i -g vercel)
  - Logged in: vercel login
  - PostgreSQL database set up (see section 4)

Step 1: Deploy
  vercel --prod --yes

Step 2: Set environment variables in Vercel Dashboard
  Settings → Environment Variables → add these (production only):

  ┌─────────────────────┬────────────────────────────────────┐
  │ DATABASE_URL        │ Your PostgreSQL connection string  │
  │ JWT_SECRET          │ Strong random secret               │
  │ LTC_ADDRESS         │ Your LTC wallet address            │
  │ SMTP_HOST           │ SMTP server hostname               │
  │ SMTP_PORT           │ SMTP port                          │
  │ SMTP_USER           │ SMTP username                      │
  │ SMTP_PASS           │ SMTP password                      │
  │ SMTP_FROM           │ Sender address                     │
  └─────────────────────┴────────────────────────────────────┘

Step 3: Redeploy after setting env vars
  vercel --prod --yes

Step 4 (first time only): Seed the production database
  vercel env pull
  npx prisma db push
  npx tsx prisma/seed.ts

The site will be live at: https://altsshop.vercel.app


6. LITECOIN PAYMENT CONFIGURATION
-----------------------------------
The shop uses BlockCypher API to detect incoming LTC payments.

How it works:
  1. Buyer clicks "Buy" on an account
  2. PaymentModal shows your LTC address + QR code
  3. Buyer sends LTC from their wallet
  4. Frontend polls GET /api/payment/webhook?id=X every 5 seconds
  5. When payment is detected with 2+ confirmations:
     a) Transaction status → CONFIRMED
     b) Account → SOLD
     c) Email with credentials sent to buyer
     d) Transaction status → DELIVERED

Payment address: LaFVNUG5Um5T1KmX9G8kEs4rmfWQcHMb1n

For production, set up the BlockCypher webhook (optional but recommended):
  1. Go to https://live.blockcypher.com/
  2. Create a webhook pointing to:
     https://altsshop.vercel.app/api/payment/webhook
  3. Set BLOCKCYPHER_WEBHOOK_SECRET to verify callbacks

Important: The frontend polls every 5 seconds. This is sufficient for
most cases. The webhook provides instant notification.


7. EMAIL DELIVERY SETUP
------------------------
On confirmed payment, the system sends account credentials to the buyer's
email automatically via Nodemailer.

Choose one SMTP provider:

  ┌──────────┬──────────────────────┬──────────────────────────┐
  │ Provider │ SMTP Host            │ Notes                    │
  ├──────────┼──────────────────────┼──────────────────────────┤
  │ Gmail    │ smtp.gmail.com       │ Use app-specific password│
  │ SendGrid │ smtp.sendgrid.net    │ Requires API key         │
  │ Resend   │ smtp.resend.com      │ Simple, good deliverability│
  │ Mailgun  │ smtp.mailgun.org     │ 1000 emails/month free   │
  └──────────┴──────────────────────┴──────────────────────────┘

The email template includes:
  - Username, Email, Password, UUID, Rank
  - Transaction hash and LTC amount
  - "Change password immediately" security warning
  - Dark-themed, mobile-responsive HTML


8. ADMIN PANEL USAGE
---------------------
Access: Login as admin, click "Admin" in navbar.

Dashboard (/admin)
  ├── Account Inventory — See all accounts, filter by status, toggle SOLD
  ├── Accounts          — Add/delete accounts
  ├── Orders            — View purchase history
  └── Users             — View registered users

Default admin credentials (CHANGE AFTER FIRST LOGIN):
  Email:    admin@altsshop.com
  Password: admin123

Add a new admin user:
  Edit prisma/seed.ts → add another user with role: "ADMIN",
  then re-seed the database.


9. ADDING ACCOUNTS
-------------------
METHOD A — Manual (via Admin Panel)

  1. Login as admin
  2. Go to Admin → Accounts (/admin/accounts)
  3. Click "Add Account"
  4. Fill in:
     • Username      — Minecraft in-game name
     • UUID          — Minecraft UUID (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)
     • Email         — Account login email
     • Password      — Account login password
     • Rank          — Hypixel rank (affects card badge & pricing)
     • Price (LTC)   — Price in Litecoin (e.g. 0.0250)
     • Price (USD)   — Approximate USD equivalent
     • Description   — Free text shown on card detail modal
     • Extra Info    — Additional notes (displayed in detail view)
  5. Click "Add Account"
  6. The account appears on the marketplace immediately

METHOD B — Bulk via Seed Script

  Edit prisma/seed.ts, add entries to the ACCOUNTS array:
  ```
  { username: "YourUser", uuid: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx", rank: "MVP+" },
  ```
  Then run:
  ```
  npx tsx prisma/seed.ts
  ```

FIELD REFERENCE:
┌──────────────┬──────────┬──────────────────────────────────────┐
│ Field        │ Required │ Description                          │
├──────────────┼──────────┼──────────────────────────────────────┤
│ username     │ YES      │ Minecraft username (shown on cards)  │
│ uuid         │ YES      │ Unique, used for skin rendering      │
│ email        │ YES      │ Sent to buyer on purchase            │
│ password     │ YES      │ Sent to buyer on purchase            │
│ rank         │ No       │ VIP/MVP/MVP++ badge on card          │
│ priceLtc     │ YES      │ Buyer pays this in LTC               │
│ priceUsd     │ No       │ Display only, CoinGecko provides     │
│              │          │ live rate override                    │
│ description  │ No       │ Free text on detail modal            │
│ category     │ No       │ "MFA" only (enforced by shop design) │
│ capes        │ No       │ JSON array [{url, alias}]            │
│ hypixelStats │ No       │ JSON object with bedwars/skywars/    │
│              │          │ duels stats                          │
└──────────────┴──────────┴──────────────────────────────────────┘


10. CUSTOMIZATION GUIDE
------------------------
Colors & Theme:
  Edit src/app/globals.css — CSS variables at top:
    --accent: #3b82f6;        → Primary blue (change hex for different accent)
    --background: #0a0a14;    → Page background
    --surface: #12121f;       → Card background
    --border: #1e1e32;        → Border color

Brand Name:
  Edit src/app/layout.tsx line 18-20 — title and description
  Edit src/components/Navbar.tsx — "Premium Alts" text

LTC Address:
  Edit .env → LTC_ADDRESS (or set in Vercel env vars)

Account Pricing:
  Edit prisma/seed.ts → getPriceLtc() function
  Default ranges: MVP++ 0.12-0.17, MVP 0.05-0.07, No Rank 0.015-0.025

CoinGecko Rate Refresh:
  Edit src/lib/services/coingecko.ts → CACHE_TTL (default 60 seconds)

Payment Polling Interval:
  Edit src/components/PaymentModal.tsx → line with 5000ms interval


11. TROUBLESHOOTING
--------------------
PROBLEM: Build fails with "DATABASE_URL must be a PostgreSQL connection string"
  FIX: Set DATABASE_URL to a valid PostgreSQL connection string in .env
       or in Vercel environment variables.

PROBLEM: "PrismaClient cannot be used in the browser"
  FIX: You imported prisma in a client component.
       API routes are safe; client components should use fetch().

PROBLEM: Account skin not showing
  FIX: The UUID must be a valid Minecraft UUID.
       Test at https://crafatar.com/renders/body/{uuid}?overlay
       If it shows Steve, the UUID doesn't have a real Minecraft profile.

PROBLEM: Email not sending
  FIX: Check SMTP credentials. For Gmail, use an app-specific password
       (not your regular password). Check spam folder.

PROBLEM: Payment not detected
  FIX: 1. Verify LTC_ADDRESS is correct
       2. Check BlockCypher API is reachable
       3. Check the polling endpoint: GET /api/payment/webhook?id=X
       4. Transaction value must be within 5% of the listed price

PROBLEM: "Account no longer available"
  FIX: The account was already purchased. Add a new one via admin panel.

PROBLEM: Vercel deployment succeeds but site shows 404
  FIX: Check Vercel build logs. The DATABASE_URL env var must be set
       in Vercel project settings (not just local .env).


=== END OF DOCUMENT ===
