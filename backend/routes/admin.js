const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Controllers
const {
  adminLogin,
  getDashboardOverview,
  getMonthlyEventsStats,
  getMonthlyParticipantsStats,
  getTopEventsStats,
  getAllUsers,
  getAllRegistrations,
  updateRegistrationStatus,
  updateUserVerification,
  getAllAttendances,
  updateAttendanceStatus
} = require('../controllers/adminController');

const {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventParticipants,
  getAllParticipants,
  getEventOptions
} = require('../controllers/adminEventController');

const {
  checkCertificateEligibility,
  markDailyAttendance,
  getEventAttendanceSummary,
  issueCertificatesForEvent
} = require('../controllers/certificateController');

// Middleware
const adminAuth = require('../middleware/adminAuth');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../public/uploads/flyers');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'flyer-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, JPEG, and PNG files are allowed'));
    }
  }
});

// Debug middleware
router.use((req, res, next) => {
  console.log(`Admin route accessed: ${req.method} ${req.path}`);
  console.log('Request headers:', req.headers);
  next();
});

// Test endpoint
router.get('/test', (req, res) => {
  console.log('Test endpoint accessed successfully!');
  res.json({ message: 'Admin route is working!' });
});

// Authentication Routes
router.post('/login', express.json(), adminLogin);

// Dashboard Statistics Routes (Protected)
router.get('/statistics/overview', adminAuth, getDashboardOverview);
router.get('/statistics/monthly-events', adminAuth, getMonthlyEventsStats);
router.get('/statistics/monthly-participants', adminAuth, getMonthlyParticipantsStats);
router.get('/statistics/top-events', adminAuth, getTopEventsStats);

// Event Management Routes (Protected)
router.get('/events', adminAuth, getAllEvents);
router.get('/events/options', adminAuth, getEventOptions);
router.get('/events/:id', adminAuth, getEventById);
router.post('/events', adminAuth, upload.single('flyer'), createEvent);
router.put('/events/:id', adminAuth, upload.single('flyer'), updateEvent);
router.delete('/events/:id', adminAuth, deleteEvent);

// Participant Management Routes (Protected)
router.get('/events/:id/participants', adminAuth, getEventParticipants);
router.get('/participants/export', adminAuth, getAllParticipants);
router.put('/registrations/:id/status', adminAuth, require('../controllers/adminParticipantController').updateRegistrationStatus);
router.put('/registrations/bulk-status', adminAuth, require('../controllers/adminParticipantController').bulkUpdateStatus);

// User Management Routes (Protected)
router.get('/users', adminAuth, getAllUsers);
router.put('/users/:id/verification', adminAuth, updateUserVerification);

// Registration Management Routes (Protected)
router.get('/registrations', (req, res, next) => {
  console.log('=== ROUTE /admin/registrations HIT ===');
  console.log('Full URL:', req.originalUrl);
  console.log('Method:', req.method);
  next();
}, adminAuth, getAllRegistrations);
router.put('/registrations/:id/status', adminAuth, updateRegistrationStatus);

// Certificate Management Routes (Protected)
// Get events with certificates for admin
router.get('/certificate-events', adminAuth, async (req, res) => {
  try {
    const { Event, User, sequelize } = require('../models');

    // Get ALL events that have certificate settings enabled
    const events = await Event.findAll({
      where: {
        // memberikan_sertifikat: true  // Temporarily show all events for admin
      },
      // Temporarily remove include to test
      // include: [
      //   {
      //     model: User,
      //     attributes: ['id', 'nama', 'email'],
      //     as: 'creator'
      //   }
      // ],
      attributes: [
        'id', 'judul', 'tanggal', 'tanggal_selesai', 'durasi_hari',
        'minimum_kehadiran', 'penyelenggara', 'status_event', 'memberikan_sertifikat'
      ],
      order: [['tanggal', 'DESC']]
    });

    // Transform data to include organizer name
    const transformedEvents = events.map(event => ({
      ...event.toJSON(),
      organizer_name: event.penyelenggara || 'Unknown EO'
    }));

    res.json({
      success: true,
      data: transformedEvents
    });
  } catch (error) {
    console.error('Error fetching certificate events:', error);
    res.json({
      success: true,
      data: []
    });
  }
});

