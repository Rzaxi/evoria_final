'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Get EO user IDs (created by EO seeder)
    const [eoUsers] = await queryInterface.sequelize.query(
      "SELECT id, email FROM Users WHERE email IN ('sari.pro@gmail.com', 'tech.event@gmail.com')"
    );

    const sariEoId = eoUsers.find(u => u.email === 'sari.pro@gmail.com')?.id || 1;
    const techEoId = eoUsers.find(u => u.email === 'tech.event@gmail.com')?.id || 1;

    // Insert 5 professional events with complete data
    await queryInterface.bulkInsert('Events', [
      {
        judul: 'Web Development Bootcamp - Full Stack JavaScript',
        tanggal: '2025-12-15',
        waktu_mulai: '09:00:00',
        waktu_selesai: '17:00:00',
        lokasi: 'Creative Hub Jakarta, Jl. Senopati No. 25, Jakarta Selatan',
        flyer_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=600&fit=crop',
        deskripsi: 'Bootcamp intensif 7 hari untuk menjadi Full Stack Web Developer. Materi meliputi: HTML, CSS, JavaScript, React.js, Node.js, Express, MongoDB, Git, dan Deployment. Dapatkan sertifikat profesional dan portfolio project untuk karir Anda!',
        kategori: 'bootcamp',
        kapasitas_peserta: 50,
        biaya: 3500000.00,
        status_event: 'published',
        created_by: sariEoId,
        durasi_hari: 7,
        minimum_kehadiran: 6,
        memberikan_sertifikat: true,
        tanggal_selesai: '2025-12-21',
        penyelenggara: 'Tech Academy Indonesia',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        judul: 'UI/UX Design Workshop - Figma & Design Thinking',
        tanggal: '2025-12-10',
        waktu_mulai: '10:00:00',
        waktu_selesai: '16:00:00',
        lokasi: 'Design Studio, Plaza Indonesia, Jakarta Pusat',
        flyer_url: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=600&fit=crop',
        deskripsi: 'Workshop 3 hari untuk menguasai UI/UX Design menggunakan Figma. Materi meliputi: Design Thinking, User Research, Wireframing, Prototyping, Usability Testing, dan Design System. Sertifikat profesional tersedia bagi peserta yang lulus.',
        kategori: 'pelatihan',
        kapasitas_peserta: 30,
        biaya: 2500000.00,
        status_event: 'published',
        created_by: sariEoId,
        durasi_hari: 3,
        minimum_kehadiran: 3,
        memberikan_sertifikat: true,
        tanggal_selesai: '2025-12-12',
        penyelenggara: 'Creative Design Studio',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        judul: 'Digital Marketing Strategy 2025 - Free Webinar',
        tanggal: '2025-12-05',
        waktu_mulai: '14:00:00',
        waktu_selesai: '16:00:00',
        lokasi: 'Online via Zoom',
        flyer_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop',
        deskripsi: 'Webinar gratis tentang strategi Digital Marketing terkini untuk tahun 2025. Topik: Social Media Marketing, Google Ads, SEO, Content Strategy, Email Marketing, dan Analytics. Dapatkan e-certificate untuk semua peserta!',
        kategori: 'webinar',
        kapasitas_peserta: 500,
        biaya: 0.00,
        status_event: 'published',
        created_by: techEoId,
        durasi_hari: 1,
        minimum_kehadiran: 1,
        memberikan_sertifikat: true,
        tanggal_selesai: '2025-12-05',
        penyelenggara: 'Digital Marketing Indonesia',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        judul: 'Indonesia Tech Summit 2025',
        tanggal: '2025-12-20',
        waktu_mulai: '08:00:00',
        waktu_selesai: '18:00:00',
        lokasi: 'Jakarta Convention Center (JCC), Jakarta Pusat',
        flyer_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop',
        deskripsi: 'Konferensi teknologi terbesar di Indonesia. Hadirkan 50+ speakers dari berbagai industri tech. Topik: AI, Cloud Computing, Blockchain, Cybersecurity, IoT, dan Future Tech. Networking session dengan tech leaders dan investor.',
        kategori: 'kompetisi',
        kapasitas_peserta: 1000,
        biaya: 1500000.00,
        status_event: 'published',
        created_by: techEoId,
        durasi_hari: 2,
        minimum_kehadiran: 1,
        memberikan_sertifikat: true,
        tanggal_selesai: '2025-12-21',
        penyelenggara: 'Indonesia Tech Community',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        judul: 'Python Programming Bootcamp - Data Science & AI',
        tanggal: '2026-01-10',
        waktu_mulai: '09:00:00',
        waktu_selesai: '17:00:00',
        lokasi: 'Tech Hub Bali, Jl. Sunset Road No. 88, Bali',
        flyer_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&h=600&fit=crop',
        deskripsi: 'Bootcamp Python intensif 5 hari fokus Data Science dan AI. Materi: Python Basics, Pandas, NumPy, Matplotlib, Machine Learning dengan Scikit-learn, Deep Learning dengan TensorFlow, dan Real Project. Sertifikat profesional dan job guarantee program!',
        kategori: 'bootcamp',
        kapasitas_peserta: 40,
        biaya: 4000000.00,
        status_event: 'published',
        created_by: sariEoId,
        durasi_hari: 5,
        minimum_kehadiran: 4,
        memberikan_sertifikat: true,
        tanggal_selesai: '2026-01-14',
        penyelenggara: 'Python Indonesia Academy',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});

    console.log('✅ 5 Professional events created successfully!');
    console.log('📊 Events include: Bootcamps, Workshops, Webinars, and Conferences');
    console.log('🎯 Ready for Hero section and testing');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Events', {
      judul: {
        [Sequelize.Op.in]: [
          'Web Development Bootcamp - Full Stack JavaScript',
          'UI/UX Design Workshop - Figma & Design Thinking',
          'Digital Marketing Strategy 2025 - Free Webinar',
          'Indonesia Tech Summit 2025',
          'Python Programming Bootcamp - Data Science & AI'
        ]
      }
    }, {});
  }
};
