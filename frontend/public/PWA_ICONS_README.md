# PWA Icons Setup Guide

This PWA requires icon files for proper installation and display. You need to create the following icon files:

## Required Icons

1. **icon-192.png** - 192x192 pixels
   - Used for Android home screen, iOS, and general app icons
   - Should be a square PNG with transparent or solid background

2. **icon-512.png** - 512x512 pixels
   - Used for Android splash screens and high-resolution displays
   - Should be a square PNG with transparent or solid background

3. **favicon.ico** - Multiple sizes (16x16, 32x32, 48x48)
   - Traditional favicon for browser tabs
   - Can be generated from a larger icon

## How to Create Icons

### Option 1: Using Online Tools
1. Visit https://realfavicongenerator.net/ or https://www.pwabuilder.com/imageGenerator
2. Upload your logo/icon (at least 512x512px)
3. Generate all required sizes
4. Download and place in `frontend/public/` folder

### Option 2: Using Image Editing Software
1. Create a square icon (512x512px recommended)
2. Export as PNG with transparent background
3. Resize to create:
   - icon-192.png (192x192px)
   - icon-512.png (512x512px)
   - favicon.ico (multiple sizes)

### Option 3: Using Command Line (ImageMagick)
```bash
# If you have a source icon (icon-source.png)
convert icon-source.png -resize 192x192 icon-192.png
convert icon-source.png -resize 512x512 icon-512.png
convert icon-source.png -define icon:auto-resize=16,32,48 favicon.ico
```

## Icon Design Guidelines

- **Use a simple, recognizable design** that works at small sizes
- **Ensure good contrast** for visibility on different backgrounds
- **Follow platform guidelines**:
  - iOS: Rounded corners are applied automatically
  - Android: Can use maskable icons (transparent padding recommended)
- **Test on different devices** to ensure visibility

## Current Status

⚠️ **Action Required**: Please create and add the icon files mentioned above to the `frontend/public/` folder for the PWA to work properly.

Once icons are added, the PWA will be fully functional with:
- ✅ Install prompt
- ✅ Offline support
- ✅ App-like experience
- ✅ Home screen icons