// Get participants for certificate management
router.get('/events/:id/certificate-participants', adminAuth, async (req, res) => {
  try {
    const { Event, EventRegistration, User, Attendance, Certificate } = require('../models');
    const eventId = req.params.id;

    // Get event details
    const event = await Event.findByPk(eventId, {
      include: [
        {
          model: User,
          attributes: ['nama_lengkap'],
          as: 'creator'
        }
      ]
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Get all participants (simplified approach)
    const participants = await EventRegistration.findAll({
      where: {
        event_id: eventId,
        status: 'confirmed'
      },
      include: [
        {
          model: User,
          as: 'User',
          attributes: ['id', 'nama_lengkap', 'email']
        }
      ]
    });

    // Process participants to calculate eligibility (simplified)
    const processedParticipants = participants.map(participant => {
      // For now, use attended_at field from EventRegistration
      const hasAttended = participant.attended_at ? 1 : 0;
      const isEligible = hasAttended >= (event.minimum_kehadiran || 1);

      return {
        user_id: participant.User.id,
        nama: participant.User.nama_lengkap,
        email: participant.User.email,
        attendance_count: hasAttended,
        is_eligible: isEligible,
        certificate_issued: false // TODO: implement certificate tracking
      };
    });

    // Calculate summary
    const summary = {
      total: processedParticipants.length,
      eligible: processedParticipants.filter(p => p.is_eligible).length,
      issued: processedParticipants.filter(p => p.certificate_issued).length,
      pending: processedParticipants.filter(p => p.is_eligible && !p.certificate_issued).length
    };

    res.json({
      success: true,
      data: {
        event: {
          ...event.toJSON(),
          organizer_name: event.creator?.nama_lengkap || event.penyelenggara
        },
        participants: processedParticipants,
        summary
      }
    });
  } catch (error) {
    console.error('Error fetching certificate participants:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching participants'
    });
  }
});

// Generate single certificate
router.post('/events/:eventId/generate-certificate/:userId', adminAuth, async (req, res) => {
  try {
    const { eventId, userId } = req.params;
    const certificateController = require('../controllers/certificateController');

    // Use existing certificate controller logic
    const result = await certificateController.generateCertificateForUser(eventId, userId);

    res.json({
      success: true,
      message: 'Certificate generated successfully',
      data: result
    });
  } catch (error) {
    console.error('Error generating certificate:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating certificate'
    });
  }
});

// Bulk generate certificates
router.post('/events/:eventId/bulk-generate-certificates', adminAuth, async (req, res) => {
  try {
    const { eventId } = req.params;
    const certificateController = require('../controllers/certificateController');

    // Use existing bulk certificate controller logic
    const result = await certificateController.bulkGenerateCertificatesForEvent(eventId);

    res.json({
      success: true,
      message: 'Certificates generated successfully',
      data: result
    });
  } catch (error) {
    console.error('Error bulk generating certificates:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating certificates'
    });
  }
});

