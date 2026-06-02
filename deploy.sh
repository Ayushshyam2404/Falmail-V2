#!/usr/bin/env bash
set -euo pipefail

# ─────────────────────────────────────────────
#  Falmail — Auto Deploy Script
#  Run this script on your IONOS VPS after uploading
#  the project via Git or rsync.
# ─────────────────────────────────────────────

BOLD=$(tput bold 2>/dev/null || true)
RESET=$(tput sgr0 2>/dev/null || true)
GREEN="\033[0;32m"
YELLOW="\033[0;33m"
CYAN="\033[0;36m"
NC="\033[0m"

step()  { echo -e "\n${CYAN}${BOLD}▶ $1${RESET}${NC}"; }
ok()    { echo -e "  ${GREEN}✓ $1${NC}"; }
warn()  { echo -e "  ${YELLOW}⚠ $1${NC}"; }

echo -e "${BOLD}╔══════════════════════════════════════╗"
echo -e "║         Falmail Auto-Deploy          ║"
echo -e "╚══════════════════════════════════════╝${RESET}"

# 1. Pull latest code if it's a git repo
step "Fetching latest code"
if [ -d ".git" ]; then
    git pull origin main || git pull origin master || warn "Could not pull from git. Proceeding with existing files."
    ok "Git pull executed"
else
    ok "Not a git repository, using current files."
fi

# 2. Install dependencies
step "Installing Node dependencies"
npm install
ok "Dependencies installed"

# 3. Prisma setup
step "Setting up Database"
npx prisma generate
npx prisma migrate deploy
ok "Database migrations applied"

# 4. Build Next.js
step "Building Next.js for Production"
npm run build
ok "Build complete"

# 5. Check/Setup PM2
step "Restarting PM2 Service"
if ! command -v pm2 &> /dev/null; then
    warn "PM2 not found. Installing PM2 globally..."
    npm install -g pm2
fi

if pm2 status falmail > /dev/null 2>&1; then
    pm2 restart falmail
    ok "PM2 service 'falmail' restarted"
else
    pm2 start npm --name "falmail" -- start
    pm2 save
    # Try to setup pm2 startup script, but don't fail if it requires root
    pm2 startup || warn "Run 'pm2 startup' manually as root if needed"
    ok "PM2 service 'falmail' created and started"
fi

echo -e "\n${GREEN}${BOLD}🎉 Deployment successful!${RESET}${NC}"
echo -e "Your app should now be running."
