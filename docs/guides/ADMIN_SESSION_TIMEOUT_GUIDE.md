# Admin Session Timeout - Setup & Testing Guide

## ✅ STATUS: AKTIF & BERFUNGSI

Session timeout **HANYA berlaku untuk ADMIN**, tidak untuk user biasa atau Event Organizer.

---

## ⏰ KONFIGURASI

### Timeout Settings:
```javascript
SESSION_TIMEOUT = 5 * 60 * 1000;  // 5 menit (production)
WARNING_TIME = 1 * 60 * 1000;     // Warning 1 menit sebelum timeout
```

### Mode Configuration:
```javascript
TEST_MODE = false;   // true = 2 menit timeout (testing)
                     // false = 5 menit timeout (production)

DEBUG_MODE = false;  // true = show console logs (development)
                     // false = no logs (production)
```

**File:** `frontend/src/components/common/SessionManager.jsx`

---

## 🔍 CARA KERJA

### 1. Auto Logout Trigger:
- **Admin tidak ada aktivitas selama 5 menit** → Auto logout
- **Warning muncul 1 menit sebelum logout** → Toast notification

### 2. Activity Detection:
Event yang mereset timer:
- `mousedown` - Klik mouse
- `mousemove` - Gerak mouse
- `keypress` - Ketik keyboard
- `scroll` - Scroll halaman
- `touchstart` - Touch (mobile)
- `click` - Click

### 3. Smart Timer Reset:
- Timer hanya reset jika **> 10 detik** sejak activity terakhir
- Mencegah terlalu sering reset timer

---

## 🧪 CARA TESTING

### Test 1: Enable Test Mode (2 menit timeout)
```javascript
// Ubah di SessionManager.jsx
const TEST_MODE = true;  // 2 menit timeout untuk testing
```

**Steps:**
1. Login sebagai admin
2. Biarkan idle (jangan sentuh mouse/keyboard)
3. Setelah 1 menit → warning toast muncul
4. Setelah 2 menit → auto logout

### Test 2: Activity Detection
```javascript
// Pastikan DEBUG_MODE = true untuk melihat logs
const DEBUG_MODE = true;
```

**Steps:**
1. Login sebagai admin
2. Buka Developer Console (F12)
3. Lihat logs:
   - `✅ Admin session management enabled`
   - `👂 Adding event listeners for activity tracking`
   - `⏰ Session timer reset - timeout in 5.0 minutes`
4. Gerakkan mouse atau ketik
5. Lihat log: `🔄 User activity detected - resetting timer`

### Test 3: Multi-Tab Logout Sync
**Steps:**
1. Login admin di 2 tab berbeda
2. Logout di tab 1
3. Tab 2 otomatis logout juga (storage event sync)

---

## 📊 CONSOLE LOGS (DEBUG MODE)

Saat `DEBUG_MODE = true`, akan muncul logs:

```
🔍 Admin check: { hasAdminToken: true, hasAdminUser: true, result: true }
📍 Route changed: /admin/dashboard, Admin: true
✅ Admin session management enabled
👂 Adding event listeners for activity tracking
⏰ Session timer reset - timeout in 5.0 minutes

// Saat user bergerak:
🔄 User activity detected - resetting timer
⏰ Session timer reset - timeout in 5.0 minutes

// Saat warning:
⚠️ Showing session warning

// Saat timeout:
🚪 Session timeout - logging out
```

---

## PRODUCTION DEPLOYMENT

### Before Deploy to Production (CURRENT - OPTIMIZED):
```javascript
TEST_MODE = false;   // 5 menit timeout
DEBUG_MODE = false;  // No console logs (reduces overhead)
```
**Benefits:**
- Zero console spam
- Better performance (no logging overhead)
- Cleaner browser console
- Production-ready

### Development/Testing:
```javascript
TEST_MODE = true;    // 2 menit timeout (faster testing)
DEBUG_MODE = true;   // Show detailed logs for debugging
```

---

## TROUBLESHOOTING

### Problem: Timeout tidak jalan
**Solution:**
1. Check console logs (set `DEBUG_MODE = true`)
2. Pastikan login sebagai admin (bukan user/EO)
3. Check localStorage:
   ```javascript
   localStorage.getItem('adminToken')  // harus ada
   localStorage.getItem('adminUser')   // harus ada
   ```

### Problem: Warning tidak muncul
**Solution:**
1. Check toast notification library
2. Pastikan react-toastify sudah di-import di App.jsx
3. Check browser notification permission

### Problem: Logout terlalu cepat
**Solution:**
1. Check `TEST_MODE` setting
2. Pastikan `TEST_MODE = false` untuk production
3. Verify `SESSION_TIMEOUT` value

### Problem: Tidak logout sama sekali
**Solution:**
1. Enable `DEBUG_MODE = true`
2. Check console untuk logs
3. Pastikan event listeners terpasang
4. Clear browser cache dan refresh (Ctrl+Shift+R)

---

## 📝 BEHAVIOR UNTUK SETIAP ROLE

| Role | Session Timeout | Auto Logout | Activity Tracking |
|------|----------------|-------------|-------------------|
| **Admin** | ✅ 5 menit | ✅ Yes | ✅ Yes |
| **Event Organizer** | ❌ None | ❌ No | ❌ No |
| **Regular User** | ❌ None | ❌ No | ❌ No |

---

## 🔐 SECURITY FEATURES

### 1. Admin-Only Timeout:
- Melindungi akses admin yang sensitif
- User biasa tidak perlu timeout (better UX)

### 2. Activity-Based Reset:
- Timer otomatis reset saat ada aktivitas
- Tidak logout saat admin masih bekerja

### 3. Multi-Tab Sync:
- Logout di satu tab = logout di semua tab
- Mencegah session inconsistency

### 4. Clear All Sessions:
- Logout menghapus semua token
- Clear localStorage & sessionStorage

---

## ✅ VERIFICATION CHECKLIST

Untuk memastikan timeout berfungsi:

- [x] SessionManager component ter-import di App.jsx
- [x] `DEBUG_MODE = true` menampilkan logs di console
- [x] Admin login berhasil (ada adminToken & adminUser)
- [x] Event listeners terpasang (check console)
- [x] Timer reset saat ada activity
- [x] Warning muncul 1 menit sebelum timeout
- [x] Auto logout setelah timeout
- [x] Multi-tab logout sync bekerja

---

## 🚀 NEXT STEPS

1. **Test di Development:**
   - Set `TEST_MODE = true` dan `DEBUG_MODE = true`
   - Test semua scenario
   - Verify logs di console

2. **Deploy to Production:**
   - Set `TEST_MODE = false` dan `DEBUG_MODE = false`
   - Monitor user feedback
   - Adjust timeout jika perlu

3. **Optional Improvements:**
   - Tambah "Keep Me Logged In" checkbox
   - Tambah manual session extension button
   - Custom timeout per admin role

---

## 📞 SUPPORT

Jika ada masalah:
1. Enable `DEBUG_MODE = true`
2. Capture console logs
3. Screenshot error messages
4. Report dengan detail steps to reproduce

**Auto logout sekarang sudah AKTIF dan BERFUNGSI untuk Admin!** 🎉
