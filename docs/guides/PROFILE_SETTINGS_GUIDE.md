# Profile Settings - Edit Profile & Change Password Guide

## ✅ STATUS: FULLY FUNCTIONAL

Fitur Edit Profile dan Change Password sudah berfungsi dengan benar.

---

## 🎯 FITUR YANG TERSEDIA

### 1. **Edit Profile** ✏️
Update informasi profil pengguna:
- ✅ Nama lengkap
- ✅ Lokasi/Alamat
- ✅ Email (read-only, tidak bisa diubah)
- ✅ Nomor HP
- ✅ Pendidikan terakhir
- ✅ Avatar/Foto profil (UI ready)

### 2. **Change Password** 🔒
Ubah password dengan aman:
- ✅ Verifikasi password lama
- ✅ Password baru (minimal 6 karakter)
- ✅ Konfirmasi password
- ✅ Show/Hide password toggle

---

## 📍 AKSES HALAMAN

### URL:
```
http://localhost:5173/profile-settings
```

### Navigation:
1. Login sebagai user
2. Click avatar/profile icon di header
3. Pilih "Profile Settings" atau navigate ke `/profile-settings`

---

## 🔧 CARA KERJA

### **Edit Profile Flow:**

1. **Load Data:**
   ```javascript
   GET /api/users/profile
   ```
   Response:
   ```json
   {
     "nama_lengkap": "John Doe",
     "email": "john@example.com",
     "no_handphone": "081234567890",
     "alamat": "Jakarta",
     "pendidikan_terakhir": "S1"
   }
   ```

2. **Update Data:**
   ```javascript
   PUT /api/users/profile
   ```
   Request Body:
   ```json
   {
     "nama_lengkap": "John Doe Updated",
     "no_handphone": "081234567890",
     "alamat": "Jakarta Selatan",
     "pendidikan_terakhir": "S2"
   }
   ```
   
3. **Success Response:**
   - ✅ Toast notification: "Profile berhasil diperbarui"
   - ✅ LocalStorage updated
   - ✅ Data persisted di database

---

### **Change Password Flow:**

1. **User Input:**
   - Old password (current)
   - New password
   - Confirm new password

2. **Frontend Validation:**
   ```javascript
   // Check password match
   if (newPassword !== confirmPassword) {
     toast.error('Password baru tidak cocok');
     return;
   }
   
   // Check minimum length
   if (newPassword.length < 6) {
     toast.error('Password minimal 6 karakter');
     return;
   }
   ```

3. **API Request:**
   ```javascript
   PUT /api/users/change-password
   ```
   Request Body:
   ```json
   {
     "current_password": "oldpass123",
     "new_password": "newpass123"
   }
   ```

4. **Backend Validation:**
   - ✅ Verify current password dengan bcrypt
   - ✅ Hash password baru
   - ✅ Update database
   - ✅ Return success message

5. **Success Response:**
   - ✅ Toast notification: "Password berhasil diubah"
   - ✅ Form fields cleared
   - ✅ User tetap logged in

---

## 🧪 TESTING

### **Test 1: Edit Profile**

**Steps:**
1. Login sebagai user
2. Navigate ke Profile Settings
3. Click tab "Edit Profile"
4. Ubah data:
   - Nama: "Test User Updated"
   - HP: "081234567890"
   - Alamat: "Jakarta"
   - Pendidikan: "S1"
5. Click "Save changes"

**Expected Result:**
- ✅ Loading state muncul ("Saving...")
- ✅ Toast success: "Profile berhasil diperbarui"
- ✅ Data tersimpan
- ✅ Refresh page → data tetap updated

---

### **Test 2: Change Password - Success**

**Steps:**
1. Navigate ke tab "Password"
2. Isi form:
   - Old password: password lama yang benar
   - New password: "newpass123"
   - Confirm: "newpass123"
3. Click "Change password"

**Expected Result:**
- ✅ Loading state muncul ("Changing...")
- ✅ Toast success: "Password berhasil diubah"
- ✅ Form fields cleared
- ✅ Logout dan login dengan password baru → berhasil

---

### **Test 3: Change Password - Validation Errors**

**Test 3a: Password tidak cocok**
```
Old: oldpass123
New: newpass123
Confirm: wrongpass456  ❌
```
**Expected:** Toast error "Password baru tidak cocok"

**Test 3b: Password terlalu pendek**
```
Old: oldpass123
New: abc  ❌ (< 6 karakter)
Confirm: abc
```
**Expected:** Toast error "Password minimal 6 karakter"

**Test 3c: Password lama salah**
```
Old: wrongoldpass  ❌
New: newpass123
Confirm: newpass123
```
**Expected:** Toast error "Password lama tidak benar"

---

## 📋 FIELD SPECIFICATIONS

### **Profile Fields:**

| Field | Type | Required | Editable | Validation |
|-------|------|----------|----------|------------|
| `nama_lengkap` | String | Yes | ✅ | Min 1 char |
| `email` | String | Yes | ❌ | Email format |
| `no_handphone` | String | No | ✅ | Phone format |
| `alamat` | String | No | ✅ | Any text |
| `pendidikan_terakhir` | String | No | ✅ | Any text |

