const { Event, EventRegistration, User, Attendance } = require('../models');
const { Op } = require('sequelize');
const path = require('path');
const fs = require('fs');

// Get All Events for Admin
const getAllEvents = async (req, res) => {
  try {
    console.log('=== ADMIN GET ALL EVENTS ===');
    console.log('Query params:', req.query);

    const { search, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = {};

    if (search) {
      whereClause = {
        [Op.or]: [
          { judul: { [Op.iLike]: `%${search}%` } },
          { deskripsi: { [Op.iLike]: `%${search}%` } }
        ]
      };
    }

    if (status && status !== 'all') {
      const now = new Date();
      if (status === 'active') {
        whereClause.tanggal = { [Op.gte]: now };
      } else if (status === 'completed') {
        whereClause.tanggal = { [Op.lt]: now };
      }
    }

    const events = await Event.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: EventRegistration,
          as: 'registrations',
          attributes: ['id', 'status'],
          where: { status: 'confirmed' },
          required: false
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'nama_lengkap', 'email', 'role'],
          required: false
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    const formattedEvents = events.rows.map(event => ({
      id: event.id,
      title: event.judul,
      description: event.deskripsi,
      date: event.tanggal,
      time: event.waktu_mulai,
      endTime: event.waktu_selesai,
      location: event.lokasi,
      maxParticipants: event.kapasitas_peserta,
      registeredCount: event.registrations ? event.registrations.length : 0,
      biaya: event.biaya || 0,
      flyer: event.flyer_url,
      flyer_url: event.flyer_url ? (
        event.flyer_url.startsWith('http')
          ? event.flyer_url
          : `http://localhost:3000${event.flyer_url}`
      ) : null,
      kategori: event.kategori,
      // Add EO information
      organizer: event.creator ? {
        id: event.creator.id,
        name: event.creator.nama_lengkap,
        email: event.creator.email,
        role: event.creator.role
      } : null,
      createdAt: event.createdAt,
      updatedAt: event.updatedAt
    }));

    console.log(`Found ${events.count} total events, returning ${formattedEvents.length} events`);
    console.log('Sample event:', formattedEvents[0]);

    res.json({
      success: true,
      events: formattedEvents,
      pagination: {
        total: events.count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(events.count / limit)
      }
    });

  } catch (error) {
    console.error('Get all events error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data events'
    });
  }
};

// Create New Event
const createEvent = async (req, res) => {
  try {
    console.log('=== CREATE EVENT ===');
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);
    console.log('User from middleware:', req.user);

    // Check if user is authenticated
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'User tidak terautentikasi'
      });
    }

    const {
      judul,
      deskripsi,
      tanggal,
      tanggal_selesai,
      waktu_mulai,
      waktu_selesai,
      lokasi,
      kategori,
      kapasitas_peserta,
      biaya,
      status_event,
      durasi_hari,
      minimum_kehadiran,
      memberikan_sertifikat,
      penyelenggara,
      ticketCategories
    } = req.body;

    // Validate required fields
    if (!judul || !tanggal || !waktu_mulai || !lokasi) {
      return res.status(400).json({
        success: false,
        message: 'Field wajib belum lengkap: judul, tanggal, waktu_mulai, lokasi'
      });
    }

    // Validate H-3 rule - Event can only be created minimum 3 days before event date
    const eventDate = new Date(tanggal);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    eventDate.setHours(0, 0, 0, 0);
    const diffTime = eventDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 3) {
      return res.status(400).json({
        success: false,
        message: 'Event hanya dapat dibuat minimal H-3 (3 hari) sebelum tanggal pelaksanaan'
      });
    }

    // Handle file upload
    let flyerPath = null;
    if (req.file) {
      flyerPath = `/uploads/flyers/${req.file.filename}`;
    }

    const event = await Event.create({
      judul: judul,
      deskripsi: deskripsi || '',
      tanggal: tanggal,
      tanggal_selesai: tanggal_selesai || null,
      waktu_mulai: waktu_mulai,
      waktu_selesai: waktu_selesai || null,
      lokasi: lokasi,
      kategori: kategori || 'webinar',
      kapasitas_peserta: parseInt(kapasitas_peserta) || 50,
      biaya: parseFloat(biaya) || 0,
      status_event: status_event || 'draft',
      flyer_url: flyerPath,
      sertifikat_template: req.body.sertifikat_template || null,
      created_by: req.user.id,
      durasi_hari: parseInt(durasi_hari) || 1,
      minimum_kehadiran: parseInt(minimum_kehadiran) || 1,
      memberikan_sertifikat: memberikan_sertifikat === 'true' || memberikan_sertifikat === true || memberikan_sertifikat === '1',
      penyelenggara: penyelenggara || ''
    });

    console.log('Event created successfully:', event.id);

    res.status(201).json({
      success: true,
      message: 'Event berhasil dibuat',
      event
    });

  } catch (error) {
    console.error('Create event error:', error);
    console.error('Error details:', error.message);
    console.error('Error stack:', error.stack);

    // Log specific validation errors
    if (error.name === 'SequelizeValidationError') {
      console.error('Validation errors:', error.errors);
    }

    res.status(500).json({
      success: false,
      message: 'Gagal membuat event',
      error: error.message,
      details: error.errors || null
    });
  }
};

