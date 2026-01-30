# WinSCP से Files Upload करने की Complete Guide

## WinSCP क्या है?

WinSCP एक Windows application है जो आपको VPS (Linux server) पर files upload/download करने में मदद करता है।

---

## Step 1: WinSCP Download और Install करें

1. **WinSCP Download करें:**
   - Website: https://winscp.net/
   - Latest version download करें
   - Install करें

---

## Step 2: WinSCP में VPS Connect करें

### 2.1. New Session Create करें

1. WinSCP open करें
2. **"New Session"** button click करें (या `Ctrl+N`)
3. **Session settings** में fill करें:
   - **File protocol:** `SFTP` select करें
   - **Host name:** आपका VPS IP address
     - Example: `123.45.67.89` या `server1.yourdomain.com`
   - **Port number:** `22` (default)
   - **User name:** `deploy` (या आपका VPS username)
   - **Password:** आपका VPS password
   - **Save password:** ✅ Check करें (optional, convenience के लिए)

4. **"Save"** button click करें
   - Session name दें (जैसे: "My VPS Server")
5. **"Login"** button click करें

### 2.2. First Time Connection

- पहली बार connect करने पर security warning आ सकता है
- **"Yes"** या **"Accept"** click करें

---

## Step 3: Files Upload करें

### 3.1. WinSCP Interface समझें

WinSCP में दो panels होते हैं:

- **Left Panel (Local):** आपका Windows computer
- **Right Panel (Remote):** VPS server

### 3.2. Local Folder Select करें

**Left side में:**
1. Navigate करें: `C:\xampp\htdocs\main project\naukari\server`
2. या address bar में path paste करें

### 3.3. Remote Folder Select करें

**Right side में:**
1. Navigate करें: `/home/deploy/server`
2. या address bar में path paste करें
3. अगर folder नहीं है, तो:
   - Right click → **"New"** → **"Directory"**
   - Name: `server`
   - **OK** click करें

### 3.4. Files Select करें

**Left side (Local) से ये files/folders select करें:**

✅ **Upload करें:**
- `package.json` (updated version)
- `tsconfig.json`
- `ecosystem.config.js` (updated version)
- `env.example`
- `.env` (अगर local पर है)
- `src/` folder (पूरा folder - right click → **"Copy"**)
- `scripts/` folder (पूरा folder)
- `Dockerfile` (अगर use कर रहे हैं)
- `docker-compose.yml` (अगर use कर रहे हैं)
- `README.md` (optional)
- `docs/` folder (optional)

❌ **न Upload करें:**
- `node_modules/` folder (बहुत बड़ा है, VPS पर install करेंगे)
- `dist/` folder (VPS पर build करेंगे)
- `logs/` folder (automatically बनेगा)
- `.git/` folder (अगर है तो)
- `*.log` files

### 3.5. Upload करें

**Method 1: Drag and Drop**
- Left side से files/folders select करें
- Right side में drag करें
- Drop करें

**Method 2: Copy/Paste**
- Left side से files/folders select करें
- Right click → **"Copy"**
- Right side में जाएं
- Right click → **"Paste"**

**Method 3: Upload Button**
- Files select करें
- Top menu में **"Upload"** button click करें
- Destination folder confirm करें
- **"OK"** click करें

### 3.6. Overwrite Confirmation

अगर VPS पर पहले से same files हैं, तो:
- **"Overwrite"** या **"Yes to All"** select करें
- **"OK"** click करें

---

## Step 4: Upload Progress Check करें

1. Bottom panel में **"Transfer"** tab check करें
2. Upload progress देखें
3. Errors check करें (अगर कोई हो)

---

## Step 5: SSH से Verify करें

WinSCP में built-in terminal भी है, या separate SSH client use करें:

### WinSCP Terminal Use करें:

1. WinSCP में **"Commands"** menu → **"Open Terminal"** (या `Ctrl+P`)
2. Terminal window open होगा

### या Separate SSH Client:

