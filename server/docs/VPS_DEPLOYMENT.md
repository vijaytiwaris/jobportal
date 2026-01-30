# VPS Linux Deployment Guide (हिंदी/English)

यह guide आपको Linux VPS पर application deploy करने में मदद करेगा।

## समस्या (Problem)

जब आप VPS पर `node dist/server.js` चलाते हैं, तो error आता है:
```
Error: Cannot find module '@/config'
```

**कारण:** TypeScript path aliases (`@/config`, `@/utils`, etc.) compile time पर resolve नहीं होते। Runtime में `tsconfig-paths` package की जरूरत होती है।

## समाधान (Solution)

हमने निम्नलिखित changes किए हैं:
1. ✅ `tsconfig-paths` को production dependencies में move किया
2. ✅ `package.json` में start script update किया
3. ✅ `ecosystem.config.js` (PM2) update किया
4. ✅ `Dockerfile` update किया

---

## Step-by-Step VPS Deployment

### 1. VPS पर Files Upload करें (WinSCP के साथ)

**WinSCP से Files Upload करने के Steps:**

1. **WinSCP Open करें:**
   - WinSCP application open करें
   - New Session create करें:
     - **File protocol:** SFTP या SCP
     - **Host name:** आपका VPS IP address (जैसे: `123.45.67.89`)
     - **Port number:** 22 (default)
     - **User name:** `deploy` (या आपका username)
     - **Password:** आपका VPS password
   - **Login** करें

2. **Files Upload करें:**
   - Left side (Local): आपका local project folder select करें
     - Path: `C:\xampp\htdocs\main project\naukari\server`
   - Right side (Remote): VPS पर destination folder select करें
     - Path: `/home/deploy/server` (या जहाँ आप upload करना चाहते हैं)
   - **Important Files/Folders Upload करें:**
     - ✅ `package.json` (updated version)
     - ✅ `tsconfig.json`
     - ✅ `ecosystem.config.js` (updated version)
     - ✅ `src/` folder (पूरा folder)
     - ✅ `scripts/` folder (पूरा folder)
     - ✅ `env.example` file
     - ✅ `.env` file (अगर local पर है, तो upload करें)
     - ❌ `node_modules/` folder **न upload करें** (VPS पर install करेंगे)
     - ❌ `dist/` folder **न upload करें** (VPS पर build करेंगे)
     - ❌ `logs/` folder **न upload करें** (VPS पर automatically बनेगा)

3. **Upload Complete करें:**
   - सभी files upload होने के बाद, WinSCP close करें
   - SSH terminal से verify करें (next step)

**Note:** अगर VPS पर पहले से `server` folder है, तो:
- पहले old files backup करें (optional)
- या WinSCP में files overwrite करें (जब prompt आए तो "Yes" करें)

### 1.5. SSH से Files Verify करें

```bash
# SSH से VPS पर connect करें
ssh deploy@your-vps-ip

# Project directory में जाएं
cd ~/server

# Files verify करें
ls -la

# Important files check करें
ls -la package.json
ls -la tsconfig.json
ls -la ecosystem.config.js
ls -la src/
```

### 2. Node.js और npm Install करें

```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# या nvm use करें
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18

# Version check
node -v  # Should be 18.x or higher
npm -v
```

### 3. Dependencies Install करें

```bash
cd /home/deploy/server

# सभी dependencies install करें (production + dev)
npm install

# या production only
npm ci --only=production
```

**Important:** `tsconfig-paths` अब production dependency है, इसलिए यह install होगा।

### 4. Environment Variables Setup करें

```bash
# .env file बनाएं
cp env.example .env
nano .env  # या vi .env
```

`.env` file में ये values set करें:
```env
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Database (PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=your_db_name
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=your-very-secure-secret-key-here
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=noreply@yourapp.com
FROM_NAME=Your App Name

# CORS
CORS_ORIGIN=https://your-frontend-domain.com
CORS_CREDENTIALS=true
```

### 5. Database Setup करें (PostgreSQL)

```bash
# PostgreSQL install करें
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib

# PostgreSQL start करें
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Database और user create करें
sudo -u postgres psql

# PostgreSQL में:
CREATE DATABASE your_db_name;
CREATE USER your_db_user WITH PASSWORD 'your_db_password';
GRANT ALL PRIVILEGES ON DATABASE your_db_name TO your_db_user;
\q
```

### 6. Redis Setup करें

```bash
# Redis install करें
sudo apt-get install redis-server

# Redis start करें
sudo systemctl start redis-server
sudo systemctl enable redis-server

# Test करें
redis-cli ping  # Should return PONG
```

### 7. Application Build करें

```bash
cd /home/deploy/server

# TypeScript compile करें
npm run build

# Verify करें कि dist folder बना है
ls -la dist/
```

### 8. Application Start करें

#### Option A: Direct Start (Testing के लिए)

```bash
# Start करें
npm start

# या manually
node -r tsconfig-paths/register dist/server.js
```

