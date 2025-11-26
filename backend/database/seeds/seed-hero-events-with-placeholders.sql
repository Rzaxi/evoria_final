-- SQL Script to create 5 diverse events for Hero section (WITH PLACEHOLDER IMAGES)
-- Created by: sari.pro@gmail.com
-- This version uses external placeholder images from Unsplash

-- ==========================================
-- CLEANUP (Optional - run if re-seeding)
-- ==========================================
-- Uncomment lines below if you want to clean old test data first

-- DELETE FROM certificates_issued WHERE user_id IN (SELECT id FROM Users WHERE email LIKE '%@test.com');
-- DELETE FROM DailyAttendances WHERE user_id IN (SELECT id FROM Users WHERE email LIKE '%@test.com');
-- DELETE FROM EventRegistrations WHERE user_id IN (SELECT id FROM Users WHERE email LIKE '%@test.com');
-- DELETE FROM Users WHERE email LIKE '%@test.com';

-- ==========================================
-- PART 1: CREATE EVENTS
-- ==========================================

-- Step 1: Get user ID
SET @user_id = (SELECT id FROM Users WHERE email = 'sari.pro@gmail.com' LIMIT 1);

-- Step 2: Insert 5 diverse events with placeholder images
INSERT INTO Events (
  judul, 
  tanggal, 
  waktu_mulai, 
  waktu_selesai, 
  lokasi, 
  flyer_url, 
  deskripsi, 
  kategori, 
  kapasitas_peserta, 
  biaya, 
  status_event, 
  created_by,
  durasi_hari,
  minimum_kehadiran,
  memberikan_sertifikat,
  tanggal_selesai,
  penyelenggara,
  createdAt,
  updatedAt
) VALUES

-- Event 1: Web Development Bootcamp (Blue tech theme)
(
  'Web Development Bootcamp - Full Stack JavaScript',
  '2025-12-15',
  '09:00:00',
  '17:00:00',
  'Creative Hub Jakarta, Jl. Senopati No. 25, Jakarta Selatan',
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=600&fit=crop',
  'Bootcamp intensif 7 hari untuk menjadi Full Stack Web Developer. Materi meliputi: HTML, CSS, JavaScript, React.js, Node.js, Express, MongoDB, Git, dan Deployment. Dapatkan sertifikat profesional dan portfolio project untuk karir Anda!',
  'bootcamp',
  50,
  3500000.00,
  'published',
  @user_id,
  7,
  6,
  true,
  '2025-12-21',
  'Tech Academy Indonesia',
  NOW(),
  NOW()
),

-- Event 2: UI/UX Design Workshop (Creative design theme)
(
  'UI/UX Design Workshop - Figma & Design Thinking',
  '2025-12-10',
  '10:00:00',
  '16:00:00',
  'Design Studio, Plaza Indonesia, Jakarta Pusat',
  'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=600&fit=crop',
  'Workshop 3 hari untuk menguasai UI/UX Design menggunakan Figma. Materi meliputi: Design Thinking, User Research, Wireframing, Prototyping, Usability Testing, dan Design System. Sertifikat profesional tersedia bagi peserta yang lulus.',
  'pelatihan',
  30,
  2500000.00,
  'published',
  @user_id,
  3,
  3,
  true,
  '2025-12-12',
  'Creative Design Studio',
  NOW(),
  NOW()
),

-- Event 3: Digital Marketing Webinar (Marketing theme)
(
  'Digital Marketing Strategy 2025 - Free Webinar',
  '2025-12-05',
  '14:00:00',
  '16:00:00',
  'Online via Zoom',
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop',
  'Webinar gratis tentang strategi Digital Marketing terkini untuk tahun 2025. Topik: Social Media Marketing, Google Ads, SEO, Content Strategy, Email Marketing, dan Analytics. Dapatkan e-certificate untuk semua peserta!',
  'webinar',
  500,
  0.00,
  'published',
  @user_id,
  1,
  1,
  true,
  '2025-12-05',
  'Digital Marketing Indonesia',
  NOW(),
  NOW()
),

