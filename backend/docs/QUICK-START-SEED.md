# 🚀 Quick Start - Seed Hero Events & Test Data

## ⚡ Fast Setup (5 menit)

### 1. Run SQL Script

```bash
# Buka MySQL
mysql -u root -p

# Pilih database
USE event_management;

# Run script
SOURCE seed-hero-events-with-placeholders.sql;
```

### 2. Apa yang Ter-create?

✅ **5 Events** untuk Hero section:
1. Web Development Bootcamp (7 hari)
2. UI/UX Design Workshop (3 hari)
3. Digital Marketing Webinar (1 hari, FREE)
4. Indonesia Tech Summit (2 hari)
5. Python Programming Bootcamp (5 hari)

✅ **5 Test Users**:
- budi.santoso@test.com
- siti.nurhaliza@test.com
- ahmad.rizki@test.com
- dewi.lestari@test.com
- eko.prasetyo@test.com

✅ **15 Registrations** - User daftar ke berbagai events

✅ **49 Attendance Records** - Daily check-in data

✅ **13 Certificates** - Issued to eligible participants

---

## 🎓 Certificate Summary

| User | Total Events | Certificates | Events |
|------|--------------|--------------|--------|
| Budi Santoso | 3 | 3 ✅ | Web Dev, Digital Marketing, Tech Summit |
| Siti Nurhaliza | 3 | 3 ✅ | Web Dev, UI/UX, Tech Summit |
| Ahmad Rizki | 3 | 2 | Digital Marketing, Python |
| Dewi Lestari | 3 | 1 | Digital Marketing only |
| Eko Prasetyo | 3 | 2 | UI/UX, Digital Marketing |

---

## ✅ Verify Data

### Quick Check
```sql
-- 1. Check events
SELECT judul, durasi_hari, minimum_kehadiran 
FROM Events 
WHERE created_by = (SELECT id FROM Users WHERE email = 'sari.pro@gmail.com')
ORDER BY tanggal;

-- 2. Check users
SELECT nama_lengkap, email 
FROM Users 
WHERE email LIKE '%@test.com';

-- 3. Check certificates
SELECT 
  u.nama_lengkap,
  e.judul,
  ci.certificate_number,
  ci.download_count
FROM certificates_issued ci
JOIN Users u ON ci.user_id = u.id
JOIN Events e ON ci.event_id = e.id
ORDER BY ci.issued_date DESC;
```

### Detailed Check
Script sudah include 4 verification queries di akhir:
1. Events summary with certificate stats
2. Certificate eligibility per user
3. Detail attendance records
4. Issued certificates list

---

## 🎯 Expected Results

### Events Created
```
✅ 5 events by sari.pro@gmail.com
✅ All with placeholder flyer images from Unsplash
✅ All set to "published" status
✅ All have certificate requirements set
```

### Participants
```
✅ 5 test users created (role: 'user')
✅ All verified (is_verified = 1)
✅ Ready for testing
```

### Attendance & Certificates
```
✅ 49 daily attendance records
✅ Mix of 'present' and 'absent' status
✅ 13 certificates issued based on attendance
✅ Some users eligible but not all
```

---

## 📱 Test di Frontend

### Homepage Hero Section
```
URL: http://localhost:3001

Expected:
✅ 5 different event cards
✅ Auto-rotate animation
✅ Different flyer images
✅ JOIN NOW links to event detail
```

### User Dashboard (jika password hash sudah diupdate)
```
Login: budi.santoso@test.com
Password: Test123! (need to generate hash first)

Expected:
✅ See 3 registered events
✅ See 3 certificates issued
✅ Download certificate buttons
```

### Organizer Dashboard
```
Login: sari.pro@gmail.com

Expected:
✅ See 5 events created
✅ View participants per event
✅ View attendance records
✅ See certificate issuance stats
```

---

## 🔧 Troubleshooting

### Error: User not found
```sql
-- Check if sari.pro@gmail.com exists
SELECT id, nama_lengkap, email, role FROM Users WHERE email = 'sari.pro@gmail.com';

-- If not exist, create first or change @user_id in script
```

### Error: Unknown column 'nama'
✅ Already fixed! Uses `nama_lengkap` now

### Error: Unknown column 'createdAt' in certificates_issued
✅ Already fixed! Uses `issued_date` only

### Want to login as test user?
```javascript
// Generate password hash
const bcrypt = require('bcryptjs');
bcrypt.hash('Test123!', 10).then(hash => {
  console.log(hash);
  // Update di database:
  // UPDATE Users SET password_hash = 'hasil_hash' WHERE email = 'budi.santoso@test.com';
});
```

---

## 📚 More Info

- **Full Guide**: `TEST-DATA-CERTIFICATE-GUIDE.md`
- **SQL Script**: `seed-hero-events-with-placeholders.sql`
- **Setup Docs**: `SETUP.md`

---

## 🎉 Success Criteria

- [x] 5 events created
- [x] 5 test users created
- [x] 15 event registrations
- [x] 49 attendance records
- [x] 13 certificates issued
- [x] Verification queries all work
- [x] Hero section shows 5 different events

**Ready for certificate system testing!** 🚀
