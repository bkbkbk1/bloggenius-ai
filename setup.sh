#!/bin/bash

# =====================================================
# AI Blog Generator - 자동 설정 스크립트
# =====================================================

set -e

echo "================================================"
echo "   AI Blog Generator 설정을 시작합니다"
echo "================================================"
echo ""

# 색상 정의
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Node.js 확인
if ! command -v node &> /dev/null; then
    echo -e "${RED}[오류] Node.js가 설치되어 있지 않습니다.${NC}"
    echo "https://nodejs.org 에서 Node.js를 설치한 후 다시 실행해주세요."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}[오류] Node.js 18 이상이 필요합니다. 현재 버전: $(node -v)${NC}"
    exit 1
fi

echo -e "${GREEN}[✓] Node.js $(node -v) 확인${NC}"

# npm 확인
if ! command -v npm &> /dev/null; then
    echo -e "${RED}[오류] npm이 설치되어 있지 않습니다.${NC}"
    exit 1
fi

echo -e "${GREEN}[✓] npm $(npm -v) 확인${NC}"
echo ""

# .env.local 파일 확인 및 생성
if [ ! -f .env.local ]; then
    echo -e "${YELLOW}[!] .env.local 파일이 없습니다. 생성합니다...${NC}"

    # 랜덤 시크릿 생성
    RANDOM_SECRET=$(openssl rand -base64 32 2>/dev/null || echo "change-this-to-random-string-$(date +%s)")

    cat > .env.local << EOF
# ===========================================
# AI Blog Generator - 환경 변수 설정
# ===========================================

# ----- 필수 설정 -----

# OpenAI API 키 (https://platform.openai.com/api-keys 에서 발급)
OPENAI_API_KEY=여기에_OpenAI_API_키를_입력하세요

# NextAuth 시크릿 (자동 생성됨)
NEXTAUTH_SECRET=${RANDOM_SECRET}

# 사이트 URL
NEXTAUTH_URL=http://localhost:3000

# ----- Stripe 결제 설정 (선택 - 나중에 설정 가능) -----
# STRIPE_SECRET_KEY=
# STRIPE_PUBLISHABLE_KEY=
# STRIPE_WEBHOOK_SECRET=
# STRIPE_PRICE_ID=
EOF

    echo -e "${GREEN}[✓] .env.local 파일이 생성되었습니다${NC}"
    echo ""
    echo -e "${YELLOW}================================================${NC}"
    echo -e "${YELLOW}  중요: OpenAI API 키를 설정해야 합니다!${NC}"
    echo -e "${YELLOW}================================================${NC}"
    echo ""
    echo "1. .env.local 파일을 열어주세요"
    echo "2. OPENAI_API_KEY= 뒤에 API 키를 입력하세요"
    echo "3. API 키 발급: https://platform.openai.com/api-keys"
    echo ""
    echo "설정 후 다시 이 스크립트를 실행하거나,"
    echo "'npm run dev' 명령어로 서버를 시작하세요."
    echo ""
fi

# OpenAI API 키 확인
if grep -q "여기에_OpenAI_API_키를_입력하세요" .env.local 2>/dev/null; then
    echo -e "${YELLOW}[!] OpenAI API 키가 설정되지 않았습니다.${NC}"
    echo ""
    echo "계속하시겠습니까? (글 생성 기능이 작동하지 않습니다)"
    echo "API 키 없이 UI만 확인하려면 y를 입력하세요."
    read -p "[y/N]: " confirm
    if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
        echo ""
        echo ".env.local 파일에서 OPENAI_API_KEY를 설정한 후 다시 실행하세요."
        exit 1
    fi
fi

echo ""
echo "[1/3] 패키지 설치 중..."
npm install

echo ""
echo "[2/3] Prisma 클라이언트 생성 중..."
npx prisma generate

echo ""
echo "[3/3] 데이터베이스 설정 중..."
npx prisma db push

echo ""
echo -e "${GREEN}================================================${NC}"
echo -e "${GREEN}   설정이 완료되었습니다!${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""
echo "서버를 시작하려면:"
echo -e "  ${YELLOW}npm run dev${NC}"
echo ""
echo "그런 다음 브라우저에서 열기:"
echo -e "  ${YELLOW}http://localhost:3000${NC}"
echo ""