1. PuTTY या MobaXterm open करें
2. VPS पर connect करें
3. Commands run करें:

```bash
# Project directory में जाएं
cd ~/server

# Files list करें
ls -la

# Important files verify करें
ls -la package.json
ls -la tsconfig.json
ls -la ecosystem.config.js
ls -la src/

# package.json check करें (tsconfig-paths dependencies में होना चाहिए)
cat package.json | grep -A 5 "tsconfig-paths"

# ecosystem.config.js check करें (tsconfig-paths node_args में होना चाहिए)
cat ecosystem.config.js | grep tsconfig-paths
```

---

## Step 6: Dependencies Install करें

SSH terminal में:

```bash
cd ~/server

# Old node_modules delete करें (अगर है)
rm -rf node_modules package-lock.json

# Dependencies install करें
npm install

# Verify करें
npm list tsconfig-paths
```

---

## Step 7: Build करें

```bash
# Build करें
npm run build

# Verify करें
ls -la dist/server.js
```

---

## Step 8: Application Start करें

```bash
# Start करें
npm start

# या PM2 के साथ
pm2 start ecosystem.config.js --env production
```

---

## Common Issues और Solutions

### Issue 1: Connection Failed

**Error:** "Connection refused" या "Timeout"

**Solution:**
- VPS IP address सही है या नहीं check करें
- Port 22 open है या नहीं check करें
- VPS firewall settings check करें
- VPS provider के dashboard में SSH access enable है या नहीं check करें

### Issue 2: Permission Denied

**Error:** "Permission denied" upload करते समय

**Solution:**
```bash
# SSH से VPS पर जाएं
ssh deploy@your-vps-ip

# Folder permissions check करें
ls -la ~/server

# Permissions fix करें
chmod 755 ~/server
chown -R deploy:deploy ~/server
```

### Issue 3: Files Upload नहीं हो रहे

**Solution:**
- WinSCP में **"Options"** → **"Preferences"** → **"Transfer"** में:
  - **"Binary"** mode select करें
  - **"Preserve timestamp"** uncheck करें (अगर problem हो)
- Files को individually upload करें (batch में नहीं)
- WinSCP restart करें

### Issue 4: Upload बहुत Slow है

**Solution:**
- `node_modules/` folder न upload करें
- `dist/` folder न upload करें
- केवल source files upload करें
- Compression use करें (WinSCP settings में)

---

## Tips और Best Practices

1. ✅ **पहले Important Files Upload करें:**
   - `package.json`
   - `tsconfig.json`
   - `.env` (अगर है)

2. ✅ **Folders Upload करते समय:**
   - Right click → **"Copy"** → Right side में **"Paste"**
   - या drag and drop करें

3. ✅ **Large Files के लिए:**
   - WinSCP में **"Options"** → **"Transfer"** → **"Background transfers"** enable करें

4. ✅ **Security:**
   - `.env` file में sensitive data है, upload करते समय careful रहें
   - Password save करने से पहले think करें

5. ✅ **Backup:**
   - Upload करने से पहले VPS पर existing files का backup लें

---

## Quick Reference

### WinSCP Keyboard Shortcuts

- `Ctrl+N` - New Session
- `Ctrl+P` - Open Terminal
- `F5` - Upload
- `F6` - Move/Rename
- `F9` - Toggle Panels
- `Ctrl+C` - Copy
- `Ctrl+V` - Paste
- `Delete` - Delete

### Important Paths

**Local (Windows):**
```
C:\xampp\htdocs\main project\naukari\server
```

**Remote (VPS Linux):**
```
/home/deploy/server
```

---

## Next Steps

Files upload करने के बाद:

1. ✅ SSH से verify करें
2. ✅ Dependencies install करें: `npm install`
3. ✅ Build करें: `npm run build`
4. ✅ Start करें: `npm start` या PM2 use करें
5. ✅ Health check करें: `curl http://localhost:3000/api/v1/health`

---

Happy Uploading! 🚀