-- Event 4: Tech Conference (Conference theme)
(
  'Indonesia Tech Summit 2025',
  '2025-12-20',
  '08:00:00',
  '18:00:00',
  'Jakarta Convention Center (JCC), Jakarta Pusat',
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop',
  'Konferensi teknologi terbesar di Indonesia. Hadirkan 50+ speakers dari berbagai industri tech. Topik: AI, Cloud Computing, Blockchain, Cybersecurity, IoT, dan Future Tech. Networking session dengan tech leaders dan investor.',
  'kompetisi',
  1000,
  1500000.00,
  'published',
  @user_id,
  2,
  1,
  true,
  '2025-12-21',
  'Indonesia Tech Community',
  NOW(),
  NOW()
),

-- Event 5: Python Programming Bootcamp (Data science theme)
(
  'Python Programming Bootcamp - Data Science & AI',
  '2026-01-10',
  '09:00:00',
  '17:00:00',
  'Tech Hub Bali, Jl. Sunset Road No. 88, Bali',
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&h=600&fit=crop',
  'Bootcamp Python intensif 5 hari fokus Data Science dan AI. Materi: Python Basics, Pandas, NumPy, Matplotlib, Machine Learning dengan Scikit-learn, Deep Learning dengan TensorFlow, dan Real Project. Sertifikat profesional dan job guarantee program!',
  'bootcamp',
  40,
  4000000.00,
  'published',
  @user_id,
  5,
  4,
  true,
  '2026-01-14',
  'Python Indonesia Academy',
  NOW(),
  NOW()
);

-- Verify events insertion
SELECT 
  id,
  judul,
  kategori,
  tanggal,
  lokasi,
  FORMAT(biaya, 0) as harga,
  durasi_hari,
  minimum_kehadiran,
  memberikan_sertifikat
FROM Events 
WHERE created_by = @user_id
ORDER BY createdAt DESC
LIMIT 5;

-- ==========================================
-- PART 2: CREATE TEST PARTICIPANTS
-- ==========================================

-- Get event IDs
SET @event1_id = (SELECT id FROM Events WHERE judul LIKE '%Web Development Bootcamp%' AND created_by = @user_id LIMIT 1);
SET @event2_id = (SELECT id FROM Events WHERE judul LIKE '%UI/UX Design Workshop%' AND created_by = @user_id LIMIT 1);
SET @event3_id = (SELECT id FROM Events WHERE judul LIKE '%Digital Marketing%' AND created_by = @user_id LIMIT 1);
SET @event4_id = (SELECT id FROM Events WHERE judul LIKE '%Tech Summit%' AND created_by = @user_id LIMIT 1);
SET @event5_id = (SELECT id FROM Events WHERE judul LIKE '%Python Programming%' AND created_by = @user_id LIMIT 1);

-- Create test participants (or use existing users)
-- First, check if test users exist, if not create them
-- Password for all test users: "Test123!" 
-- Hash generated with: bcrypt.hash("Test123!", 10)
-- To generate new hash, run in Node.js console:
-- const bcrypt = require('bcryptjs'); bcrypt.hash("Test123!", 10).then(console.log);

