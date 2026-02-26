# 🚀 SAFEGRID Deployment Guide

## Pre-Deployment Checklist

### 1. Create PWA Icons

You need to create two icon files:

**Required Sizes:**
- `images/icon-192.png` (192x192 pixels)
- `images/icon-512.png` (512x512 pixels)

**Design Recommendations:**
- Use the 🛡️ shield emoji or create a custom logo
- Background: #1a73e8 (primary blue)
- Text: "SAFEGRID" in white
- Keep design simple and recognizable

**Quick Creation Options:**

**Option A: Online Tool**
1. Go to https://www.favicon-generator.org/
2. Upload a logo or use text
3. Generate PWA icons
4. Download and place in `images/` folder

**Option B: Canva**
1. Create 512x512 design
2. Export as PNG
3. Resize to 192x192 for smaller version

**Option C: Placeholder (for testing)**
Create simple colored squares:
- Open Paint/Preview
- Create 512x512 blue square
- Add white text "SG"
- Save as icon-512.png
- Resize to 192x192 for icon-192.png

---

## Deployment Options

### Option 1: Vercel (Recommended - Easiest)

**Why Vercel?**
- ✅ Free tier available
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Zero configuration
- ✅ Instant deployment

**Steps:**

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Navigate to project**
   ```bash
   cd safegrid
   ```

3. **Deploy**
   ```bash
   vercel
   ```

4. **Answer prompts:**
   ```
   ? Set up and deploy "safegrid"? [Y/n] Y
   ? Which scope? Your account
   ? Link to existing project? [y/N] N
   ? What's your project's name? safegrid
   ? In which directory is your code located? ./
   ? Want to override the settings? [y/N] N
   ```

5. **Get your URL**
   ```
   ✅ Production: https://safegrid-xxxxx.vercel.app
   ```

6. **Custom Domain (Optional)**
   ```bash
   vercel domains add safegrid.yourdomain.com
   ```

**Update for Production:**
```bash
vercel --prod
```

---

### Option 2: Netlify (Drag & Drop)

**Why Netlify?**
- ✅ Easiest deployment (drag & drop)
- ✅ Free tier
- ✅ Automatic HTTPS
- ✅ Form handling
- ✅ Split testing

**Steps:**

1. **Go to Netlify Drop**
   - Visit: https://app.netlify.com/drop

2. **Drag Folder**
   - Drag the entire `safegrid` folder
   - Wait for upload

3. **Get URL**
   ```
   https://random-name-12345.netlify.app
   ```

4. **Customize (Optional)**
   - Click "Site settings"
   - Change site name
   - Add custom domain

**Or use CLI:**
```bash
npm install -g netlify-cli
cd safegrid
netlify deploy --prod
```

---

### Option 3: GitHub Pages (Free)

**Why GitHub Pages?**
- ✅ Completely free
- ✅ Integrated with Git
- ✅ Version control
- ✅ Easy rollback

**Steps:**

1. **Create GitHub Repository**
   - Go to https://github.com/new
   - Name: `safegrid`
   - Public repository

2. **Push Code**
   ```bash
   cd safegrid
   git init
   git add .
   git commit -m "Initial SAFEGRID deployment"
   git branch -M main
   git remote add origin https://github.com/USERNAME/safegrid.git
   git push -u origin main
   ```

3. **Enable Pages**
   - Go to repository Settings
   - Scroll to "Pages"
   - Source: Deploy from branch
   - Branch: main / root
   - Save

4. **Access Site**
   ```
   https://USERNAME.github.io/safegrid
   ```

**Note:** If deploying to subdirectory, update service worker paths:
```javascript
// In service-worker.js, add base path
const BASE = '/safegrid';
const urlsToCache = [
    BASE + '/',
    BASE + '/index.html',
    // ... etc
];
```

---

### Option 4: Firebase Hosting

**Why Firebase?**
- ✅ Google infrastructure
- ✅ Free tier (10GB/month)
- ✅ Fast global CDN
- ✅ Easy SSL

**Steps:**

1. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login**
   ```bash
   firebase login
   ```

3. **Initialize**
   ```bash
   cd safegrid
   firebase init hosting
   ```

4. **Configure:**
   ```
   ? What do you want to use as your public directory? ./
   ? Configure as a single-page app? Yes
   ? Set up automatic builds? No
   ```

5. **Deploy**
   ```bash
   firebase deploy
   ```

6. **Get URL**
   ```
   https://safegrid-xxxxx.web.app
   ```

---

### Option 5: Self-Hosted (Apache/Nginx)

**For institutional servers:**

**Apache (.htaccess):**
```apache
# Enable HTTPS redirect
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Enable service worker
<FilesMatch "service-worker\.js$">
    Header set Service-Worker-Allowed "/"
    Header set Cache-Control "no-cache"
</FilesMatch>

# Enable PWA manifest
<FilesMatch "manifest\.json$">
    Header set Content-Type "application/manifest+json"
</FilesMatch>
```

**Nginx (nginx.conf):**
```nginx
server {
    listen 80;
    server_name safegrid.yourdomain.com;
    root /var/www/safegrid;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /service-worker.js {
        add_header Cache-Control "no-cache";
        add_header Service-Worker-Allowed "/";
    }

    location /manifest.json {
        add_header Content-Type "application/manifest+json";
    }
}
```

