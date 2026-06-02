#!/usr/bin/env bash
set -euo pipefail

# ─────────────────────────────────────────────
#  Falmail — Startup Script
#  Usage: ./start.sh          (dev mode)
#         ./start.sh --prod   (production)
# ─────────────────────────────────────────────

PROD=false
if [[ "${1:-}" == "--prod" ]]; then
  PROD=true
fi

BOLD=$(tput bold 2>/dev/null || true)
RESET=$(tput sgr0 2>/dev/null || true)
GREEN="\033[0;32m"
YELLOW="\033[0;33m"
RED="\033[0;31m"
CYAN="\033[0;36m"
NC="\033[0m"

step()  { echo -e "\n${CYAN}${BOLD}▶ $1${RESET}${NC}"; }
ok()    { echo -e "  ${GREEN}✓ $1${NC}"; }
warn()  { echo -e "  ${YELLOW}⚠ $1${NC}"; }
die()   { echo -e "  ${RED}✗ $1${NC}"; exit 1; }

echo -e "${BOLD}"
echo "╔══════════════════════════════════╗"
echo "║        Falmail Email Platform     ║"
echo "╚══════════════════════════════════╝"
echo -e "${RESET}"

# ── 1. Check required tools ──────────────────
step "Checking system requirements"

command -v node >/dev/null 2>&1 || die "Node.js not found. Install from https://nodejs.org"
NODE_VER=$(node --version)
ok "Node.js $NODE_VER"

command -v npm >/dev/null 2>&1 || die "npm not found."
NPM_VER=$(npm --version)
ok "npm $NPM_VER"

# Minimum Node 18
NODE_MAJOR=$(echo "$NODE_VER" | sed 's/v\([0-9]*\).*/\1/')
if (( NODE_MAJOR < 18 )); then
  die "Node.js 18+ required (found $NODE_VER)"
fi

# ── 2. Install/update dependencies ───────────
step "Checking dependencies"

if [[ ! -d "node_modules" ]]; then
  warn "node_modules not found — running npm install"
  npm install
  ok "Dependencies installed"
else
  # Check if package.json is newer than node_modules (deps may be stale)
  if [[ "package.json" -nt "node_modules/.package-lock.json" ]] 2>/dev/null; then
    warn "package.json changed — running npm install"
    npm install
    ok "Dependencies updated"
  else
    ok "Dependencies up to date"
  fi
fi

# ── 3. Check .env ─────────────────────────────
step "Checking environment"

if [[ ! -f ".env" ]]; then
  die ".env file not found. Create one based on the README."
fi
ok ".env found"

# Warn if SMTP not configured
SMTP_USER=$(grep -E "^SMTP_USER=" .env | cut -d= -f2 | tr -d '"' | xargs || true)
if [[ -z "$SMTP_USER" ]]; then
  warn "SMTP_USER not set in .env — email sending will be disabled"
else
  ok "SMTP configured for $SMTP_USER"
fi

# ── 4. Database setup ─────────────────────────
step "Setting up database"

DB_URL=$(grep -E "^DATABASE_URL=" .env | cut -d= -f2 | tr -d '"' | xargs || true)
DB_PATH="${DB_URL#file:}"
# Resolve relative path
if [[ "$DB_PATH" != /* ]]; then
  DB_PATH="$PWD/$DB_PATH"
fi
DB_DIR=$(dirname "$DB_PATH")

# Ensure DB directory exists
mkdir -p "$DB_DIR"

if [[ ! -f "$DB_PATH" ]]; then
  warn "Database not found at $DB_PATH — running migrations"
  npx prisma migrate deploy 2>&1 | grep -E "Applied|already|error" || true
  ok "Database created"
else
  ok "Database found at $DB_PATH"
  # Apply any pending migrations
  PENDING=$(npx prisma migrate status 2>&1 | grep -c "pending" || true)
  if [[ "$PENDING" -gt 0 ]]; then
    warn "$PENDING pending migration(s) — applying"
    npx prisma migrate deploy 2>&1 | grep -E "Applied|already|error" || true
    ok "Migrations applied"
  else
    ok "Database schema up to date"
  fi
fi

# Ensure Prisma client is generated
if [[ ! -d "node_modules/.prisma/client" ]]; then
  warn "Prisma client not generated — running prisma generate"
  npx prisma generate
  ok "Prisma client generated"
else
  ok "Prisma client ready"
fi

# ── 5. Ensure uploads directory exists ────────
step "Checking directories"

mkdir -p public/uploads
ok "public/uploads ready"

# ── 6. Start the app ──────────────────────────
echo ""

if $PROD; then
  step "Building for production"
  npm run build

  step "Starting production server"
  echo -e "  ${GREEN}${BOLD}App running at http://localhost:3000${RESET}${NC}"
  echo ""
  exec npm start
else
  step "Starting development server"
  echo -e "  ${GREEN}${BOLD}App running at http://localhost:3000${RESET}${NC}"
  echo -e "  Use ${BOLD}./start.sh --prod${RESET} for a production build"
  echo ""
  exec npm run dev
fi
