# Progressive Web App (PWA) Setup Guide

Naukari application has been successfully converted to a Progressive Web App (PWA) with offline support, installability, and app-like experience.

## ✅ What's Been Implemented

### 1. **Web App Manifest** (`public/manifest.json`)
- ✅ App name and branding (Naukari)
- ✅ Icons configuration (192x192, 512x512)
- ✅ Theme colors and display mode
- ✅ App shortcuts for quick access
- ✅ Categories and metadata

### 2. **Service Worker** (`public/service-worker.js`)
- ✅ Offline support and caching
- ✅ Asset precaching on install
- ✅ Runtime caching for dynamic content
- ✅ Background sync support (ready for future use)
- ✅ Push notification support (ready for future use)
- ✅ Cache versioning and cleanup

### 3. **Install Prompt Component**
- ✅ Custom install prompt UI
- ✅ Automatic detection of install capability
- ✅ User-friendly install flow
- ✅ Dismissal tracking (won't show again for 7 days)

### 4. **Enhanced HTML Meta Tags**
- ✅ iOS PWA support (Apple touch icons, status bar)
- ✅ Windows PWA support (tile colors, browserconfig)
- ✅ Theme colors and viewport settings
- ✅ SEO-friendly meta tags

### 5. **Service Worker Registration**
- ✅ Automatic registration in production
- ✅ Update detection and notifications
- ✅ Error handling and logging

## 📋 Required Actions

### 1. Create PWA Icons

You need to create and add the following icon files to `frontend/public/`:

- **icon-192.png** (192x192 pixels)
- **icon-512.png** (512x512 pixels)
- **favicon.ico** (multiple sizes: 16x16, 32x32, 48x48)

See `frontend/public/PWA_ICONS_README.md` for detailed instructions.

### 2. Environment Configuration

Update your `.env` file (or create one from `env.example`):

```env
REACT_APP_ENABLE_PWA=true
```

By default, PWA features are enabled in production. Set this to `false` to disable PWA functionality.

## 🚀 Testing the PWA

### Local Testing (Development)

1. **Build the app for production:**
   ```bash
   cd frontend
   npm run build
   ```

2. **Serve the build folder:**
   ```bash
   # Using serve (install with: npm install -g serve)
   serve -s build -l 3000
   
   # Or using http-server (install with: npm install -g http-server)
   http-server build -p 3000
   ```

3. **Test PWA features:**
   - Open Chrome DevTools → Application tab
   - Check "Service Workers" section
   - Check "Manifest" section
   - Test "Lighthouse" audit for PWA score

### Production Testing

1. Deploy your app to a server with HTTPS (required for PWA)
2. Open the app in a mobile browser
3. Look for the install prompt
4. Test offline functionality by:
   - Installing the app
   - Turning off network
   - Verifying cached pages load

## 📱 PWA Features

### Offline Support
- Static assets are cached on first visit
- Pages can be viewed offline after initial load
- API calls are not cached (always fetch from network)

### Installability
- Users can install the app on their home screen
- Works on Android, iOS, and desktop browsers
- Custom install prompt appears automatically

### App-like Experience
- Standalone display mode (no browser UI)
- Custom theme colors
- App shortcuts for quick navigation
- Responsive design for all screen sizes

### Performance
- Faster page loads with caching
- Reduced server load
- Better user experience

## 🔧 Configuration

### Service Worker Caching Strategy

The service worker uses:
- **Precaching**: Essential assets cached on install
- **Runtime Caching**: Dynamic content cached on demand
- **Network First**: API calls always use network
- **Cache First**: Static assets served from cache

### Customizing Cache

Edit `frontend/public/service-worker.js` to:
- Add more assets to precache
- Change caching strategies
- Modify cache names and versions

### Disabling PWA

To disable PWA features:
1. Set `REACT_APP_ENABLE_PWA=false` in `.env`
2. Or remove service worker registration from `src/index.tsx`

## 🐛 Troubleshooting

### Service Worker Not Registering

1. **Check HTTPS**: PWA requires HTTPS (except localhost)
2. **Check Browser Support**: Some browsers don't support service workers
3. **Check Console**: Look for error messages in browser console
4. **Clear Cache**: Clear browser cache and service worker registrations

### Icons Not Showing

1. **Verify Files Exist**: Check that icon files are in `public/` folder
2. **Check File Names**: Ensure names match `manifest.json`
3. **Check File Sizes**: Icons should be exact sizes (192x192, 512x512)
4. **Rebuild**: Run `npm run build` after adding icons

### Install Prompt Not Showing

1. **Check Browser**: Not all browsers show install prompts
2. **Check HTTPS**: Must be served over HTTPS
3. **Check Manifest**: Verify manifest.json is valid
4. **Check Service Worker**: Service worker must be registered
5. **Already Installed**: If app is already installed, prompt won't show

## 📊 PWA Checklist

Use Lighthouse in Chrome DevTools to audit your PWA:

- ✅ HTTPS (required)
- ✅ Valid manifest.json
- ✅ Service worker registered
- ✅ Icons provided (192px and 512px)
- ✅ Responsive design
- ✅ Fast load times
- ✅ Offline functionality

## 🔮 Future Enhancements

Potential future PWA features:
- [ ] Background sync for form submissions
- [ ] Push notifications for job alerts
- [ ] Share API integration
- [ ] Periodic background sync
- [ ] Web Share Target API
- [ ] File System Access API

## 📚 Resources

- [MDN: Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [Web.dev: PWA](https://web.dev/progressive-web-apps/)
- [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Web App Manifest](https://developer.mozilla.org/en-US/docs/Web/Manifest)

---

**Note**: Remember to create the icon files (`icon-192.png`, `icon-512.png`, `favicon.ico`) for the PWA to be fully functional!

