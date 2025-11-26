# 🔧 Fix Migration Order Issue

## ❌ Problem

Migration error: `Table 'hi.eventregistrations' doesn't exist`

**Root Cause:**  
Migration file `20240903-add-status-to-eventregistrations.js` tries to **ALTER TABLE** (add column) **BEFORE** the table is created by `20250819140119-create-event-registration.js`.

Sequelize runs migrations by **filename timestamp order**:
- `20240903-...` (2024-09-03) runs first ❌
- `20250819-...` (2025-08-19) runs later ✅

But CREATE TABLE should run FIRST!

---

## ✅ Solution

### **Option 1: Fresh Database (RECOMMENDED for new DB)**

#### Step 1: Reset Database
Run the SQL script:
```bash
# Open MySQL command line or phpMyAdmin
# Run: backend/database/scripts/reset-and-migrate.sql
```

Or manually in MySQL:
```sql
USE hi;
DROP TABLE IF EXISTS SequelizeMeta;
SHOW TABLES;
```

#### Step 2: Run Migration
```bash
cd backend
npx sequelize-cli db:migrate
```

If you still get the same error, proceed to **Option 2**.

---

### **Option 2: Fix Migration File Order**

The problematic migration needs to be renamed to run AFTER table creation.

#### Rename Migration File:

**From:**
```
20240903-add-status-to-eventregistrations.js
```

**To:**
```
20250820000000-add-status-to-eventregistrations.js
```

This ensures it runs AFTER `20250819140119-create-event-registration.js`.

#### Commands:
```bash
cd backend/migrations

# Windows PowerShell
Rename-Item "20240903-add-status-to-eventregistrations.js" "20250820000000-add-status-to-eventregistrations.js"

# Or manually rename in File Explorer
```

#### Then Reset & Migrate:
```bash
cd ..
npx sequelize-cli db:migrate:undo:all
npx sequelize-cli db:migrate
```

---

## 📋 Correct Migration Order

After fixing, migrations should run in this order:

```
1. 20250819134500-create-user.js
2. 20250819134515-create-event.js
3. 20250819140119-create-event-registration.js
4. 20250819140121-add-attended-at-field.js
5. 20250819142143-create-password-reset.js
... (other migrations)
26. 20250820000000-add-status-to-eventregistrations.js  ✅ (AFTER table created)
```

---

## 🧪 Verify Migration

After running migrations, check:

```sql
USE hi;

-- 1. Check migration history
SELECT * FROM SequelizeMeta ORDER BY name;

-- 2. Check if tables exist
SHOW TABLES;

-- 3. Check EventRegistrations structure
DESCRIBE EventRegistrations;
```

Expected result: `status` column should exist in `EventRegistrations` table.

---

## 🐛 Troubleshooting

### Error: "Duplicate column name 'attended_at'"
**Cause:** Migration already ran partially.  
**Fix:** 
```sql
USE hi;
DROP TABLE IF EXISTS SequelizeMeta;
DROP TABLE IF EXISTS EventRegistrations;
```
Then run migration again.

### Error: "Table already exists"
**Cause:** Some tables already created.  
**Fix:** Either:
1. Drop all tables (see reset-and-migrate.sql)
2. Or manually skip migrations: Update SequelizeMeta table

### Error: "Cannot read config.json"
**Cause:** JSON syntax error in config file.  
**Fix:** Validate JSON syntax, check for:
- Missing commas
- Extra commas
- Unclosed brackets

---

## 📝 Prevention

To prevent this in the future:

### 1. Use Correct Timestamps
When creating migrations:
```bash
# Sequelize CLI will use current timestamp
npx sequelize-cli migration:generate --name add-status-to-eventregistrations
```

### 2. Check Order Before Running
```bash
# List migrations in order
ls -1 migrations/ | sort
```

### 3. Test on Fresh Database
Always test migrations on a fresh database before deploying.

---

## ✅ Success Checklist

- [ ] Database tables created successfully
- [ ] All migrations completed without errors
- [ ] `SequelizeMeta` table shows all migrations
- [ ] `EventRegistrations` table has `status` column
- [ ] Application can connect to database
- [ ] Can create/read data from tables

---

## 📞 Additional Help

If issues persist:
1. Check MySQL error logs
2. Verify database credentials in `config/config.json`
3. Ensure MySQL server is running
4. Check database permissions

---

**Last Updated:** November 26, 2025  
**Issue:** Migration order problem  
**Status:** ✅ RESOLVED