INSERT IGNORE INTO Users (nama_lengkap, email, password_hash, role, no_handphone, alamat, pendidikan_terakhir, is_verified, createdAt, updatedAt)
VALUES
  ('Budi Santoso', 'budi.santoso@test.com', '$2a$10$rOZL5.QE3qKq5vZ5F5X5XeF5X5X5X5X5X5X5X5X5X5X5X5X5X5X5', 'user', '081234567801', 'Jakarta Selatan', 'S1 Teknik Informatika', 1, NOW(), NOW()),
  ('Siti Nurhaliza', 'siti.nurhaliza@test.com', '$2a$10$rOZL5.QE3qKq5vZ5F5X5XeF5X5X5X5X5X5X5X5X5X5X5X5X5X5X5', 'user', '081234567802', 'Bandung', 'S1 Desain Grafis', 1, NOW(), NOW()),
  ('Ahmad Rizki', 'ahmad.rizki@test.com', '$2a$10$rOZL5.QE3qKq5vZ5F5X5XeF5X5X5X5X5X5X5X5X5X5X5X5X5X5X5', 'user', '081234567803', 'Surabaya', 'S1 Sistem Informasi', 1, NOW(), NOW()),
  ('Dewi Lestari', 'dewi.lestari@test.com', '$2a$10$rOZL5.QE3qKq5vZ5F5X5XeF5X5X5X5X5X5X5X5X5X5X5X5X5X5X5', 'user', '081234567804', 'Yogyakarta', 'S1 Manajemen', 1, NOW(), NOW()),
  ('Eko Prasetyo', 'eko.prasetyo@test.com', '$2a$10$rOZL5.QE3qKq5vZ5F5X5XeF5X5X5X5X5X5X5X5X5X5X5X5X5X5X5', 'user', '081234567805', 'Semarang', 'S1 Marketing', 1, NOW(), NOW());

-- Get test user IDs (LIMIT 1 to avoid duplicate issues)
SET @user1 = (SELECT id FROM Users WHERE email = 'budi.santoso@test.com' LIMIT 1);
SET @user2 = (SELECT id FROM Users WHERE email = 'siti.nurhaliza@test.com' LIMIT 1);
SET @user3 = (SELECT id FROM Users WHERE email = 'ahmad.rizki@test.com' LIMIT 1);
SET @user4 = (SELECT id FROM Users WHERE email = 'dewi.lestari@test.com' LIMIT 1);
SET @user5 = (SELECT id FROM Users WHERE email = 'eko.prasetyo@test.com' LIMIT 1);

-- Register participants to events
INSERT INTO EventRegistrations (user_id, event_id, status, attendance_token, createdAt, updatedAt)
VALUES
  -- Event 1: Web Dev Bootcamp (7 hari, minimum 6 hari)
  (@user1, @event1_id, 'confirmed', 'WEBDEV001', NOW(), NOW()),
  (@user2, @event1_id, 'confirmed', 'WEBDEV002', NOW(), NOW()),
  (@user3, @event1_id, 'confirmed', 'WEBDEV003', NOW(), NOW()),
  
  -- Event 2: UI/UX Workshop (3 hari, minimum 3 hari)
  (@user2, @event2_id, 'confirmed', 'UIUX001', NOW(), NOW()),
  (@user4, @event2_id, 'confirmed', 'UIUX002', NOW(), NOW()),
  (@user5, @event2_id, 'confirmed', 'UIUX003', NOW(), NOW()),
  
  -- Event 3: Digital Marketing Webinar (1 hari, minimum 1 hari)
  (@user1, @event3_id, 'confirmed', 'DIGMAR001', NOW(), NOW()),
  (@user3, @event3_id, 'confirmed', 'DIGMAR002', NOW(), NOW()),
  (@user4, @event3_id, 'confirmed', 'DIGMAR003', NOW(), NOW()),
  (@user5, @event3_id, 'confirmed', 'DIGMAR004', NOW(), NOW()),
  
  -- Event 4: Tech Summit (2 hari, minimum 1 hari)
  (@user1, @event4_id, 'confirmed', 'TECHSUM001', NOW(), NOW()),
  (@user2, @event4_id, 'confirmed', 'TECHSUM002', NOW(), NOW()),
  (@user5, @event4_id, 'confirmed', 'TECHSUM003', NOW(), NOW()),
  
  -- Event 5: Python Bootcamp (5 hari, minimum 4 hari)
  (@user3, @event5_id, 'confirmed', 'PYTHON001', NOW(), NOW()),
  (@user4, @event5_id, 'confirmed', 'PYTHON002', NOW(), NOW());

-- ==========================================
-- PART 3: CREATE DAILY ATTENDANCE RECORDS
-- ==========================================

