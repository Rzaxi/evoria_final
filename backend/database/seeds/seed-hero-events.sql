-- SQL Script to create 5 diverse events for Hero section
-- Created by: sari.pro@gmail.com
-- Note: Replace @user_id with actual user ID from sari.pro@gmail.com

-- Step 1: Get user ID (run this first to check)
SELECT id, nama, email FROM Users WHERE email = 'sari.pro@gmail.com';

-- Step 2: Set user ID variable (replace X with actual ID from step 1)
SET @user_id = (SELECT id FROM Users WHERE email = 'sari.pro@gmail.com' LIMIT 1);

-- Step 3: Delete old bootcamp events if any (optional)
-- DELETE FROM Events WHERE judul LIKE '%Bootcamp Digital Marketing%';

-- Step 4: Insert 5 diverse events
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

-- Event 1: Web Development Bootcamp
(
  'Web Development Bootcamp - Full Stack JavaScript',
  '2025-12-15',
  '09:00:00',
  '17:00:00',
  'Creative Hub Jakarta, Jl. Senopati No. 25, Jakarta Selatan',
  'http://localhost:3000/uploads/flyers/bootcamp-web-development.jpg',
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

-- Event 2: UI/UX Design Workshop
(
  'UI/UX Design Workshop - Figma & Design Thinking',
  '2025-12-10',
  '10:00:00',
  '16:00:00',
  'Design Studio, Plaza Indonesia, Jakarta Pusat',
  'http://localhost:3000/uploads/flyers/workshop-uiux-design.jpg',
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

-- Event 3: Digital Marketing Webinar
(
  'Digital Marketing Strategy 2025 - Free Webinar',
  '2025-12-05',
  '14:00:00',
  '16:00:00',
  'Online via Zoom',
  'http://localhost:3000/uploads/flyers/webinar-digital-marketing.jpg',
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

-- Event 4: Tech Conference
(
  'Indonesia Tech Summit 2025',
  '2025-12-20',
  '08:00:00',
  '18:00:00',
  'Jakarta Convention Center (JCC), Jakarta Pusat',
  'http://localhost:3000/uploads/flyers/conference-tech-summit.jpg',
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

-- Event 5: Python Programming Bootcamp
(
  'Python Programming Bootcamp - Data Science & AI',
  '2026-01-10',
  '09:00:00',
  '17:00:00',
  'Tech Hub Bali, Jl. Sunset Road No. 88, Bali',
  'http://localhost:3000/uploads/flyers/bootcamp-python-datascience.jpg',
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

-- Step 5: Verify insertion
SELECT 
  id,
  judul,
  kategori,
  tanggal,
  lokasi,
  biaya,
  flyer_url,
  created_by
FROM Events 
WHERE created_by = @user_id
ORDER BY createdAt DESC
LIMIT 5;

-- Note: You need to manually upload flyer images to the uploads/flyers/ directory
-- Or you can use placeholder images for now by modifying flyer_url to use external URLs
