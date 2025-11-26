# 📚 Event Management System - Documentation

Comprehensive documentation for the Event Management System.

---

## 📂 Documentation Structure

### 📖 [Guides](./guides/)
User guides and feature documentation:
- **[Admin Session Timeout Guide](./guides/ADMIN_SESSION_TIMEOUT_GUIDE.md)** - Auto logout configuration for admin
- **[Auto Logout README](./guides/AUTO_LOGOUT_README.md)** - General auto logout information
- **[Certificate Management](./guides/CERTIFICATE-MANAGEMENT-DONE.md)** - Certificate generation and management
- **[Certificate Badge Fix](./guides/CERTIFICATE-MANAGEMENT-BADGE-FIX.md)** - Badge system fixes
- **[Payment Dynamic Setup](./guides/PAYMENT_DYNAMIC_SETUP.md)** - Dynamic payment integration guide
- **[Profile Settings Guide](./guides/PROFILE_SETTINGS_GUIDE.md)** - Edit profile & change password
- **[Scanner Debug Guide](./guides/SCANNER_DEBUG_GUIDE.md)** - QR code scanner debugging
- **[Ticket Organizer System](./guides/SISTEM_TICKET_ORGANIZER.md)** - Ticket management for organizers

### 🔌 [API Documentation](./api/)
API specifications and collections:
- **[API Documentation](./api/API_DOCUMENTATION.md)** - Complete API reference
- **[Postman Collection](./api/Event_Management_API.postman_collection.json)** - Import to Postman for testing

### ⚙️ [Setup & Configuration](./setup/)
Installation and configuration guides:
- **[Midtrans Payment Integration](./setup/MIDTRANS_PAYMENT_INTEGRATION.md)** - Payment gateway setup
- **[Ticket Categories Setup](./setup/setup-ticket-categories.md)** - Configure ticket types
- **[Test Analytics](./setup/test_analytics.md)** - Analytics testing guide

---

## 🚀 Quick Start

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run migrate
npm run seed
npm start
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 3. Access URLs
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3000/api
- **Admin Panel:** http://localhost:5173/admin

---

## 📋 Main Features

### 🎫 Event Management
- Create, edit, delete events
- Multiple ticket categories
- Event registration & payment
- QR code e-tickets

### 💰 Payment System
- Xendit integration (Midtrans)
- Multiple payment methods
- Invoice generation
- Payment tracking

### 📜 Certificate System
- Automatic certificate generation
- QR code verification
- Download as PDF
- Certificate templates

### 👥 User Roles
- **Admin** - Full system access
- **Event Organizer** - Create & manage events
- **Regular User** - Browse & register for events

### 🔐 Security
- JWT authentication
- Session timeout (admin only)
- Password hashing (bcrypt)
- Email verification

---

## 🗂️ Backend Documentation

See [backend/docs/](../backend/docs/) for:
- Bug fixes documentation
- Certificate testing guides
- Database seeding guides
- Ticket categories fixes

---

## 🗄️ Database

See [backend/database/](../backend/database/) for:
- **seeds/** - SQL seed data files
- **scripts/** - Database utility scripts
- **migrations/** - Sequelize migrations (in main backend folder)

---

## 🧪 Testing

### API Testing
Import the Postman collection from `api/Event_Management_API.postman_collection.json`

### Test Users
See backend seeder files for default test accounts:
- Admin: `admin@example.com`
- Event Organizer: Created via admin panel
- Regular User: Register via frontend

---

## 📞 Support

For issues or questions:
1. Check relevant guide in `docs/guides/`
2. Review API documentation in `docs/api/`
3. Check setup instructions in `docs/setup/`
4. Review backend documentation in `backend/docs/`

---

## 🔄 Last Updated
November 26, 2025

---

## ✅ Documentation Checklist

- [x] Admin features documented
- [x] Payment system documented
- [x] Certificate system documented
- [x] Profile management documented
- [x] Scanner/QR documented
- [x] API endpoints documented
- [x] Setup guides available
- [x] Database structure organized
- [x] Testing guides available

**Complete and professional documentation structure!** 📚✨