// Update Event
const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('=== UPDATE EVENT ===');
    console.log('Event ID:', id);
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);

    const {
      judul,
      deskripsi,
      tanggal,
      tanggal_selesai,
      waktu_mulai,
      waktu_selesai,
      lokasi,
      kategori,
      kapasitas_peserta,
      biaya,
      status_event,
      durasi_hari,
      minimum_kehadiran,
      memberikan_sertifikat,
      penyelenggara
    } = req.body;

    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event tidak ditemukan'
      });
    }

    // Check if event has already started
    const eventDateTime = new Date(`${event.tanggal} ${event.waktu_mulai || '00:00'}`);
    const now = new Date();

    if (now >= eventDateTime) {
      return res.status(400).json({
        success: false,
        message: 'Event yang sudah dimulai tidak dapat diubah'
      });
    }

    // Validate H-3 rule for new date - if date is being changed
    if (tanggal) {
      const newEventDate = new Date(tanggal);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      newEventDate.setHours(0, 0, 0, 0);
      const diffTime = newEventDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays < 3) {
        return res.status(400).json({
          success: false,
          message: 'Tanggal event harus minimal H-3 (3 hari) dari hari ini'
        });
      }
    }

    // Handle file upload
    let flyerPath = event.flyer_url;
    if (req.file) {
      // Delete old flyer if exists
      if (event.flyer_url) {
        const oldFlyerPath = path.join(__dirname, '..', 'public', event.flyer_url);
        if (fs.existsSync(oldFlyerPath)) {
          fs.unlinkSync(oldFlyerPath);
        }
      }
      flyerPath = `/uploads/flyers/${req.file.filename}`;
    }

    await event.update({
      judul: judul || event.judul,
      deskripsi: deskripsi !== undefined ? deskripsi : event.deskripsi,
      tanggal: tanggal || event.tanggal,
      tanggal_selesai: tanggal_selesai !== undefined ? tanggal_selesai : event.tanggal_selesai,
      waktu_mulai: waktu_mulai || event.waktu_mulai,
      waktu_selesai: waktu_selesai !== undefined ? waktu_selesai : event.waktu_selesai,
      lokasi: lokasi || event.lokasi,
      kategori: kategori || event.kategori,
      kapasitas_peserta: kapasitas_peserta ? parseInt(kapasitas_peserta) : event.kapasitas_peserta,
      biaya: biaya !== undefined ? parseFloat(biaya) : event.biaya,
      status_event: status_event || event.status_event,
      flyer_url: flyerPath,
      durasi_hari: durasi_hari ? parseInt(durasi_hari) : event.durasi_hari,
      minimum_kehadiran: minimum_kehadiran ? parseInt(minimum_kehadiran) : event.minimum_kehadiran,
      memberikan_sertifikat: memberikan_sertifikat !== undefined ? (memberikan_sertifikat === 'true' || memberikan_sertifikat === true || memberikan_sertifikat === '1') : event.memberikan_sertifikat,
      penyelenggara: penyelenggara !== undefined ? penyelenggara : event.penyelenggara
    });

    console.log('Event updated successfully');

    res.json({
      success: true,
      message: 'Event berhasil diupdate',
      event
    });

  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengupdate event'
    });
  }
};

