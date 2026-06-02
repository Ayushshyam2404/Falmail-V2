# HubWlcm — Email Marketing Platform

A full-featured email marketing platform with drag-and-drop builder, campaign management, SMTP sending, and open tracking.

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure .env (add SMTP credentials)
cp .env .env.local  # or edit .env directly

# 3. Run migrations
npx prisma migrate dev

# 4. Start dev server
npm run dev
```

Open http://localhost:3000 — register an account, configure SMTP in Settings, create templates, add contacts, and send campaigns.
