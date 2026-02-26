# QR Scanner Fix & Deployment Guide

## ✅ What Was Fixed

1. **jsQR Library Loading**: Moved jsQR script to load BEFORE app.js module
2. **Library Reference**: Changed `jsQR` to `window.jsQR` for proper global access
3. **Canvas Optimization**: Added `willReadFrequently` flag for better performance
4. **Error Handling**: Added try-catch and console logging for debugging
5. **Size Validation**: Added canvas size check before processing

## 🚀 Deploy Steps

### Option 1: Netlify (Recommended - 2 minutes)
1. Zip the entire `safegrid` folder
2. Go to https://app.netlify.com/drop
3. Drag the zip file
4. Get your HTTPS URL (e.g., `https://safegrid-demo.netlify.app`)

### Option 2: Vercel (3 minutes)
```bash
cd h:\vindru-demo@768-2\safegrid
npx vercel --prod
```

### Option 3: GitHub Pages (5 minutes)
1. Create new repo on GitHub
2. Upload safegrid folder contents
3. Enable Pages in Settings → Pages → Source: main branch

## 📱 Testing QR Scanner

### Step 1: Generate Test QR Codes
Open `test-qr.html` in your browser:
- Select location (e.g., "Main Entrance")
- Click "Generate QR Code"
- QR code appears on screen

### Step 2: Test on Mobile
1. Open deployed SAFEGRID URL on mobile (MUST be HTTPS)
2. Complete onboarding or skip
3. Click "📷 Scan QR to Set Location"
4. Allow camera permission when prompted
5. Point camera at QR code on computer screen
6. Should detect and set location automatically

### Step 3: Verify Detection
- Console should log: "QR Code detected: SAFEGRID:entrance"
- Location should update: "📍 Current: Main Entrance"
- Scanner should close automatically

## 🔧 Troubleshooting

### Camera Not Working
- **Check HTTPS**: Camera requires secure connection
- **Check Permissions**: Allow camera in browser settings
- **Try Manual Input**: Click "⌨️ Enter Location Manually"

### QR Not Detecting
- **Lighting**: Ensure good lighting on QR code
- **Distance**: Hold phone 15-30cm from screen
- **Focus**: Wait for camera to focus
- **QR Size**: Use test-qr.html (generates 300x300px codes)

### Library Not Loading
- **Check Console**: Open DevTools → Console
- **CDN Issue**: If jsQR fails, check internet connection
- **Cache**: Hard refresh (Ctrl+Shift+R)

## 📊 Test Locations

Use these node IDs for testing:
- `entrance` - Main Entrance
- `seminar1` - Seminar Hall 1
- `chemical_lab1` - Chemical Lab 1
- `bio_lab1` - Bio Medical Lab-1
- `corridor1` - Main Corridor
- `boys_toilet` - Boys Restroom
- `exit_ne` - North East Exit

## 🎯 Competition Demo Script

1. **Open test-qr.html on laptop**
2. **Generate QR for "entrance"**
3. **Open SAFEGRID on mobile**
4. **Scan QR** → Location set
5. **Search "seminar"** → Select Seminar Hall
6. **Start Navigation** → Show turn-by-turn
7. **Enable AR Mode** → Show camera overlay
8. **Enable Voice** → Hear announcements

## ✨ Features to Highlight

- ✅ Real-time QR scanning with jsQR
- ✅ Works offline after first load
- ✅ Mobile-optimized camera interface
- ✅ Fallback to manual input
- ✅ HTTPS secure
- ✅ PWA installable

## 🔗 URLs After Deployment

- **Main App**: `https://your-domain.netlify.app/`
- **Admin Panel**: `https://your-domain.netlify.app/admin.html`
- **QR Test**: `https://your-domain.netlify.app/test-qr.html`

---

**Ready to deploy!** 🚀