// Delete Event
const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event tidak ditemukan'
      });
    }

    // Check if event has already started
    const eventDateTime = new Date(`${event.tanggal} ${event.waktu_mulai || '00:00'}`);
    const now = new Date();

    if (now >= eventDateTime) {
      return res.status(400).json({
        success: false,
        message: 'Event yang sudah dimulai tidak dapat dihapus'
      });
    }

    // Delete flyer file if exists
    if (event.flyer_url) {
      const flyerPath = path.join(__dirname, '..', 'public', event.flyer_url);
      if (fs.existsSync(flyerPath)) {
        fs.unlinkSync(flyerPath);
      }
    }

    // Delete all registrations first
    await EventRegistration.destroy({
      where: { event_id: id }
    });

    // Delete the event
    await event.destroy();

    res.json({
      success: true,
      message: 'Event berhasil dihapus'
    });

  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal menghapus event'
    });
  }
};

// Get Event Participants
const getEventParticipants = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findByPk(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event tidak ditemukan'
      });
    }

    const participants = await EventRegistration.findAll({
      where: {
        event_id: id,
        status: 'confirmed'
      },
      include: [
        {
          model: User,
          as: 'User',
          attributes: ['id', 'nama_lengkap', 'email', 'no_handphone', 'alamat', 'pendidikan_terakhir']
        }
      ],
      order: [['createdAt', 'ASC']]
    });

    const formattedParticipants = participants.map(registration => ({
      id: registration.id,
      registration_id: registration.id,
      user_id: registration.User.id,
      nama_lengkap: registration.User.nama_lengkap,
      email: registration.User.email,
      no_handphone: registration.User.no_handphone,
      alamat: registration.User.alamat,
      pendidikan_terakhir: registration.User.pendidikan_terakhir,
      status: registration.status,
      attended_at: registration.attended_at,
      attendance_token: registration.attendance_token,
      registrationDate: registration.createdAt,
      attendanceStatus: registration.attended_at ? 'hadir' : 'belum_hadir',
      // Also keep nested format for backward compatibility
      user: {
        id: registration.User.id,
        name: registration.User.nama_lengkap,
        email: registration.User.email,
        phone: registration.User.no_handphone,
        school: registration.User.alamat,
        class: registration.User.pendidikan_terakhir
      }
    }));

    console.log(`Found ${formattedParticipants.length} participants for event ${id}`);

    res.json({
      success: true,
      data: formattedParticipants, // Use 'data' for consistency with frontend
      event: {
        id: event.id,
        title: event.judul,
        date: event.tanggal,
        time: event.waktu_mulai,
        endTime: event.waktu_selesai,
        location: event.lokasi
      },
      participants: formattedParticipants, // Keep for backward compatibility
      totalParticipants: formattedParticipants.length
    });

  } catch (error) {
    console.error('Get event participants error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data peserta'
    });
  }
};

// Get All Participants for Export
const getAllParticipants = async (req, res) => {
  try {
    const registrations = await EventRegistration.findAll({
      where: { status: 'confirmed' },
      include: [
        {
          model: User,
          attributes: ['nama_lengkap', 'email', 'no_handphone', 'alamat', 'pendidikan_terakhir'],
          required: false
        },
        {
          model: Event,
          attributes: ['judul', 'tanggal', 'waktu_mulai', 'waktu_selesai', 'lokasi'],
          required: false
        },
        {
          model: Attendance,
          attributes: ['status'],
          required: false, // LEFT JOIN
        }
      ],
      order: [['createdAt', 'DESC']],
    });

    const formattedParticipants = registrations.map(registration => ({
      'Nama Peserta': registration.User ? registration.User.nama_lengkap : 'N/A',
      'Email': registration.User ? registration.User.email : 'N/A',
      'No. Telepon': registration.User ? registration.User.no_handphone : 'N/A',
      'Alamat': registration.User ? registration.User.alamat : 'N/A',
      'Pendidikan': registration.User ? registration.User.pendidikan_terakhir : 'N/A',
      'Nama Event': registration.Event ? registration.Event.judul : 'N/A',
      'Tanggal Event': registration.Event ? registration.Event.tanggal : 'N/A',
      'Waktu Mulai': registration.Event ? registration.Event.waktu_mulai : 'N/A',
      'Waktu Selesai': registration.Event ? registration.Event.waktu_selesai : 'N/A',
      'Lokasi Event': registration.Event ? registration.Event.lokasi : 'N/A',
      'Tanggal Daftar': registration.createdAt,
      'Status Registrasi': registration.status || 'confirmed',
    }));

    res.json({
      success: true,
      participants: formattedParticipants,
    });

  } catch (error) {
    console.error('Get all participants error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data semua peserta',
      error: error.message,
    });
  }
};