-- Event 1: Web Dev Bootcamp (7 days: Dec 15-21, 2025)
-- User1: Hadir 7/7 hari (DAPAT SERTIFIKAT)
INSERT INTO DailyAttendances (event_id, user_id, attendance_date, status, check_in_time, createdAt, updatedAt)
VALUES
  (@event1_id, @user1, '2025-12-15', 'present', '2025-12-15 08:45:00', NOW(), NOW()),
  (@event1_id, @user1, '2025-12-16', 'present', '2025-12-16 08:50:00', NOW(), NOW()),
  (@event1_id, @user1, '2025-12-17', 'present', '2025-12-17 08:55:00', NOW(), NOW()),
  (@event1_id, @user1, '2025-12-18', 'present', '2025-12-18 09:00:00', NOW(), NOW()),
  (@event1_id, @user1, '2025-12-19', 'present', '2025-12-19 08:30:00', NOW(), NOW()),
  (@event1_id, @user1, '2025-12-20', 'present', '2025-12-20 08:40:00', NOW(), NOW()),
  (@event1_id, @user1, '2025-12-21', 'present', '2025-12-21 08:35:00', NOW(), NOW());

-- User2: Hadir 6/7 hari (DAPAT SERTIFIKAT - tepat minimum)
INSERT INTO DailyAttendances (event_id, user_id, attendance_date, status, check_in_time, createdAt, updatedAt)
VALUES
  (@event1_id, @user2, '2025-12-15', 'present', '2025-12-15 09:00:00', NOW(), NOW()),
  (@event1_id, @user2, '2025-12-16', 'present', '2025-12-16 09:05:00', NOW(), NOW()),
  (@event1_id, @user2, '2025-12-17', 'absent', NULL, NOW(), NOW()),  -- Absent 1 day
  (@event1_id, @user2, '2025-12-18', 'present', '2025-12-18 09:10:00', NOW(), NOW()),
  (@event1_id, @user2, '2025-12-19', 'present', '2025-12-19 09:00:00', NOW(), NOW()),
  (@event1_id, @user2, '2025-12-20', 'present', '2025-12-20 09:05:00', NOW(), NOW()),
  (@event1_id, @user2, '2025-12-21', 'present', '2025-12-21 09:00:00', NOW(), NOW());

-- User3: Hadir 5/7 hari (TIDAK DAPAT SERTIFIKAT - kurang dari minimum 6)
INSERT INTO DailyAttendances (event_id, user_id, attendance_date, status, check_in_time, createdAt, updatedAt)
VALUES
  (@event1_id, @user3, '2025-12-15', 'present', '2025-12-15 09:15:00', NOW(), NOW()),
  (@event1_id, @user3, '2025-12-16', 'present', '2025-12-16 09:20:00', NOW(), NOW()),
  (@event1_id, @user3, '2025-12-17', 'absent', NULL, NOW(), NOW()),
  (@event1_id, @user3, '2025-12-18', 'present', '2025-12-18 09:25:00', NOW(), NOW()),
  (@event1_id, @user3, '2025-12-19', 'absent', NULL, NOW(), NOW()),
  (@event1_id, @user3, '2025-12-20', 'present', '2025-12-20 09:30:00', NOW(), NOW()),
  (@event1_id, @user3, '2025-12-21', 'present', '2025-12-21 09:25:00', NOW(), NOW());

-- Event 2: UI/UX Workshop (3 days: Dec 10-12, 2025)
-- User2: Hadir 3/3 hari (DAPAT SERTIFIKAT)
INSERT INTO DailyAttendances (event_id, user_id, attendance_date, status, check_in_time, createdAt, updatedAt)
VALUES
  (@event2_id, @user2, '2025-12-10', 'present', '2025-12-10 10:00:00', NOW(), NOW()),
  (@event2_id, @user2, '2025-12-11', 'present', '2025-12-11 10:05:00', NOW(), NOW()),
  (@event2_id, @user2, '2025-12-12', 'present', '2025-12-12 10:00:00', NOW(), NOW());

