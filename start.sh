#!/bin/bash
# ═══════════════════════════════════════════════════════
# ParkEase — One-Command Launcher
# Team KR0467 · VNRVJIET Hackathon
# ═══════════════════════════════════════════════════════

set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'
BOLD='\033[1m'

echo ""
echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  🅿️  ParkEase — Smart Urban Parking Platform${NC}"
echo -e "${GREEN}  Team KR0467 · VNRVJIET Hackathon${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo ""

# Check Docker
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker not found. Please install Docker Desktop.${NC}"
    echo "   https://docs.docker.com/get-docker/"
    exit 1
fi

if ! docker info &> /dev/null 2>&1; then
    echo -e "${RED}❌ Docker daemon not running. Please start Docker.${NC}"
    exit 1
fi

echo -e "${BLUE}📦 Building containers...${NC}"
docker compose up --build -d

echo ""
echo -e "${YELLOW}⏳ Waiting for services to start...${NC}"

# Wait for MongoDB
echo -n "   MongoDB... "
for i in $(seq 1 30); do
    if docker exec parkease-mongo mongosh --quiet --eval "db.runCommand('ping')" &>/dev/null 2>&1; then
        echo -e "${GREEN}✓${NC}"
        break
    fi
    sleep 1
    if [ $i -eq 30 ]; then echo -e "${RED}timeout${NC}"; fi
done

# Wait for Backend
echo -n "   Backend... "
for i in $(seq 1 30); do
    if curl -sf http://localhost:5001/api/health &>/dev/null; then
        echo -e "${GREEN}✓${NC}"
        break
    fi
    sleep 1
    if [ $i -eq 30 ]; then echo -e "${RED}timeout${NC}"; fi
done

# Wait for Frontend
echo -n "   Frontend... "
for i in $(seq 1 45); do
    if curl -sf http://localhost:3000 &>/dev/null; then
        echo -e "${GREEN}✓${NC}"
        break
    fi
    sleep 1
    if [ $i -eq 45 ]; then echo -e "${YELLOW}still compiling (check http://localhost:3000)${NC}"; fi
done

echo ""
echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  ✅ ParkEase is running!${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
echo ""
echo -e "  ${BOLD}Frontend:${NC}  http://localhost:3000"
echo -e "  ${BOLD}Backend:${NC}   http://localhost:5001/api/health"
echo -e "  ${BOLD}IoT Demo:${NC}  http://localhost:3000/iot"
echo ""
echo -e "  ${BOLD}Demo Accounts:${NC}"
echo -e "  ${BLUE}User:${NC}   user@demo.com  / demo123"
echo -e "  ${BLUE}Owner:${NC}  owner@demo.com / demo123"
echo -e "  ${BLUE}Admin:${NC}  admin@demo.com / demo123"
echo ""
echo -e "  ${YELLOW}Stop:${NC}  docker compose down"
echo -e "  ${YELLOW}Logs:${NC}  docker compose logs -f"
echo ""