#### Option B: PM2 के साथ (Production के लिए - Recommended)

```bash
# PM2 install करें
npm install -g pm2

# PM2 से start करें
pm2 start ecosystem.config.js --env production

# या directly
pm2 start dist/server.js --name node-express-proto -i max --node-args="-r tsconfig-paths/register"

# PM2 status check करें
pm2 status

# PM2 logs देखें
pm2 logs node-express-proto

# PM2 save करें (restart के बाद auto-start के लिए)
pm2 save

# System startup पर auto-start के लिए
pm2 startup
# फिर command run करें जो output में दिखेगा
```

### 9. Firewall Setup करें

```bash
# UFW firewall enable करें
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 3000/tcp  # Your app port
sudo ufw allow 80/tcp    # HTTP (if using nginx)
sudo ufw allow 443/tcp   # HTTPS (if using nginx)
sudo ufw enable
```

### 10. Nginx Setup (Optional - Reverse Proxy)

```bash
# Nginx install करें
sudo apt-get install nginx

# Configuration file बनाएं
sudo nano /etc/nginx/sites-available/your-app

# Configuration:
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

# Enable site
sudo ln -s /etc/nginx/sites-available/your-app /etc/nginx/sites-enabled/
sudo nginx -t  # Test configuration
sudo systemctl restart nginx
```

---

## Troubleshooting

### Error: Cannot find module '@/config'

**समाधान:**
1. Check करें कि `tsconfig-paths` install है:
   ```bash
   npm list tsconfig-paths
   ```

2. Check करें कि `tsconfig.json` file project root में है:
   ```bash
   ls -la tsconfig.json
   ```

3. Start command में `-r tsconfig-paths/register` include करें:
   ```bash
   node -r tsconfig-paths/register dist/server.js
   ```

4. PM2 के साथ:
   ```bash
   pm2 start dist/server.js --name app --node-args="-r tsconfig-paths/register"
   ```

### Error: Module not found (other modules)

```bash
# Dependencies reinstall करें
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Error: Database connection failed

```bash
# PostgreSQL status check करें
sudo systemctl status postgresql

# Connection test करें
psql -h localhost -U your_db_user -d your_db_name
```

### Error: Port already in use

```bash
# Port 3000 use करने वाला process find करें
sudo lsof -i :3000
# या
sudo netstat -tulpn | grep :3000

# Process kill करें
kill -9 <PID>
```

### PM2 Logs देखें

```bash
# Real-time logs
pm2 logs node-express-proto

# Last 100 lines
pm2 logs node-express-proto --lines 100

# Error logs only
pm2 logs node-express-proto --err
```

### Application Restart करें

```bash
# PM2 restart
pm2 restart node-express-proto

# या stop/start
pm2 stop node-express-proto
pm2 start node-express-proto
```

---

## Verification Steps

### 1. Application Running Check

```bash
# PM2 status
pm2 status

# Process check
ps aux | grep node

# Port check
netstat -tulpn | grep 3000
```

### 2. Health Check

```bash
# Local से
curl http://localhost:3000/api/v1/health

# External से (अगर firewall allow करता है)
curl http://your-vps-ip:3000/api/v1/health
```

### 3. Logs Check

```bash
# Application logs
tail -f logs/combined.log
tail -f logs/error.log

# PM2 logs
pm2 logs node-express-proto
```

---

## Important Files Checklist

VPS पर ये files होनी चाहिए:

- ✅ `package.json` (updated with tsconfig-paths in dependencies)
- ✅ `tsconfig.json` (path aliases configuration)
- ✅ `dist/` folder (compiled JavaScript)
- ✅ `node_modules/` (with tsconfig-paths installed)
- ✅ `.env` file (environment variables)
- ✅ `ecosystem.config.js` (PM2 configuration - updated)

---

## Quick Commands Reference

```bash
# Build
npm run build

# Start (with tsconfig-paths)
npm start

# PM2 Start
pm2 start ecosystem.config.js --env production

# PM2 Status
pm2 status

# PM2 Logs
pm2 logs

# PM2 Restart
pm2 restart node-express-proto

# PM2 Stop
pm2 stop node-express-proto

# Check if running
curl http://localhost:3000/api/v1/health
```

---

## Security Recommendations

1. **Environment Variables:** `.env` file को git में commit न करें
2. **Firewall:** केवल necessary ports open करें
3. **SSL/HTTPS:** Let's Encrypt से SSL certificate install करें
4. **Updates:** Regularly system और dependencies update करें
5. **Backups:** Database और important files का regular backup लें

---

## Support

अगर अभी भी problem है, तो check करें:

1. Node.js version: `node -v` (should be 18+)
2. npm version: `npm -v`
3. tsconfig-paths installed: `npm list tsconfig-paths`
4. tsconfig.json present: `ls tsconfig.json`
5. dist folder exists: `ls dist/`
6. .env file configured: `cat .env`

Happy Deployment! 🚀