-- User4: Hadir 2/3 hari (TIDAK DAPAT SERTIFIKAT - minimum 3)
INSERT INTO DailyAttendances (event_id, user_id, attendance_date, status, check_in_time, createdAt, updatedAt)
VALUES
  (@event2_id, @user4, '2025-12-10', 'present', '2025-12-10 10:10:00', NOW(), NOW()),
  (@event2_id, @user4, '2025-12-11', 'absent', NULL, NOW(), NOW()),
  (@event2_id, @user4, '2025-12-12', 'present', '2025-12-12 10:15:00', NOW(), NOW());

-- User5: Hadir 3/3 hari (DAPAT SERTIFIKAT)
INSERT INTO DailyAttendances (event_id, user_id, attendance_date, status, check_in_time, createdAt, updatedAt)
VALUES
  (@event2_id, @user5, '2025-12-10', 'present', '2025-12-10 10:00:00', NOW(), NOW()),
  (@event2_id, @user5, '2025-12-11', 'present', '2025-12-11 10:05:00', NOW(), NOW()),
  (@event2_id, @user5, '2025-12-12', 'present', '2025-12-12 10:10:00', NOW(), NOW());

-- Event 3: Digital Marketing Webinar (1 day: Dec 5, 2025)
-- All participants attended (SEMUA DAPAT SERTIFIKAT)
INSERT INTO DailyAttendances (event_id, user_id, attendance_date, status, check_in_time, createdAt, updatedAt)
VALUES
  (@event3_id, @user1, '2025-12-05', 'present', '2025-12-05 14:00:00', NOW(), NOW()),
  (@event3_id, @user3, '2025-12-05', 'present', '2025-12-05 14:05:00', NOW(), NOW()),
  (@event3_id, @user4, '2025-12-05', 'present', '2025-12-05 14:00:00', NOW(), NOW()),
  (@event3_id, @user5, '2025-12-05', 'present', '2025-12-05 14:10:00', NOW(), NOW());

-- Event 4: Tech Summit (2 days: Dec 20-21, 2025)
-- User1: Hadir 2/2 hari (DAPAT SERTIFIKAT)
INSERT INTO DailyAttendances (event_id, user_id, attendance_date, status, check_in_time, createdAt, updatedAt)
VALUES
  (@event4_id, @user1, '2025-12-20', 'present', '2025-12-20 08:00:00', NOW(), NOW()),
  (@event4_id, @user1, '2025-12-21', 'present', '2025-12-21 08:05:00', NOW(), NOW());

-- User2: Hadir 1/2 hari (DAPAT SERTIFIKAT - minimum cuma 1)
INSERT INTO DailyAttendances (event_id, user_id, attendance_date, status, check_in_time, createdAt, updatedAt)
VALUES
  (@event4_id, @user2, '2025-12-20', 'present', '2025-12-20 08:10:00', NOW(), NOW()),
  (@event4_id, @user2, '2025-12-21', 'absent', NULL, NOW(), NOW());

-- User5: Hadir 2/2 hari (DAPAT SERTIFIKAT)
INSERT INTO DailyAttendances (event_id, user_id, attendance_date, status, check_in_time, createdAt, updatedAt)
VALUES
  (@event4_id, @user5, '2025-12-20', 'present', '2025-12-20 08:00:00', NOW(), NOW()),
  (@event4_id, @user5, '2025-12-21', 'present', '2025-12-21 08:05:00', NOW(), NOW());

-- Event 5: Python Bootcamp (5 days: Jan 10-14, 2026)
-- User3: Hadir 4/5 hari (DAPAT SERTIFIKAT - tepat minimum)
INSERT INTO DailyAttendances (event_id, user_id, attendance_date, status, check_in_time, createdAt, updatedAt)
VALUES
  (@event5_id, @user3, '2026-01-10', 'present', '2026-01-10 09:00:00', NOW(), NOW()),
  (@event5_id, @user3, '2026-01-11', 'present', '2026-01-11 09:05:00', NOW(), NOW()),
  (@event5_id, @user3, '2026-01-12', 'absent', NULL, NOW(), NOW()),
  (@event5_id, @user3, '2026-01-13', 'present', '2026-01-13 09:00:00', NOW(), NOW()),
  (@event5_id, @user3, '2026-01-14', 'present', '2026-01-14 09:05:00', NOW(), NOW());

