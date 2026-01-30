# VPS Deployment Fix Summary

## समस्या क्या थी? (What was the problem?)

जब आप VPS पर `node dist/server.js` चलाते थे, तो यह error आता था:
```
Error: Cannot find module '@/config'
```

**कारण:** TypeScript path aliases (`@/config`, `@/utils`, etc.) compile time पर resolve नहीं होते। Runtime में `tsconfig-paths` package की जरूरत होती है, जो `devDependencies` में था और production में install नहीं हो रहा था।

---

## क्या Changes किए गए? (What changes were made?)

### 1. ✅ `package.json` - `tsconfig-paths` को production dependencies में move किया
   - `tsconfig-paths` अब `dependencies` में है (पहले `devDependencies` में था)
   - `start` script update किया: `node -r tsconfig-paths/register dist/server.js`

### 2. ✅ `ecosystem.config.js` - PM2 configuration update किया
   - `node_args` में `-r tsconfig-paths/register` add किया

### 3. ✅ `scripts/deploy.sh` - Deployment script update किया
   - PM2 start command update किया

### 4. ✅ `Dockerfile` - Docker configuration update किया
   - CMD में `-r tsconfig-paths/register` add किया

### 5. ✅ `docs/VPS_DEPLOYMENT.md` - Complete deployment guide बनाया
   - Step-by-step instructions (हिंदी/English)
   - Troubleshooting guide
   - Verification steps

### 6. ✅ `scripts/verify-vps-setup.sh` - Verification script बनाया
   - VPS setup verify करने के लिए

---

## अब क्या करें? (What to do now?)

### Step 1: WinSCP से Files Upload करें

**WinSCP के साथ Files Upload करने के Steps:**

1. **WinSCP Open करें और Connect करें:**
   - WinSCP application open करें
   - New Session create करें:
     - **File protocol:** SFTP
     - **Host name:** आपका VPS IP address
     - **Port:** 22
     - **User name:** `deploy` (या आपका username)
     - **Password:** आपका VPS password
   - **Login** करें

2. **Updated Files Upload करें:**
   - **Left side (Local):** `C:\xampp\htdocs\main project\naukari\server` folder select करें
   - **Right side (Remote):** `/home/deploy/server` folder select करें
   
   **ये Files/Folders Upload करें:**
   - ✅ `package.json` (updated - tsconfig-paths अब dependencies में है)
   - ✅ `ecosystem.config.js` (updated - node_args में tsconfig-paths है)
   - ✅ `tsconfig.json` (path aliases configuration)
   - ✅ `src/` folder (पूरा folder - सभी source files)
   - ✅ `scripts/` folder (पूरा folder)
   - ✅ `env.example` file
   - ✅ `.env` file (अगर local पर है, तो upload करें - या VPS पर manually बनाएं)
   
   **ये Files/Folders न Upload करें:**
   - ❌ `node_modules/` (VPS पर `npm install` करेंगे)
   - ❌ `dist/` (VPS पर `npm run build` करेंगे)
   - ❌ `logs/` (automatically बनेगा)
   - ❌ `.git/` (अगर है तो)

3. **Upload Complete:**
   - सभी files upload होने के बाद WinSCP close करें
   - **Important:** अगर VPS पर पहले से files हैं, तो overwrite करें (WinSCP prompt पर "Yes" करें)

### Step 2: VPS पर SSH Connect करें और Verify करें

```bash
# SSH से VPS पर connect करें
ssh deploy@your-vps-ip

# Project directory में जाएं
cd ~/server

# Verify करें कि files upload हुई हैं
ls -la

# Important files check करें
cat package.json | grep tsconfig-paths  # Should show tsconfig-paths in dependencies
cat ecosystem.config.js | grep tsconfig-paths  # Should show tsconfig-paths in node_args
ls -la tsconfig.json  # Should exist
ls -la src/  # Should exist
```

### Step 3: Dependencies Reinstall करें

```bash
# Old node_modules delete करें
rm -rf node_modules package-lock.json

# Fresh install करें
npm install

# Verify करें कि tsconfig-paths install हुआ
npm list tsconfig-paths
```

### Step 4: Application Rebuild करें

```bash
# Build करें
npm run build

# Verify करें
ls -la dist/server.js
```

### Step 5: Application Start करें

#### Option A: Direct Start (Testing)
```bash
npm start
```

#### Option B: PM2 के साथ (Production)
```bash
# PM2 stop करें (अगर पहले से चल रहा है)
pm2 stop node-express-proto

# PM2 start करें
pm2 start ecosystem.config.js --env production

# Status check करें
pm2 status
pm2 logs node-express-proto
```

### Step 6: Verify करें

```bash
# Health check
curl http://localhost:3000/api/v1/health

# या verification script run करें
bash scripts/verify-vps-setup.sh
```

---

## Quick Test Commands

```bash
# 1. Check tsconfig-paths installed
npm list tsconfig-paths

# 2. Check start script
cat package.json | grep '"start"'

# 3. Test run
node -r tsconfig-paths/register dist/server.js

# 4. Check PM2 config
cat ecosystem.config.js | grep tsconfig-paths
```

---

## Important Notes

1. ✅ `tsconfig.json` file VPS पर project root में होनी चाहिए
2. ✅ `tsconfig-paths` package production dependencies में install होना चाहिए
3. ✅ Start command में `-r tsconfig-paths/register` include होना चाहिए
4. ✅ PM2 use कर रहे हैं तो `ecosystem.config.js` में `node_args` set होना चाहिए

---

## अगर अभी भी Problem है?

1. **Check करें कि `tsconfig-paths` install है:**
   ```bash
   npm list tsconfig-paths
   ```

2. **Check करें कि `tsconfig.json` file है:**
   ```bash
   ls -la tsconfig.json
   ```

3. **Manually test करें:**
   ```bash
   node -r tsconfig-paths/register dist/server.js
   ```

4. **PM2 logs check करें:**
   ```bash
   pm2 logs node-express-proto --lines 50
   ```

5. **Verification script run करें:**
   ```bash
   bash scripts/verify-vps-setup.sh
   ```

---

## Files Changed

- ✅ `package.json`
- ✅ `ecosystem.config.js`
- ✅ `scripts/deploy.sh`
- ✅ `Dockerfile`
- ✅ `docs/VPS_DEPLOYMENT.md` (new)
- ✅ `scripts/verify-vps-setup.sh` (new)

---

## Support

अगर अभी भी problem है, तो:
1. `WINSCP_UPLOAD_GUIDE.md` file पढ़ें - WinSCP से files upload करने की complete guide
2. `docs/VPS_DEPLOYMENT.md` file पढ़ें - detailed deployment guide
3. Verification script run करें: `bash scripts/verify-vps-setup.sh`
4. PM2 logs check करें: `pm2 logs node-express-proto`

---

## Quick Reference Files

- 📄 `WINSCP_UPLOAD_GUIDE.md` - WinSCP से files upload करने की step-by-step guide
- 📄 `docs/VPS_DEPLOYMENT.md` - Complete VPS deployment guide
- 📄 `VPS_FIX_SUMMARY.md` - यह file (quick reference)

Happy Deployment! 🚀

