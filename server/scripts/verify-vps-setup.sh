#!/bin/bash

# VPS Setup Verification Script
# यह script check करता है कि सभी चीजें सही तरह से setup हैं

echo "=========================================="
echo "VPS Setup Verification"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check command
check_command() {
    if command -v $1 &> /dev/null; then
        echo -e "${GREEN}✓${NC} $1 is installed"
        return 0
    else
        echo -e "${RED}✗${NC} $1 is NOT installed"
        return 1
    fi
}

# Function to check file
check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1 exists"
        return 0
    else
        echo -e "${RED}✗${NC} $1 is MISSING"
        return 1
    fi
}

# Function to check directory
check_dir() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} $1 directory exists"
        return 0
    else
        echo -e "${RED}✗${NC} $1 directory is MISSING"
        return 1
    fi
}

echo "1. Checking Node.js and npm..."
check_command node
if check_command node; then
    NODE_VERSION=$(node -v)
    echo "   Version: $NODE_VERSION"
    
    # Check if version is 18 or higher
    MAJOR_VERSION=$(echo $NODE_VERSION | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$MAJOR_VERSION" -ge 18 ]; then
        echo -e "${GREEN}✓${NC} Node.js version is 18+ (required)"
    else
        echo -e "${YELLOW}⚠${NC} Node.js version should be 18 or higher"
    fi
fi

check_command npm
if check_command npm; then
    NPM_VERSION=$(npm -v)
    echo "   Version: $NPM_VERSION"
fi

echo ""
echo "2. Checking Project Files..."
check_file package.json
check_file tsconfig.json
check_file .env
check_dir dist
check_dir node_modules

echo ""
echo "3. Checking Dependencies..."
if [ -d "node_modules" ]; then
    if [ -d "node_modules/tsconfig-paths" ]; then
        echo -e "${GREEN}✓${NC} tsconfig-paths is installed"
        TSCONFIG_PATHS_VERSION=$(npm list tsconfig-paths 2>/dev/null | grep tsconfig-paths | head -1)
        echo "   $TSCONFIG_PATHS_VERSION"
    else
        echo -e "${RED}✗${NC} tsconfig-paths is NOT installed"
        echo "   Run: npm install"
    fi
    
    if [ -d "node_modules/express" ]; then
        echo -e "${GREEN}✓${NC} express is installed"
    else
        echo -e "${RED}✗${NC} express is NOT installed"
    fi
fi

echo ""
echo "4. Checking Build Output..."
if [ -d "dist" ]; then
    if [ -f "dist/server.js" ]; then
        echo -e "${GREEN}✓${NC} dist/server.js exists"
        
        # Check if dist/server.js contains path aliases
        if grep -q "@/config" dist/server.js; then
            echo -e "${YELLOW}⚠${NC} dist/server.js contains path aliases (@/config)"
            echo "   This is expected - tsconfig-paths will resolve them at runtime"
        fi
    else
        echo -e "${RED}✗${NC} dist/server.js is MISSING"
        echo "   Run: npm run build"
    fi
else
    echo -e "${RED}✗${NC} dist directory is MISSING"
    echo "   Run: npm run build"
fi

echo ""
echo "5. Checking Configuration Files..."
if [ -f "tsconfig.json" ]; then
    if grep -q '"@/\*"' tsconfig.json; then
        echo -e "${GREEN}✓${NC} Path aliases configured in tsconfig.json"
    else
        echo -e "${YELLOW}⚠${NC} Path aliases may not be configured"
    fi
fi

if [ -f "ecosystem.config.js" ]; then
    if grep -q "tsconfig-paths/register" ecosystem.config.js; then
        echo -e "${GREEN}✓${NC} PM2 config includes tsconfig-paths"
    else
        echo -e "${YELLOW}⚠${NC} PM2 config may not include tsconfig-paths"
    fi
fi

if [ -f "package.json" ]; then
    if grep -q "tsconfig-paths/register" package.json; then
        echo -e "${GREEN}✓${NC} Start script includes tsconfig-paths"
    else
        echo -e "${YELLOW}⚠${NC} Start script may not include tsconfig-paths"
    fi
fi

echo ""
echo "6. Checking Environment Variables..."
if [ -f ".env" ]; then
    echo -e "${GREEN}✓${NC} .env file exists"
    
    # Check for important variables
    if grep -q "NODE_ENV" .env; then
        echo -e "${GREEN}✓${NC} NODE_ENV is set"
    else
        echo -e "${YELLOW}⚠${NC} NODE_ENV may not be set"
    fi
    
    if grep -q "DB_HOST" .env; then
        echo -e "${GREEN}✓${NC} Database config found"
    else
        echo -e "${YELLOW}⚠${NC} Database config may be missing"
    fi
    
    if grep -q "JWT_SECRET" .env; then
        echo -e "${GREEN}✓${NC} JWT_SECRET is set"
    else
        echo -e "${YELLOW}⚠${NC} JWT_SECRET may not be set"
    fi
else
    echo -e "${RED}✗${NC} .env file is MISSING"
    echo "   Run: cp env.example .env"
    echo "   Then edit .env with your configuration"
fi

echo ""
echo "7. Checking Services..."
if command -v systemctl &> /dev/null; then
    # Check PostgreSQL
    if systemctl is-active --quiet postgresql; then
        echo -e "${GREEN}✓${NC} PostgreSQL is running"
    else
        echo -e "${YELLOW}⚠${NC} PostgreSQL may not be running"
        echo "   Run: sudo systemctl status postgresql"
    fi
    
    # Check Redis
    if systemctl is-active --quiet redis-server || systemctl is-active --quiet redis; then
        echo -e "${GREEN}✓${NC} Redis is running"
    else
        echo -e "${YELLOW}⚠${NC} Redis may not be running"
        echo "   Run: sudo systemctl status redis"
    fi
fi

# Check if Redis is accessible
if command -v redis-cli &> /dev/null; then
    if redis-cli ping &> /dev/null; then
        echo -e "${GREEN}✓${NC} Redis is accessible"
    else
        echo -e "${YELLOW}⚠${NC} Redis is not accessible"
    fi
fi

echo ""
echo "8. Checking PM2 (if installed)..."
if command -v pm2 &> /dev/null; then
    echo -e "${GREEN}✓${NC} PM2 is installed"
    PM2_VERSION=$(pm2 -v)
    echo "   Version: $PM2_VERSION"
    
    # Check if app is running
    if pm2 list | grep -q "node-express-proto"; then
        echo -e "${GREEN}✓${NC} Application is running in PM2"
        pm2 list | grep "node-express-proto"
    else
        echo -e "${YELLOW}⚠${NC} Application is not running in PM2"
        echo "   Run: pm2 start ecosystem.config.js --env production"
    fi
else
    echo -e "${YELLOW}⚠${NC} PM2 is not installed (optional but recommended)"
    echo "   Install: npm install -g pm2"
fi

echo ""
echo "=========================================="
echo "Verification Complete!"
echo "=========================================="
echo ""
echo "Next Steps:"
echo "1. If any items are missing, fix them first"
echo "2. Run: npm run build"
echo "3. Run: npm start (or pm2 start ecosystem.config.js)"
echo "4. Test: curl http://localhost:3000/api/v1/health"
echo ""