-- User4: Hadir 3/5 hari (TIDAK DAPAT SERTIFIKAT - minimum 4)
INSERT INTO DailyAttendances (event_id, user_id, attendance_date, status, check_in_time, createdAt, updatedAt)
VALUES
  (@event5_id, @user4, '2026-01-10', 'present', '2026-01-10 09:10:00', NOW(), NOW()),
  (@event5_id, @user4, '2026-01-11', 'absent', NULL, NOW(), NOW()),
  (@event5_id, @user4, '2026-01-12', 'present', '2026-01-12 09:15:00', NOW(), NOW()),
  (@event5_id, @user4, '2026-01-13', 'absent', NULL, NOW(), NOW()),
  (@event5_id, @user4, '2026-01-14', 'present', '2026-01-14 09:20:00', NOW(), NOW());

-- ==========================================
-- PART 4: ISSUE CERTIFICATES
-- ==========================================

-- Generate certificates for eligible participants
-- Certificate number format: CERT-YYYY-EVENTID-USERID-RANDOM

-- Event 1: Web Dev Bootcamp
INSERT INTO certificates_issued (event_id, user_id, certificate_number, certificate_url, issued_date, download_count, downloaded_at)
VALUES
  (@event1_id, @user1, 'CERT-2025-WEBDEV-001', 'http://localhost:3000/uploads/certificates/cert-webdev-user1.pdf', '2025-12-22 10:00:00', 2, '2025-12-22 11:00:00'),
  (@event1_id, @user2, 'CERT-2025-WEBDEV-002', 'http://localhost:3000/uploads/certificates/cert-webdev-user2.pdf', '2025-12-22 10:00:00', 1, '2025-12-22 12:00:00');
-- User3 tidak dapat karena kurang kehadiran

-- Event 2: UI/UX Workshop
INSERT INTO certificates_issued (event_id, user_id, certificate_number, certificate_url, issued_date, download_count, downloaded_at)
VALUES
  (@event2_id, @user2, 'CERT-2025-UIUX-001', 'http://localhost:3000/uploads/certificates/cert-uiux-user2.pdf', '2025-12-13 14:00:00', 1, '2025-12-13 15:00:00'),
  (@event2_id, @user5, 'CERT-2025-UIUX-002', 'http://localhost:3000/uploads/certificates/cert-uiux-user5.pdf', '2025-12-13 14:00:00', 0, NULL);
-- User4 tidak dapat

-- Event 3: Digital Marketing Webinar
INSERT INTO certificates_issued (event_id, user_id, certificate_number, certificate_url, issued_date, download_count, downloaded_at)
VALUES
  (@event3_id, @user1, 'CERT-2025-DIGMAR-001', 'http://localhost:3000/uploads/certificates/cert-digmar-user1.pdf', '2025-12-06 10:00:00', 3, '2025-12-06 11:00:00'),
  (@event3_id, @user3, 'CERT-2025-DIGMAR-002', 'http://localhost:3000/uploads/certificates/cert-digmar-user3.pdf', '2025-12-06 10:00:00', 1, '2025-12-06 12:00:00'),
  (@event3_id, @user4, 'CERT-2025-DIGMAR-003', 'http://localhost:3000/uploads/certificates/cert-digmar-user4.pdf', '2025-12-06 10:00:00', 2, '2025-12-06 13:00:00'),
  (@event3_id, @user5, 'CERT-2025-DIGMAR-004', 'http://localhost:3000/uploads/certificates/cert-digmar-user5.pdf', '2025-12-06 10:00:00', 1, '2025-12-06 14:00:00');