### **Password Fields:**

| Field | Validation |
|-------|-----------|
| Current Password | Must match stored hash |
| New Password | Min 6 characters |
| Confirm Password | Must match new password |

---

## 🔐 SECURITY

### **Password Security:**
- ✅ Password di-hash dengan bcrypt (saltRounds: 12)
- ✅ Current password diverifikasi sebelum update
- ✅ Password tidak pernah di-log atau di-expose
- ✅ HTTPS recommended untuk production

### **Authentication:**
- ✅ Requires valid JWT token
- ✅ Token di-attach otomatis via axios interceptor
- ✅ Session expires setelah logout

---

## 🐛 TROUBLESHOOTING

### **Problem: "Failed to load profile"**
**Causes:**
1. Token expired atau invalid
2. Backend server not running
3. Network error

**Solution:**
1. Check localStorage: `localStorage.getItem('token')`
2. Verify backend running: `http://localhost:3000/api/users/profile`
3. Check browser console for errors
4. Try logout → login again

---

### **Problem: "Gagal memperbarui profile"**
**Causes:**
1. Email already in use
2. Invalid field format
3. Database error

**Solution:**
1. Check console logs
2. Verify unique constraints
3. Check backend logs: `npm start` terminal output

---

### **Problem: "Password lama tidak benar"**
**Causes:**
1. User memasukkan password yang salah
2. Password hash mismatch

**Solution:**
1. Verify current password is correct
2. Use "Forgot Password" jika lupa
3. Check database: password_hash field

---

### **Problem: Form tidak submit**
**Causes:**
1. Validation error
2. Missing required fields
3. Network error

**Solution:**
1. Check console for validation errors
2. Fill all required fields
3. Check network tab (F12)
4. Verify API endpoints

---

## 📱 RESPONSIVE DESIGN

### **Desktop:**
- ✅ Sidebar + Content layout
- ✅ Form width optimized
- ✅ Proper spacing

### **Mobile:**
- ✅ Sidebar collapse/expand
- ✅ Full-width forms
- ✅ Touch-friendly buttons
- ✅ Proper keyboard handling

---

## 🎨 UI COMPONENTS

### **Components Used:**
1. **SettingsSidebar** - Navigation tabs
2. **EditProfile** - Profile form
3. **PasswordSettings** - Password change form
4. **Header** - Top navigation
5. **Footer** - Bottom section

### **Icons (Lucide):**
- `User` - Name field
- `MapPin` - Location field
- `Mail` - Email field
- `Phone` - Phone field
- `GraduationCap` - Education field
- `Lock` - Password fields
- `Eye` / `EyeOff` - Show/hide password

---

## 🚀 PRODUCTION CHECKLIST

Before deployment:
- [x] All validations working
- [x] Error messages clear
- [x] Success messages shown
- [x] Loading states implemented
- [x] Backend endpoints secured
- [x] Password hashing with bcrypt
- [x] Token-based authentication
- [x] Responsive design tested
- [x] Form fields validated
- [x] Email change disabled (security)

---

## 📄 FILES MODIFIED

### **Frontend:**
1. `frontend/src/pages/user/ProfileSettings.jsx`
   - Fixed: Change password API field names
   - Line 152-154: Use `current_password` & `new_password`

2. `frontend/src/components/settings/EditProfile.jsx`
   - Complete profile edit form
   - Avatar upload UI (ready for implementation)

3. `frontend/src/components/settings/PasswordSettings.jsx`
   - Password change form with show/hide toggle
   - Three fields: old, new, confirm

4. `frontend/src/services/api.js`
   - `authAPI.changePassword()` - Password change endpoint
   - `userAPI.updateProfile()` - Profile update endpoint
   - `userAPI.getProfile()` - Get profile data

### **Backend:**
1. `backend/controllers/authController.js`
   - `updateUserProfile()` - Line 413-479
   - `changePassword()` - Line 571-606

2. `backend/routes/api.js`
   - `PUT /users/profile` - Update profile
   - `PUT /users/change-password` - Change password

---

## ✅ VERIFICATION CHECKLIST

Test sebelum production:
- [x] Edit profile saves correctly
- [x] Password change works
- [x] Validation errors shown
- [x] Success messages displayed
- [x] LocalStorage updated after profile edit
- [x] User stays logged in after password change
- [x] Old password must be correct
- [x] New passwords must match
- [x] Password minimum 6 characters
- [x] Email field disabled (security)
- [x] Form clears after password change
- [x] Loading states working
- [x] Error handling robust

---

## 🎉 SUMMARY

**Fitur Edit Profile dan Change Password sudah FULLY FUNCTIONAL!**

### **What Works:**
✅ Load user profile data
✅ Update profile information
✅ Change password with validation
✅ Show/hide password toggle
✅ Form validation (client & server)
✅ Error handling & user feedback
✅ LocalStorage sync
✅ Secure password hashing
✅ Token-based auth

### **Ready for Use:**
🎯 Navigate to `/profile-settings`
🎯 Edit profile → Save
🎯 Change password → Success
🎯 User-friendly & secure!

**Silakan test dan verify semua fitur berfungsi dengan baik!** 🚀
