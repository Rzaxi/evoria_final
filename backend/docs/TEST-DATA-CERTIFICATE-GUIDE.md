# 📋 Test Data Certificate Guide

## 🎯 Overview
Script SQL lengkap dengan 5 test participants, daily attendance records, dan certificate issuance untuk testing sistem sertifikat.

**File**: `seed-hero-events-with-placeholders.sql`

---

## 👥 Test Participants (5 Users)

| No | Nama | Email | Password | Role |
|----|------|-------|----------|------|
| 1 | Budi Santoso | budi.santoso@test.com | Test123! | user |
| 2 | Siti Nurhaliza | siti.nurhaliza@test.com | Test123! | user |
| 3 | Ahmad Rizki | ahmad.rizki@test.com | Test123! | user |
| 4 | Dewi Lestari | dewi.lestari@test.com | Test123! | user |
| 5 | Eko Prasetyo | eko.prasetyo@test.com | Test123! | user |

**Note**: Jika ingin login sebagai test user, generate proper bcrypt hash dulu dengan:
```javascript
const bcrypt = require('bcryptjs');
bcrypt.hash("Test123!", 10).then(hash => console.log(hash));
```
Lalu update password_hash di database.

---

## 📊 Certificate Eligibility by Event

### Event 1: Web Development Bootcamp
- **Durasi**: 7 hari (Dec 15-21, 2025)
- **Minimum Kehadiran**: 6 hari
- **Memberikan Sertifikat**: ✅ YES

| User | Total Hadir | Status | Certificate |
|------|-------------|--------|-------------|
| Budi Santoso | 7/7 hari | ✅ DAPAT | CERT-2025-WEBDEV-001 |
| Siti Nurhaliza | 6/7 hari | ✅ DAPAT | CERT-2025-WEBDEV-002 |
| Ahmad Rizki | 5/7 hari | ❌ TIDAK DAPAT | - |

**Catatan**: Ahmad tidak dapat karena hadir cuma 5 hari (kurang dari minimum 6)

---

### Event 2: UI/UX Design Workshop
- **Durasi**: 3 hari (Dec 10-12, 2025)
- **Minimum Kehadiran**: 3 hari (100%)
- **Memberikan Sertifikat**: ✅ YES

| User | Total Hadir | Status | Certificate |
|------|-------------|--------|-------------|
| Siti Nurhaliza | 3/3 hari | ✅ DAPAT | CERT-2025-UIUX-001 |
| Dewi Lestari | 2/3 hari | ❌ TIDAK DAPAT | - |
| Eko Prasetyo | 3/3 hari | ✅ DAPAT | CERT-2025-UIUX-002 |

**Catatan**: Dewi absent 1 hari, tidak memenuhi minimum 100% kehadiran

---

### Event 3: Digital Marketing Webinar
- **Durasi**: 1 hari (Dec 5, 2025)
- **Minimum Kehadiran**: 1 hari
- **Memberikan Sertifikat**: ✅ YES

| User | Total Hadir | Status | Certificate |
|------|-------------|--------|-------------|
| Budi Santoso | 1/1 hari | ✅ DAPAT | CERT-2025-DIGMAR-001 |
| Ahmad Rizki | 1/1 hari | ✅ DAPAT | CERT-2025-DIGMAR-002 |
| Dewi Lestari | 1/1 hari | ✅ DAPAT | CERT-2025-DIGMAR-003 |
| Eko Prasetyo | 1/1 hari | ✅ DAPAT | CERT-2025-DIGMAR-004 |

**Catatan**: Semua peserta hadir, semua dapat sertifikat

---

### Event 4: Indonesia Tech Summit
- **Durasi**: 2 hari (Dec 20-21, 2025)
- **Minimum Kehadiran**: 1 hari (50%)
- **Memberikan Sertifikat**: ✅ YES

| User | Total Hadir | Status | Certificate |
|------|-------------|--------|-------------|
| Budi Santoso | 2/2 hari | ✅ DAPAT | CERT-2025-TECHSUM-001 |
| Siti Nurhaliza | 1/2 hari | ✅ DAPAT | CERT-2025-TECHSUM-002 |
| Eko Prasetyo | 2/2 hari | ✅ DAPAT | CERT-2025-TECHSUM-003 |

**Catatan**: Siti hadir cuma 1 hari tapi tetap dapat karena minimum cuma 1 hari

---

### Event 5: Python Programming Bootcamp
- **Durasi**: 5 hari (Jan 10-14, 2026)
- **Minimum Kehadiran**: 4 hari (80%)
- **Memberikan Sertifikat**: ✅ YES

| User | Total Hadir | Status | Certificate |
|------|-------------|--------|-------------|
| Ahmad Rizki | 4/5 hari | ✅ DAPAT | CERT-2026-PYTHON-001 |
| Dewi Lestari | 3/5 hari | ❌ TIDAK DAPAT | - |

**Catatan**: Dewi hadir cuma 3 hari (60%), tidak mencapai minimum 80%

---

## 📈 Summary Statistics

### Total Certificates Issued: **13 certificates**

| Event | Total Peserta | Dapat Sertifikat | Tidak Dapat |
|-------|---------------|------------------|-------------|
| Web Dev Bootcamp | 3 | 2 (67%) | 1 (33%) |
| UI/UX Workshop | 3 | 2 (67%) | 1 (33%) |
| Digital Marketing | 4 | 4 (100%) | 0 (0%) |
| Tech Summit | 3 | 3 (100%) | 0 (0%) |
| Python Bootcamp | 2 | 1 (50%) | 1 (50%) |

