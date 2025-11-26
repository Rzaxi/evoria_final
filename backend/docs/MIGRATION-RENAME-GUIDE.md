# 🔧 Migration Files Rename Guide

## ❌ Problem

Multiple migration files with **2024 timestamps** are trying to run **BEFORE** table creation (2025-08-19), causing errors:
- `Table 'hi.eventregistrations' doesn't exist`
- `Table 'hi.users' doesn't exist`
- And more...

## 📋 Files That Need Renaming

All these files have **wrong timestamps** and must be renamed:

| Old Filename (2024) | New Filename (2025) | Reason |
|---------------------|---------------------|---------|
| `20240903-add-status-to-eventregistrations.js` | `20250820-add-status-to-eventregistrations.js` | ALTER TABLE |
| `20241120-add-payment-id-to-registrations.js` | `20250821-add-payment-id-to-registrations.js` | ALTER TABLE |
| `20241120-add-xendit-fields-to-payments.js` | `20250822-add-xendit-fields-to-payments.js` | ALTER TABLE |
| `20241120-create-invoices.js` | `20250823-create-invoices.js` | CREATE TABLE |
| `20241120-create-payments.js` | `20250824-create-payments.js` | CREATE TABLE |
| `20241126-add-username-to-users.js` | `20250825-add-username-to-users.js` | ALTER TABLE |
| `20241126-update-event-kategori-enum.js` | `20250826-update-event-kategori-enum.js` | ALTER TABLE |

---

## ✅ Solution Options

### **Option 1: PowerShell Script (EASIEST)**

#### Step 1: Run Script
```powershell
# Navigate to backend folder
cd "C:\xampp\htdocs\ujikom_event - Copy\backend"

# Run rename script
powershell -ExecutionPolicy Bypass -File "database\scripts\fix-migration-names.ps1"
```

#### Step 2: Reset Database
```sql
-- In phpMyAdmin or MySQL command line
USE hi;
DROP TABLE IF EXISTS SequelizeMeta;
```

#### Step 3: Migrate
```bash
npx sequelize-cli db:migrate
```

---

### **Option 2: Manual Rename**

Navigate to migrations folder:
```bash
cd backend\migrations
```

#### Rename Each File:

**File 1:**
```powershell
Rename-Item "20240903-add-status-to-eventregistrations.js" "20250820-add-status-to-eventregistrations.js"
```

**File 2:**
```powershell
Rename-Item "20241120-add-payment-id-to-registrations.js" "20250821-add-payment-id-to-registrations.js"
```

**File 3:**
```powershell
Rename-Item "20241120-add-xendit-fields-to-payments.js" "20250822-add-xendit-fields-to-payments.js"
```

**File 4:**
```powershell
Rename-Item "20241120-create-invoices.js" "20250823-create-invoices.js"
```

**File 5:**
```powershell
Rename-Item "20241120-create-payments.js" "20250824-create-payments.js"
```

**File 6:**
```powershell
Rename-Item "20241126-add-username-to-users.js" "20250825-add-username-to-users.js"
```

**File 7:**
```powershell
Rename-Item "20241126-update-event-kategori-enum.js" "20250826-update-event-kategori-enum.js"
```

#### Then Reset & Migrate:
```sql
-- MySQL
USE hi;
DROP TABLE IF EXISTS SequelizeMeta;
```

```bash
# Terminal
cd ..
npx sequelize-cli db:migrate
```

---

### **Option 3: File Explorer (GUI)**

1. Open File Explorer
2. Navigate to: `C:\xampp\htdocs\ujikom_event - Copy\backend\migrations`
3. Rename each file manually:
   - Right-click file → Rename
   - Change timestamp from `2024xxxx` to `2025xxxx`
4. Follow reset & migrate steps above

---

## 📊 Correct Migration Order (After Rename)

```
✅ CORRECT ORDER:
1. 20250819134500-create-user.js                          (CREATE USERS)
2. 20250819134515-create-event.js                         (CREATE EVENTS)
3. 20250819140119-create-event-registration.js            (CREATE REGISTRATIONS)
4. 20250819140121-add-attended-at-field.js                (ALTER)
5. 20250819142143-create-password-reset.js                (CREATE)
... (other 2025-08-19 migrations)
---
NEW FILES (RENAMED FROM 2024 → 2025):
20. 20250820-add-status-to-eventregistrations.js          ✅ (AFTER TABLE EXISTS)
21. 20250821-add-payment-id-to-registrations.js           ✅
22. 20250822-add-xendit-fields-to-payments.js             ✅
23. 20250823-create-invoices.js                           ✅
24. 20250824-create-payments.js                           ✅
25. 20250825-add-username-to-users.js                     ✅
26. 20250826-update-event-kategori-enum.js                ✅
```

---

## 🧪 Verification

After renaming and migrating, verify:

```bash
# Terminal
cd backend
npx sequelize-cli db:migrate

# Expected output:
# == 20250819134500-create-user: migrated (0.XXXs)
# == 20250819134515-create-event: migrated (0.XXXs)
# == 20250819140119-create-event-registration: migrated (0.XXXs)
# ... (all migrations)
# == 20250826-update-event-kategori-enum: migrated (0.XXXs)
```

```sql
-- MySQL
USE hi;

-- Check all tables created
SHOW TABLES;

-- Check migration history
SELECT * FROM SequelizeMeta ORDER BY name;

-- Verify table structures
DESCRIBE Users;
DESCRIBE Events;
DESCRIBE EventRegistrations;
```

---

## ⚠️ Important Notes

1. **Always rename BEFORE running migrations**
2. **Drop SequelizeMeta table** before re-running migrations
3. **Backup database** before making changes (if has data)
4. **Check file permissions** if rename fails

---

## 🐛 Troubleshooting

### Error: "Access Denied" when renaming
- Close any programs that might be using the files
- Run PowerShell as Administrator
- Check file permissions

### Error: "File not found"
- File might already be renamed
- Check if file exists in migrations folder
- Verify file path is correct

### Error: Still getting "Table doesn't exist"
- Make sure ALL files are renamed
- Drop SequelizeMeta table again
- Run migrations in clean state

---

## ✅ Success Checklist

- [ ] All 7 migration files renamed
- [ ] SequelizeMeta table dropped
- [ ] All migrations completed successfully
- [ ] All tables exist in database
- [ ] No errors in migration output
- [ ] Application can connect to database

---

**Last Updated:** November 26, 2025  
**Issue:** Multiple migration timestamp conflicts  
**Status:** ✅ RESOLVED with renaming