// Get Event by ID
const getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('=== GET EVENT BY ID ===');
    console.log('Event ID:', id);

    const event = await Event.findByPk(id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'nama_lengkap', 'email'],
          required: false
        },
        {
          model: EventRegistration,
          as: 'registrations',
          attributes: ['id', 'status'],
          required: false
        }
      ]
    });

    console.log('Found event:', event ? 'Yes' : 'No');
    if (event) {
      console.log('Event details:', {
        id: event.id,
        title: event.judul,
        creator: event.creator?.nama_lengkap
      });
    }

    if (!event) {
      console.log('Event not found with ID:', id);
      return res.status(404).json({
        success: false,
        message: 'Event tidak ditemukan'
      });
    }

    const formattedEvent = {
      id: event.id,
      judul: event.judul,
      title: event.judul,
      deskripsi: event.deskripsi,
      description: event.deskripsi,
      tanggal: event.tanggal,
      date: event.tanggal,
      tanggal_selesai: event.tanggal_selesai,
      waktu_mulai: event.waktu_mulai,
      time: event.waktu_mulai,
      waktu_selesai: event.waktu_selesai,
      endTime: event.waktu_selesai,
      lokasi: event.lokasi,
      location: event.lokasi,
      kapasitas_peserta: event.kapasitas_peserta,
      maxParticipants: event.kapasitas_peserta,
      registeredCount: event.registrations ? event.registrations.length : 0,
      biaya: event.biaya || 0,
      status_event: event.status_event,
      flyer_url: event.flyer_url ? (
        event.flyer_url.startsWith('http')
          ? event.flyer_url
          : `http://localhost:3000${event.flyer_url}`
      ) : null,
      sertifikat_template: event.sertifikat_template ? (
        event.sertifikat_template.startsWith('http')
          ? event.sertifikat_template
          : `http://localhost:3000${event.sertifikat_template}`
      ) : null,
      kategori: event.kategori,
      tingkat_kesulitan: event.tingkat_kesulitan,
      durasi_hari: event.durasi_hari,
      minimum_kehadiran: event.minimum_kehadiran,
      memberikan_sertifikat: event.memberikan_sertifikat,
      penyelenggara: event.penyelenggara,
      creator: event.creator,
      created_by: event.created_by,
      createdAt: event.createdAt,
      updatedAt: event.updatedAt
    };

    console.log('Returning formatted event:', formattedEvent);

    res.json({
      success: true,
      data: formattedEvent, // Use 'data' for consistency
      event: formattedEvent // Also keep 'event' for backward compatibility
    });

  } catch (error) {
    console.error('Get event by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data event'
    });
  }
};

// Get Event Options (kategori)
const getEventOptions = async (req, res) => {
  try {
    const { Event } = require('../models');

    // Get unique categories from database
    const categories = await Event.findAll({
      attributes: ['kategori'],
      group: ['kategori'],
      raw: true
    });


    // Default options if database is empty
    const defaultCategories = [
      { value: 'webinar', label: 'Webinar' },
      { value: 'bootcamp', label: 'Bootcamp' },
      { value: 'pelatihan', label: 'Pelatihan' },
      { value: 'konser', label: 'Konser' },
      { value: 'kompetisi', label: 'Kompetisi' }
    ];

    const defaultDifficulties = [
      { value: 'pemula', label: 'Pemula' },
      { value: 'menengah', label: 'Menengah' },
      { value: 'lanjutan', label: 'Lanjutan' }
    ];

    // Always use default categories to ensure all options are available
    const formattedCategories = defaultCategories;

    // Always use default difficulties to ensure all options are available
    const formattedDifficulties = defaultDifficulties;

    res.json({
      success: true,
      data: {
        categories: formattedCategories,
        difficulties: formattedDifficulties
      }
    });

  } catch (error) {
    console.error('Get event options error:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil opsi event'
    });
  }
};

module.exports = {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventParticipants,
  getAllParticipants,
  getEventOptions
};
