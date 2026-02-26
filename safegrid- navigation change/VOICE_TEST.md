# ⚡ Quick Test - Voice & Onboarding

## Test in 3 Minutes:

### 1. Test Onboarding (30 seconds)

**First, clear localStorage:**
```javascript
// Open browser console (F12)
localStorage.removeItem('safegrid_onboarded');
// Refresh page (Ctrl+R)
```

**Should see:**
- ✅ Welcome screen with 👋 icon
- ✅ "Get Started" button
- ✅ Progress dots at bottom

**Click through:**
- Click "Get Started"
- Click "Next" 3 times
- Click "Start Navigating"
- Onboarding closes

**Refresh page:**
- ✅ Onboarding should NOT appear again

---

### 2. Test Voice Guidance (1 minute)

**Enable voice:**
```
1. Toggle "🔊 Voice Guidance" ON
2. Should hear: "Voice guidance enabled"
```

**Start navigation:**
```
1. Click "⌨️ Enter Location Manually"
2. Type: entrance
3. Search: seminar1
4. Click "Start Navigation"
5. Should hear: "Navigation started to Seminar Hall 1"
```

**Listen:**
```
After 5 seconds, should hear:
"Turn [direction] towards [destination], [distance] meters ahead"
```

---

### 3. Test Voice in AR Mode (30 seconds)

**Enable AR + Voice:**
```
1. Make sure voice is ON
2. Toggle "📱 AR Guidance Mode" ON
3. Allow camera permission
4. Should hear directions with camera overlay
```

---

## ✅ Success Criteria

**Onboarding:**
- [x] Shows on first load
- [x] Can skip
- [x] Doesn't show again after completion
- [x] Smooth animations

**Voice:**
- [x] Toggle works
- [x] Confirmation heard
- [x] Navigation announcements work
- [x] Works in AR mode
- [x] Arrival announcement works

---

## 🐛 Troubleshooting

**No voice?**
- Check browser supports speech synthesis
- Check volume is up
- Try Chrome (best support)

**Onboarding won't show?**
- Clear localStorage
- Hard refresh (Ctrl+Shift+R)

**Voice too fast/slow?**
- Edit voice.js → utterance.rate

---

**All working? ✅ Features ready for demo!**
