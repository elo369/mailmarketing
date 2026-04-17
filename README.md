# MailForge — AI Email Marketing SaaS

A production-ready AI-powered cold email platform for agencies. Generate, send, and track personalized cold email campaigns at scale.

---

## ✨ Features

- **AI Email Generator** — Claude-powered cold email generation with tone, niche, and offer inputs
- **Lead Management** — Add/edit/delete leads, CSV import, tags, search & filter
- **Campaign System** — Create campaigns, select leads, attach templates, start/pause/resume
- **Bulk Email Sending** — Smart delays, daily limits, personalization per lead
- **Tracking** — Open tracking (pixel), click tracking (redirect), unsubscribe handling
- **Analytics Dashboard** — Open rate, click rate, 30-day charts, per-campaign performance
- **Settings** — SMTP or Resend provider config, sender name/email, test connection
- **Auth** — Email/password + Google OAuth via NextAuth

---

## 🚀 Quick Start

### 1. Clone and install

```bash
git clone <your-repo>
cd mailforge
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local` with your values:

```env
# Required
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-with-openssl-rand-hex-32
MONGODB_URI=mongodb://localhost:27017/mailforge
ANTHROPIC_API_KEY=sk-ant-...

# Email — choose one:
RESEND_API_KEY=re_...           # Option A: Resend (recommended)
SMTP_HOST=smtp.gmail.com        # Option B: SMTP
SMTP_PORT=587
SMTP_USER=you@gmail.com
SMTP_PASS=your-app-password

# Optional
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Generate `NEXTAUTH_SECRET`:
```bash
openssl rand -hex 32
```

### 3. Seed demo data

```bash
npm run seed
```

This creates:
- **Demo user**: `demo@mailforge.io` / `password123`
- 12 sample leads across multiple niches
- 3 email templates (AI-generated and manual)
- 3 campaigns (completed, active, draft)
- Email logs with open/click tracking data

### 4. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🗂️ Project Structure

```
mailforge/
├── app/
│   ├── api/
│   │   ├── auth/           # NextAuth + signup
│   │   ├── ai/generate/    # AI email generation
│   │   ├── campaigns/      # Campaign CRUD + send + status
│   │   ├── leads/          # Lead CRUD + bulk delete + CSV import
│   │   ├── templates/      # Template CRUD
│   │   ├── track/          # Open pixel, click redirect, unsubscribe
│   │   └── user/           # Profile, settings, password, test email
│   ├── dashboard/          # Protected app pages
│   │   ├── page.tsx        # Dashboard home
│   │   ├── leads/          # Lead management
│   │   ├── campaigns/      # Campaign list + detail
│   │   ├── templates/      # Template library
│   │   ├── ai-generator/   # AI email generator
│   │   ├── analytics/      # Analytics overview
│   │   └── settings/       # Account + email settings
│   ├── login/              # Login page
│   ├── signup/             # Signup page
│   └── unsubscribed/       # Unsubscribe confirmation
├── components/
│   ├── dashboard/          # Sidebar, topbar, stats, charts
│   ├── leads/              # Leads table + modals
│   ├── campaigns/          # Campaign list + detail + new modal
│   ├── templates/          # Template cards + editor
│   ├── analytics/          # Analytics charts
│   └── settings/           # Settings tabs
├── lib/
│   ├── ai.ts               # Anthropic Claude integration
│   ├── auth.ts             # NextAuth config
│   ├── db.ts               # MongoDB connection
│   ├── email.ts            # Email sending (Resend/SMTP) + tracking HTML
│   ├── rate-limit.ts       # In-memory rate limiting
│   ├── session.ts          # Auth helpers (requireAuth, getUser)
│   └── utils.ts            # Helpers (cn, CSV parsing, personalization)
├── models/
│   ├── User.ts             # User schema + bcrypt
│   ├── Lead.ts             # Lead schema
│   ├── Template.ts         # Template schema
│   ├── Campaign.ts         # Campaign schema + stats
│   └── EmailLog.ts         # Email log + tracking
├── scripts/
│   └── seed.js             # Demo data seeder
├── types/
│   └── next-auth.d.ts      # Session type augmentation
└── middleware.ts            # Route protection
```

---

## 📊 Database Models

### User
- Auth fields (name, email, hashed password, image)
- Plan (free/pro/agency) + email usage limits
- Email settings (provider, SMTP/Resend config, from name/email, signature)

### Lead
- Contact info (name, email, company, title, phone, website, LinkedIn)
- Status: new → contacted → replied → converted / unsubscribed / bounced
- Tags (array), niche, notes, custom fields
- Compound index: userId + email (unique per user)

### Template
- Subject + body with `{{variable}}` placeholders
- Metadata: niche, tone, offer, AI-generated flag, usage count

### Campaign
- Links to template + array of lead IDs
- Status: draft → active ↔ paused → completed / failed
- Settings: delay, daily limit, tracking flags
- Embedded stats: total/sent/opened/clicked/bounced/unsubscribed/failed

### EmailLog
- Per-email record with unique `trackingId`
- Status lifecycle: queued → sent → opened → clicked
- Timestamps: sentAt, openedAt, clickedAt
- Click history: array of clicked URLs

---

## 🔧 Email Sending Flow

1. User clicks **Launch Campaign** on a campaign detail page
2. `POST /api/campaigns/:id/send` is called
3. Campaign status is immediately set to `active` — the API returns `200`
4. Background async process iterates through leads:
   - Skips unsubscribed/bounced leads
   - Skips leads already emailed in this campaign (resumable)
   - Personalizes subject + body using `{{variable}}` replacement
   - Adds tracking pixel (open) and wraps links (click)
   - Creates an `EmailLog` entry with status `queued`
   - Sends via Resend or SMTP
   - Updates log to `sent` + increments campaign stats
   - Updates lead status to `contacted`
   - Sleeps for configured delay
5. When complete: campaign marked `completed`; if daily limit hit: `paused`

---

## 📧 Personalization Variables

Use these in template subjects and bodies:

| Variable | Description |
|----------|-------------|
| `{{firstName}}` | Lead's first name |
| `{{lastName}}` | Lead's last name |
| `{{fullName}}` | Full name |
| `{{email}}` | Lead's email |
| `{{company}}` | Company name |
| `{{title}}` | Job title |
| `{{website}}` | Website URL |
| `{{niche}}` | Lead's niche/industry |

---

## 🔒 Security

- All dashboard routes protected via NextAuth middleware
- API routes verify session on every request
- Passwords hashed with bcrypt (12 rounds)
- Rate limiting on AI endpoints (10 req/min), auth (5/min), send (3/min)
- SMTP credentials stored encrypted per user (never exposed in API responses)

---

## 🚢 Production Deployment

### Vercel (recommended)

```bash
npm install -g vercel
vercel
```

Set all environment variables in the Vercel dashboard.

### Environment variables to set in production:
- `NEXTAUTH_URL` → your production domain
- `NEXTAUTH_SECRET` → strong random secret (32+ chars)
- `MONGODB_URI` → MongoDB Atlas connection string
- `ANTHROPIC_API_KEY` → your Anthropic API key
- `RESEND_API_KEY` → your Resend API key
- `NEXT_PUBLIC_APP_URL` → your production domain (for tracking links)

### MongoDB Atlas setup:
1. Create cluster at [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
2. Whitelist `0.0.0.0/0` (or Vercel IPs) in Network Access
3. Create database user and copy connection string

---

## 🛣️ Roadmap / Upgrades

- [ ] Bull queue with Redis for reliable background sending
- [ ] AI personalization per individual lead (per-lead AI calls)
- [ ] Email warmup scheduler
- [ ] A/B testing for subject lines
- [ ] Webhook support (bounce handling from Resend/SendGrid)
- [ ] Team accounts + multi-user workspaces
- [ ] Stripe billing integration
- [ ] Lead enrichment via external APIs
- [ ] Two-way inbox for reply management

---

## 📄 License

MIT