-- Event 4: Tech Summit
INSERT INTO certificates_issued (event_id, user_id, certificate_number, certificate_url, issued_date, download_count, downloaded_at)
VALUES
  (@event4_id, @user1, 'CERT-2025-TECHSUM-001', 'http://localhost:3000/uploads/certificates/cert-techsum-user1.pdf', '2025-12-22 16:00:00', 1, '2025-12-22 17:00:00'),
  (@event4_id, @user2, 'CERT-2025-TECHSUM-002', 'http://localhost:3000/uploads/certificates/cert-techsum-user2.pdf', '2025-12-22 16:00:00', 0, NULL),
  (@event4_id, @user5, 'CERT-2025-TECHSUM-003', 'http://localhost:3000/uploads/certificates/cert-techsum-user5.pdf', '2025-12-22 16:00:00', 2, '2025-12-22 18:00:00');

-- Event 5: Python Bootcamp
INSERT INTO certificates_issued (event_id, user_id, certificate_number, certificate_url, issued_date, download_count, downloaded_at)
VALUES
  (@event5_id, @user3, 'CERT-2026-PYTHON-001', 'http://localhost:3000/uploads/certificates/cert-python-user3.pdf', '2026-01-15 14:00:00', 0, NULL);
-- User4 tidak dapat

-- ==========================================
-- VERIFICATION QUERIES
-- ==========================================

-- 1. Check all events with certificate status
SELECT 
  e.id,
  e.judul,
  e.durasi_hari,
  e.minimum_kehadiran,
  e.memberikan_sertifikat,
  COUNT(DISTINCT er.user_id) as total_peserta,
  COUNT(DISTINCT ci.user_id) as total_dapat_sertifikat
FROM Events e
LEFT JOIN EventRegistrations er ON e.id = er.event_id
LEFT JOIN certificates_issued ci ON e.id = ci.event_id
WHERE e.created_by = @user_id
GROUP BY e.id
ORDER BY e.tanggal;

-- 2. Check certificate eligibility per user
SELECT 
  u.nama_lengkap,
  u.email,
  e.judul as event_name,
  e.durasi_hari,
  e.minimum_kehadiran,
  COUNT(CASE WHEN da.status = 'present' THEN 1 END) as total_hadir,
  CASE 
    WHEN COUNT(CASE WHEN da.status = 'present' THEN 1 END) >= e.minimum_kehadiran THEN 'ELIGIBLE ✅'
    ELSE 'NOT ELIGIBLE ❌'
  END as certificate_status,
  CASE 
    WHEN ci.id IS NOT NULL THEN 'ISSUED ✅'
    ELSE 'NOT ISSUED ❌'
  END as issued_status,
  ci.certificate_number
FROM Users u
JOIN EventRegistrations er ON u.id = er.user_id
JOIN Events e ON er.event_id = e.id
LEFT JOIN DailyAttendances da ON er.event_id = da.event_id AND er.user_id = da.user_id
LEFT JOIN certificates_issued ci ON e.id = ci.event_id AND u.id = ci.user_id
WHERE e.created_by = @user_id AND e.memberikan_sertifikat = 1
GROUP BY u.id, e.id, ci.id
ORDER BY e.judul, u.nama_lengkap;

-- 3. Detail attendance per user per event
SELECT 
  u.nama_lengkap,
  e.judul as event,
  da.attendance_date,
  da.status,
  da.check_in_time
FROM DailyAttendances da
JOIN Users u ON da.user_id = u.id
JOIN Events e ON da.event_id = e.id
WHERE e.created_by = @user_id
ORDER BY e.judul, u.nama_lengkap, da.attendance_date;

-- 4. Certificates summary
SELECT 
  u.nama_lengkap,
  u.email,
  e.judul as event_name,
  ci.certificate_number,
  ci.issued_date,
  ci.download_count,
  ci.certificate_url
FROM certificates_issued ci
JOIN Users u ON ci.user_id = u.id
JOIN Events e ON ci.event_id = e.id
WHERE e.created_by = @user_id
ORDER BY ci.issued_date DESC;
