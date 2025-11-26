-- ==========================================
-- CLEANUP TEST DATA
-- ==========================================
-- Run this script to remove all test data before re-seeding
-- WARNING: This will delete all test users and their related data!

-- Step 1: Check what will be deleted
SELECT 'Users to delete:' as info, COUNT(*) as count FROM Users WHERE email LIKE '%@test.com';
SELECT 'Registrations to delete:' as info, COUNT(*) as count FROM EventRegistrations WHERE user_id IN (SELECT id FROM Users WHERE email LIKE '%@test.com');
SELECT 'Attendance records to delete:' as info, COUNT(*) as count FROM DailyAttendances WHERE user_id IN (SELECT id FROM Users WHERE email LIKE '%@test.com');
SELECT 'Certificates to delete:' as info, COUNT(*) as count FROM certificates_issued WHERE user_id IN (SELECT id FROM Users WHERE email LIKE '%@test.com');

-- Step 2: Delete in correct order (respect foreign keys)
-- Delete certificates first
DELETE FROM certificates_issued 
WHERE user_id IN (SELECT id FROM Users WHERE email LIKE '%@test.com');

-- Delete attendance records
DELETE FROM DailyAttendances 
WHERE user_id IN (SELECT id FROM Users WHERE email LIKE '%@test.com');

-- Delete event registrations
DELETE FROM EventRegistrations 
WHERE user_id IN (SELECT id FROM Users WHERE email LIKE '%@test.com');

-- Delete test users
DELETE FROM Users 
WHERE email LIKE '%@test.com';

-- Step 3: Verify deletion
SELECT 'Remaining test users:' as info, COUNT(*) as count FROM Users WHERE email LIKE '%@test.com';
SELECT 'Remaining test registrations:' as info, COUNT(*) as count FROM EventRegistrations WHERE user_id IN (SELECT id FROM Users WHERE email LIKE '%@test.com');

-- Optional: Also clean duplicate test users by keeping only one
-- DELETE u1 FROM Users u1
-- INNER JOIN Users u2 
-- WHERE u1.id > u2.id 
-- AND u1.email = u2.email
-- AND u1.email LIKE '%@test.com';

SELECT '✅ Cleanup completed!' as status;