router.get('/certificates', adminAuth, async (req, res) => {
  try {
    const { Certificate, Event, User } = require('../models');

    // Get ALL certificates from ALL events (no user filter)
    const certificates = await Certificate.findAll({
      include: [
        {
          model: Event,
          attributes: ['id', 'judul', 'tanggal']
        },
        {
          model: User,
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: 100
    });

    res.json({
      success: true,
      data: certificates || []
    });
  } catch (error) {
    console.error('Error fetching certificates:', error);
    res.json({
      success: true,
      data: []
    });
  }
});

router.get('/certificate-templates', adminAuth, async (req, res) => {
  try {
    const { CertificateTemplate } = require('../models');

    // Get ALL certificate templates (admin can manage all templates)
    const templates = await CertificateTemplate.findAll({
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: templates || []
    });
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.json({
      success: true,
      data: []
    });
  }
});

router.post('/certificates/generate', adminAuth, (req, res) => {
  // Mock response for now
  res.json({
    success: true,
    message: 'Certificates generated successfully'
  });
});

router.post('/certificates/:id/send', adminAuth, (req, res) => {
  // Mock response for now
  res.json({
    success: true,
    message: 'Certificate email sent successfully'
  });
});

router.post('/certificates/bulk-send', adminAuth, (req, res) => {
  // Mock response for now
  res.json({
    success: true,
    message: 'Bulk emails sent successfully'
  });
});

// Attendance Management Routes (Protected)
// Get events for attendance management
router.get('/attendance-events', adminAuth, async (req, res) => {
  try {
    const { Event, User, sequelize } = require('../models');

    // Get ALL events for attendance management
    const events = await Event.findAll({
      where: {
        // status_event: 'active'  // Show all events for admin attendance management
      },
      // Temporarily remove include to test
      // include: [
      //   {
      //     model: User,
      //     attributes: ['id', 'nama', 'email'],
      //     as: 'creator'
      //   }
      // ],
      attributes: [
        'id', 'judul', 'tanggal', 'tanggal_selesai', 'waktu_mulai', 'waktu_selesai',
        'lokasi', 'status_event', 'penyelenggara'
      ],
      order: [['tanggal', 'DESC']]
    });

    // Transform data to include organizer name
    const transformedEvents = events.map(event => ({
      ...event.toJSON(),
      organizer_name: event.penyelenggara || 'Unknown EO'
    }));

    res.json({
      success: true,
      data: transformedEvents
    });
  } catch (error) {
    console.error('Error fetching attendance events:', error);
    res.json({
      success: true,
      data: []
    });
  }
});

router.get('/events/:id/attendance', adminAuth, async (req, res) => {
  try {
    const { Attendance, EventRegistration, User } = require('../models');
    const eventId = req.params.id;

    // Get ALL attendance for ANY event (admin can see all)
    const attendance = await Attendance.findAll({
      include: [
        {
          model: EventRegistration,
          where: { event_id: eventId },
          include: [
            {
              model: User,
              attributes: ['id', 'name', 'email']
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: attendance || []
    });
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.json({
      success: true,
      data: []
    });
  }
});

// Add test participants for development (REMOVE IN PRODUCTION)
router.post('/events/:id/add-test-participants', adminAuth, async (req, res) => {
  try {
    const { EventRegistration, User } = require('../models');
    const eventId = req.params.id;

    // Create test users if they don't exist
    const [testUser1] = await User.findOrCreate({
      where: { email: 'test1@example.com' },
      defaults: {
        nama_lengkap: 'Ahmad Rizki',
        email: 'test1@example.com',
        no_handphone: '081234567890',
        alamat: 'Jakarta',
        pendidikan_terakhir: 'S1 Informatika',
        password_hash: 'dummy',
        role: 'user'
      }
    });

    const [testUser2] = await User.findOrCreate({
      where: { email: 'test2@example.com' },
      defaults: {
        nama_lengkap: 'Siti Nurhaliza',
        email: 'test2@example.com',
        no_handphone: '081234567891',
        alamat: 'Bandung',
        pendidikan_terakhir: 'S1 Sistem Informasi',
        password_hash: 'dummy',
        role: 'user'
      }
    });

    // Register them for the event
    await EventRegistration.findOrCreate({
      where: { user_id: testUser1.id, event_id: eventId },
      defaults: {
        user_id: testUser1.id,
        event_id: eventId,
        status: 'confirmed',
        attendance_token: `ATT-${eventId}-${testUser1.id}`,
        attended_at: new Date() // Mark as attended
      }
    });

    await EventRegistration.findOrCreate({
      where: { user_id: testUser2.id, event_id: eventId },
      defaults: {
        user_id: testUser2.id,
        event_id: eventId,
        status: 'confirmed',
        attendance_token: `ATT-${eventId}-${testUser2.id}`,
        attended_at: null // Not attended yet
      }
    });

    res.json({
      success: true,
      message: 'Test participants added successfully'
    });
  } catch (error) {
    console.error('Error adding test participants:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding test participants'
    });
  }
});

// Mark attendance via QR scan
router.post('/attendance/scan', adminAuth, async (req, res) => {
  try {
    const { attendance_token, event_id } = req.body;
    const organizerController = require('../controllers/organizerController');

    // Use existing scan attendance logic
    const result = await organizerController.scanAttendanceToken(attendance_token, event_id);

    res.json({
      success: true,
      message: 'Attendance marked successfully',
      participant: result
    });
  } catch (error) {
    console.error('Error scanning attendance:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error marking attendance'
    });
  }
});

router.post('/attendance/mark', adminAuth, (req, res) => {
  // Mock response for now
  res.json({
    success: true,
    message: 'Attendance marked successfully'
  });
});

// Payment Management Routes (Protected)
router.get('/payments', adminAuth, async (req, res) => {
  try {
    const { Payment, Invoice, Event, User } = require('../models');
    const { Op } = require('sequelize');

    // Get ALL payments from ALL EOs (no user filter)
    const payments = await Payment.findAll({
      // Temporarily remove includes to test
      // include: [
      //   {
      //     model: User,
      //     attributes: ['id', 'nama', 'email'],
      //     as: 'user'
      //   },
      //   {
      //     model: Event,
      //     attributes: ['id', 'judul', 'biaya'],
      //     as: 'event'
      //   }
      // ],
      order: [['createdAt', 'DESC']],
      limit: 100
    });

    // Get ALL invoices from ALL EOs
    const invoices = []; // Temporarily disable invoices
    // const invoices = await Invoice.findAll({
    //   include: [
    //     {
    //       model: User,
    //       attributes: ['id', 'nama', 'email'],
    //       as: 'user'
    //     },
    //     {
    //       model: Event,
    //       attributes: ['id', 'judul'],
    //       as: 'event'
    //     }
    //   ],
    //   order: [['createdAt', 'DESC']],
    //   limit: 100
    // });

    // Calculate stats from ALL payments
    const totalRevenue = await Payment.sum('amount', {
      where: { payment_status: 'paid' }
    }) || 0;

    const totalTransactions = await Payment.count();
    const successfulPayments = await Payment.count({ where: { payment_status: 'paid' } });
    const pendingPayments = await Payment.count({ where: { payment_status: 'pending' } });
    const failedPayments = await Payment.count({ where: { payment_status: 'failed' } });
    const averageTransactionValue = successfulPayments > 0 ? totalRevenue / successfulPayments : 0;

    res.json({
      success: true,
      data: {
        payments: payments || [],
        invoices: invoices || [],
        stats: {
          totalRevenue,
          totalTransactions,
          successfulPayments,
          pendingPayments,
          failedPayments,
          averageTransactionValue
        }
      }
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.json({
      success: true,
      data: {
        payments: [],
        invoices: [],
        stats: {
          totalRevenue: 0,
          totalTransactions: 0,
          successfulPayments: 0,
          pendingPayments: 0,
          failedPayments: 0,
          averageTransactionValue: 0
        }
      }
    });
  }
});

// Create sample payment data for testing
router.post('/payments/create-sample', adminAuth, async (req, res) => {
  try {
    const { Payment, Event, User } = require('../models');

    // Get some events and users for sample data
    const events = await Event.findAll({ limit: 3 });
    const users = await User.findAll({ limit: 5 });

    if (events.length === 0 || users.length === 0) {
      return res.json({
        success: false,
        message: 'Need events and users to create sample payments'
      });
    }

    const samplePayments = [];

    // Create 10 sample payments
    for (let i = 1; i <= 10; i++) {
      const randomEvent = events[Math.floor(Math.random() * events.length)];
      const randomUser = users[Math.floor(Math.random() * users.length)];
      const statuses = ['paid', 'pending', 'failed'];
      const methods = ['credit_card', 'bank_transfer', 'e_wallet'];

      const payment = await Payment.create({
        user_id: randomUser.id,
        event_id: randomEvent.id,
        order_id: `ORDER-${Date.now()}-${i}`,
        amount: Math.floor(Math.random() * 500000) + 50000, // 50k - 550k
        payment_method: methods[Math.floor(Math.random() * methods.length)],
        payment_status: statuses[Math.floor(Math.random() * statuses.length)],
        paid_at: Math.random() > 0.5 ? new Date() : null
      });

      samplePayments.push(payment);
    }

    res.json({
      success: true,
      message: `Created ${samplePayments.length} sample payments`,
      data: samplePayments
    });
  } catch (error) {
    console.error('Error creating sample payments:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating sample payments'
    });
  }
});

router.get('/payments/revenue-analytics', adminAuth, async (req, res) => {
  try {
    const { Payment } = require('../models');
    const { Op } = require('sequelize');

    // Get revenue data from ALL EOs for last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const revenueData = await Payment.findAll({
      where: {
        status: 'paid',
        createdAt: { [Op.gte]: sixMonthsAgo }
      },
      attributes: [
        [Payment.sequelize.fn('DATE_TRUNC', 'month', Payment.sequelize.col('createdAt')), 'month'],
        [Payment.sequelize.fn('SUM', Payment.sequelize.col('amount')), 'revenue'],
        [Payment.sequelize.fn('COUNT', Payment.sequelize.col('id')), 'transactions']
      ],
      group: [Payment.sequelize.fn('DATE_TRUNC', 'month', Payment.sequelize.col('createdAt'))],
      order: [[Payment.sequelize.fn('DATE_TRUNC', 'month', Payment.sequelize.col('createdAt')), 'ASC']]
    });

    // Get payment method distribution from ALL EOs
    const paymentMethods = await Payment.findAll({
      where: { status: 'paid' },
      attributes: [
        'payment_method',
        [Payment.sequelize.fn('COUNT', Payment.sequelize.col('id')), 'count'],
        [Payment.sequelize.fn('SUM', Payment.sequelize.col('amount')), 'amount']
      ],
      group: ['payment_method']
    });

    res.json({
      success: true,
      data: {
        revenue: revenueData || [],
        paymentMethods: paymentMethods || []
      }
    });
  } catch (error) {
    console.error('Error fetching revenue analytics:', error);
    res.json({
      success: true,
      data: {
        revenue: [],
        paymentMethods: []
      }
    });
  }
});

module.exports = router;