### Certificate Count per User

| User | Total Events | Total Certificates |
|------|--------------|-------------------|
| Budi Santoso | 3 events | 3 certificates ✅ |
| Siti Nurhaliza | 3 events | 3 certificates ✅ |
| Ahmad Rizki | 3 events | 2 certificates |
| Dewi Lestari | 3 events | 1 certificate |
| Eko Prasetyo | 3 events | 2 certificates |

---

## 🔍 How to Verify

### 1. Check Events
```sql
SELECT 
  id, judul, durasi_hari, minimum_kehadiran, memberikan_sertifikat
FROM Events 
WHERE created_by = (SELECT id FROM Users WHERE email = 'sari.pro@gmail.com')
ORDER BY tanggal;
```

### 2. Check Participants
```sql
SELECT 
  u.nama, u.email,
  COUNT(DISTINCT er.event_id) as total_events_registered
FROM Users u
JOIN EventRegistrations er ON u.id = er.user_id
WHERE u.email LIKE '%@test.com'
GROUP BY u.id;
```

### 3. Check Attendance Summary
```sql
SELECT 
  u.nama,
  e.judul,
  COUNT(CASE WHEN da.status = 'present' THEN 1 END) as hadir,
  e.durasi_hari,
  e.minimum_kehadiran,
  CASE 
    WHEN COUNT(CASE WHEN da.status = 'present' THEN 1 END) >= e.minimum_kehadiran 
    THEN 'ELIGIBLE ✅' 
    ELSE 'NOT ELIGIBLE ❌' 
  END as status
FROM Users u
JOIN EventRegistrations er ON u.id = er.user_id
JOIN Events e ON er.event_id = e.id
LEFT JOIN DailyAttendances da ON er.event_id = da.event_id AND er.user_id = da.user_id
WHERE u.email LIKE '%@test.com'
GROUP BY u.id, e.id
ORDER BY e.judul, u.nama;
```

### 4. Check Certificates
```sql
SELECT 
  u.nama,
  e.judul,
  ci.certificate_number,
  ci.issued_date,
  ci.download_count
FROM certificates_issued ci
JOIN Users u ON ci.user_id = u.id
JOIN Events e ON ci.event_id = e.id
ORDER BY ci.issued_date DESC;
```

### 5. Check Certificate Status per User (Complete)
```sql
SELECT 
  u.nama,
  e.judul,
  COUNT(CASE WHEN da.status = 'present' THEN 1 END) as total_hadir,
  e.minimum_kehadiran,
  CASE 
    WHEN ci.id IS NOT NULL THEN 'ISSUED ✅'
    WHEN COUNT(CASE WHEN da.status = 'present' THEN 1 END) >= e.minimum_kehadiran THEN 'ELIGIBLE - NOT ISSUED ⚠️'
    ELSE 'NOT ELIGIBLE ❌'
  END as certificate_status
FROM Users u
JOIN EventRegistrations er ON u.id = er.user_id
JOIN Events e ON er.event_id = e.id
LEFT JOIN DailyAttendances da ON er.event_id = da.event_id AND er.user_id = da.user_id
LEFT JOIN certificates_issued ci ON e.id = ci.event_id AND u.id = ci.user_id
WHERE u.email LIKE '%@test.com' AND e.memberikan_sertifikat = 1
GROUP BY u.id, e.id, ci.id
ORDER BY u.nama, e.judul;
```

---

## 🎓 Expected Results

### Users dengan Most Certificates
1. **Budi Santoso** - 3 certificates
   - Web Dev Bootcamp ✅
   - Digital Marketing ✅
   - Tech Summit ✅

2. **Siti Nurhaliza** - 3 certificates
   - Web Dev Bootcamp ✅
   - UI/UX Workshop ✅
   - Tech Summit ✅

### Users dengan Least Certificates
- **Dewi Lestari** - 1 certificate (Digital Marketing only)
  - UI/UX Workshop ❌ (absent 1 day)
  - Python Bootcamp ❌ (only 60% attendance)

---

## 🚀 Quick Test Commands

```bash
# 1. Run the seed script
cd backend
mysql -u root -p event_management < seed-hero-events-with-placeholders.sql

# 2. Verify hasil
mysql -u root -p event_management

# 3. Di MySQL console, jalankan query verifikasi (sudah ada di akhir script)
```

---

## 📱 Testing di Frontend

### User Dashboard
Login sebagai test user untuk cek:
```
Email: budi.santoso@test.com
Password: (sesuai hash yang di-generate)
```

**Expected**:
- ✅ Lihat 3 events yang diikuti
- ✅ Lihat 3 certificates yang sudah di-issue
- ✅ Download button untuk setiap certificate

### Organizer Dashboard
Login sebagai sari.pro@gmail.com

**Expected**:
- ✅ Lihat 5 events yang dibuat
- ✅ Lihat total participants per event
- ✅ Lihat attendance records
- ✅ Lihat issued certificates count

---

## 🎉 Success Criteria

✅ 5 events created
✅ 5 test users created
✅ 15 event registrations
✅ 49 daily attendance records
✅ 13 certificates issued
✅ Correct eligibility logic (based on minimum kehadiran)
✅ Verification queries all work

**All test data ready for certificate system testing!** 🚀