**Upload:**
```bash
scp -r safegrid/* user@server:/var/www/safegrid/
```

---

## Post-Deployment Steps

### 1. Test PWA Installation

**On Android:**
1. Open Chrome
2. Visit your deployed URL
3. Tap menu (⋮)
4. Select "Add to Home Screen"
5. Confirm installation
6. Test offline mode

**On iOS:**
1. Open Safari
2. Visit your deployed URL
3. Tap Share button
4. Select "Add to Home Screen"
5. Confirm installation

### 2. Test Offline Functionality

1. Load the app
2. Turn on Airplane Mode
3. Close and reopen app
4. Verify navigation works
5. Check "Offline Mode" badge appears

### 3. Generate QR Codes

1. Go to `/admin.html`
2. Select each node
3. Click "Generate QR Code"
4. Download PNG files
5. Print on A4 paper
6. Laminate for durability
7. Place at physical locations

**QR Code Placement Tips:**
- Eye level (5-6 feet)
- Well-lit areas
- Near decision points
- Protected from weather
- Clear line of sight

### 4. Configure Event Mode

1. Access Admin Panel
2. Go to "Event Venue Mapping"
3. Add event labels for each room
4. Test toggle on main page
5. Export configuration as backup

### 5. Share with Users

**Create QR Code for App:**
```
https://your-deployment-url.com
```

**Print Posters:**
```
┌─────────────────────────┐
│   [QR CODE]             │
│                         │
│   SAFEGRID              │
│   Campus Navigation     │
│                         │
│   Scan to Install       │
└─────────────────────────┘
```

**Share via:**
- College website
- Student WhatsApp groups
- Email announcements
- Social media
- Notice boards

---

## Performance Optimization

### 1. Compress Images

```bash
# Install imagemin
npm install -g imagemin-cli

# Compress icons
imagemin images/*.png --out-dir=images/
```

### 2. Minify Code (Optional)

For production, minify JS/CSS:

```bash
# Install terser
npm install -g terser

# Minify JavaScript
terser js/app.js -o js/app.min.js
terser js/graph.js -o js/graph.min.js
terser js/qr.js -o js/qr.min.js
terser js/admin.js -o js/admin.min.js

# Update HTML to use .min.js files
```

### 3. Enable Compression

Most hosting platforms enable gzip automatically. Verify:
```bash
curl -H "Accept-Encoding: gzip" -I https://your-url.com
```

---

## Monitoring & Analytics

### Add Google Analytics (Optional)

Add to `<head>` in index.html:
```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### Track Events

```javascript
// In app.js, add tracking
gtag('event', 'navigation_started', {
    'from': this.currentLocation,
    'to': this.destination,
    'mode': this.navigationMode
});
```

---

## Troubleshooting Deployment

### Issue: PWA Not Installing

**Solution:**
- Ensure HTTPS is enabled
- Check manifest.json is accessible
- Verify service worker registers
- Check browser console for errors

### Issue: Service Worker Not Caching

**Solution:**
```javascript
// In service-worker.js, add logging
console.log('Service Worker: Installing...');
console.log('Service Worker: Caching files...');
```

### Issue: 404 on Refresh

**Solution:**
Add redirect rules:

**Vercel (vercel.json):**
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```

**Netlify (_redirects):**
```
/*    /index.html   200
```

### Issue: Camera Not Working

**Solution:**
- Must use HTTPS (not HTTP)
- localhost is allowed for testing
- Check browser permissions

---

## Competition Presentation Tips

### Demo Flow

1. **Show Mobile Installation**
   - Open on phone
   - Install to home screen
   - Launch from icon

2. **Demonstrate QR Scanning**
   - Scan location QR
   - Show current location set

3. **Navigate Normal Mode**
   - Search destination
   - Start navigation
   - Show step-by-step

4. **Switch to Wheelchair Mode**
   - Toggle mode
   - Show route recalculation
   - Highlight stair avoidance

5. **Emergency Mode**
   - Switch to emergency
   - Show nearest exit routing

6. **Fiesta Event Mode**
   - Toggle event mode
   - Show room name changes
   - Search event venues

7. **Offline Capability**
   - Turn on airplane mode
   - Show continued functionality
   - Highlight offline badge

8. **Admin Panel**
   - Show label editing
   - Generate QR code
   - Export configuration

### Key Talking Points

- ✅ **Zero Infrastructure** - No servers needed
- ✅ **Rapid Deployment** - Any building in hours
- ✅ **Event Flexibility** - Instant venue transformation
- ✅ **Accessibility First** - Wheelchair-friendly routing
- ✅ **Emergency Ready** - Quick exit guidance
- ✅ **Offline Capable** - Works without internet
- ✅ **Open Source** - Free for all institutions

---

## Support & Updates

### Update Deployed App

**Vercel:**
```bash
vercel --prod
```

**Netlify:**
```bash
netlify deploy --prod
```

**GitHub Pages:**
```bash
git add .
git commit -m "Update"
git push
```

### Version Control

Update version in:
- `manifest.json` → version field
- `service-worker.js` → CACHE_NAME
- `README.md` → version number

---

**Your SAFEGRID deployment is ready! 🚀**

For questions or issues, check the README.md or create an issue on GitHub.
