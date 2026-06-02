#!/usr/bin/env bash
set -euo pipefail

# ────────────────────────────────────────────────────────
#  Falmail — Pre-Deployment Pre-Flight Checks
#  Usage: ./tests.sh
# ────────────────────────────────────────────────────────

BOLD=$(tput bold 2>/dev/null || true)
RESET=$(tput sgr0 2>/dev/null || true)
GREEN="\033[0;32m"
YELLOW="\033[0;33m"
RED="\033[0;31m"
CYAN="\033[0;36m"
NC="\033[0m"

step()  { echo -e "\n${CYAN}${BOLD}▶ [Step $1] $2${RESET}${NC}"; }
ok()    { echo -e "  ${GREEN}✓ Sub-step $1: $2${NC}"; }
warn()  { echo -e "  ${YELLOW}⚠ Sub-step $1: $2${NC}"; }
die()   { echo -e "  ${RED}✗ $2${NC}"; exit 1; }

echo -e "${BOLD}"
echo "╔════════════════════════════════════════════════════════════╗"
echo "║             Falmail Pre-Deployment Test Suite              ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo -e "${RESET}"

# ── 1. Check System & Dependencies ───────────────────────────────────
step "1" "System & Dependency Verification"

command -v node >/dev/null 2>&1 || die "Node.js not found. Please install Node.js."
NODE_VER=$(node --version)
ok "1.1" "Node.js version: $NODE_VER"

command -v npm >/dev/null 2>&1 || die "npm not found."
NPM_VER=$(npm --version)
ok "1.2" "npm version: $NPM_VER"

if [[ ! -d "node_modules" ]]; then
  die "node_modules folder not found. Run 'npm install' first."
fi
ok "1.3" "node_modules folder exists"

if [[ ! -f ".env" ]]; then
  die ".env file not found. Ensure an environment configuration file is created."
fi
ok "1.4" ".env file found"


# ── 2. Prisma Database & Schema Validation ───────────────────────────
step "2" "Prisma Database Validation"

echo "  Running Prisma schema validation..."
npx prisma validate || die "Prisma schema is invalid! Check prisma/schema.prisma."
ok "2.1" "Prisma schema format and rules are valid"

echo "  Checking Prisma migration status..."
npx prisma migrate status >/dev/null 2>&1 || die "Prisma migration status check failed. Database schema is out of sync."
ok "2.2" "Database migrations are in sync"


# ── 3. TypeScript Compilation Check ──────────────────────────────────
step "3" "TypeScript Compilation Check"

echo "  Compiling TypeScript codebase (tsc --noEmit)..."
npx tsc --noEmit || die "TypeScript compilation failed! Check for type definition mismatch."
ok "3.1" "TypeScript compilation successful (0 errors)"


# ── 4. Code Quality & ESLint Review ──────────────────────────────────
step "4" "Code Quality & ESLint Review"

echo "  Running ESLint static analysis..."
npm run lint || die "ESLint validation failed! Resolve linter warnings and errors."
ok "4.1" "ESLint analysis passed"


# ── 5. Next.js Production Build Validation ───────────────────────────
step "5" "Next.js Production Build Validation"

echo "  Building production bundle (next build)..."
npm run build || die "Next.js production bundle build failed! Pages or routing components compile with errors."
ok "5.1" "Next.js production build compiled successfully"


echo -e "\n${GREEN}${BOLD}🎉 ALL PRE-DEPLOYMENT TESTS PASSED! FALMAIL IS READY FOR DEPLOYMENT! 🚀${RESET}${NC}\n"
