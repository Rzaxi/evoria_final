# 🎯 Event Management System

> **Professional Event Management Platform** - Complete solution for event creation, registration, payment processing, and certificate generation.

## 📖 Quick Links

- **[📚 Documentation](./docs/)** - Complete documentation hub
- **[📁 Project Structure](./PROJECT_STRUCTURE.md)** - Detailed folder organization
- **[🔌 API Documentation](./docs/api/API_DOCUMENTATION.md)** - API reference
- **[⚙️ Setup Guide](./docs/setup/)** - Installation & configuration

---

## 🎯 Overview

**Event Management System** adalah platform full-stack modern untuk manajemen event dengan fitur lengkap:

### ✨ Key Features:
- 🎫 **Event Management** - Create, edit, and manage events
- 💰 **Payment Integration** - Xendit/Midtrans payment gateway
- 📜 **Certificate System** - Auto-generate certificates with QR verification
- 🎟️ **E-Ticket** - QR code tickets with scanner
- 📊 **Analytics Dashboard** - Real-time statistics and reports
- 👥 **Multi-Role System** - Admin, Organizer, User roles
- 🔒 **Secure Authentication** - JWT with session management

---

## 🛠️ TEKNOLOGI & TOOLS YANG DIGUNAKAN

### **Backend Technologies:**
| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | Latest | Server-side JavaScript runtime |
| **Express.js** | ^4.16.1 | Web application framework |
| **MySQL** | Latest | Relational database |
| **Sequelize** | ^6.37.7 | Object-Relational Mapping (ORM) |
| **JWT** | ^9.0.2 | JSON Web Token authentication |
| **Bcrypt.js** | ^2.4.3 | Password hashing |
| **Nodemailer** | ^6.9.8 | Email service integration |
| **Multer** | ^1.4.5 | File upload handling |
| **XLSX** | ^0.18.5 | Excel file generation |
| **Express-Validator** | ^7.0.1 | Input validation |
| **CORS** | ^2.8.5 | Cross-Origin Resource Sharing |
| **Dotenv** | ^17.2.1 | Environment variables |

### **Frontend Technologies:**
| Technology | Version | Purpose |
|------------|---------|---------|
| **React.js** | ^18.2.0 | Frontend JavaScript library |
| **Vite** | ^5.2.0 | Build tool and dev server |
| **React Router** | ^6.24.0 | Client-side routing |
| **Axios** | ^1.7.2 | HTTP client |
| **Tailwind CSS** | ^3.4.17 | Utility-first CSS framework |
| **Chart.js** | ^4.4.3 | Data visualization |
| **React Hook Form** | ^7.62.0 | Form handling |
| **React Toastify** | ^10.0.5 | Toast notifications |
| **Lucide React** | ^0.400.0 | Icon library |
| **React Scroll** | ^1.9.3 | Smooth scrolling |

### **Development Tools:**
- **ESLint** - Code linting
- **Nodemon** - Auto-restart development server
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS vendor prefixes

### **Database:**
- **MySQL Server** - Primary database
- **Sequelize Migrations** - Database schema management

### **Security & Authentication:**
- **JWT (JSON Web Tokens)** - Stateless authentication
- **Bcrypt** - Password hashing with salt
- **Express Session** - Session management
- **CORS** - Cross-origin security
- **Input Validation** - SQL injection prevention

---

## ⭐ FITUR UTAMA SISTEM

### **👥 FITUR UNTUK PESERTA:**

#### 🔐 **Authentication & Security**
- ✅ **Registrasi Akun** dengan validasi email
- ✅ **Verifikasi Email** wajib sebelum login
- ✅ **Login/Logout** dengan JWT authentication
- ✅ **Reset Password** via email
- ✅ **Session Timeout** otomatis (5 menit inactivity)

#### 📅 **Event Management**
- ✅ **Browse Events** dengan search dan filter
- ✅ **Pagination** untuk performa optimal
- ✅ **Event Details** lengkap dengan flyer
- ✅ **Event Registration** satu klik
- ✅ **Event History** riwayat keikutsertaan

#### 📧 **Digital Attendance System**
- ✅ **Token Absensi** 10 digit via email
- ✅ **QR Code Integration** (future enhancement)
- ✅ **Real-time Attendance** tracking
- ✅ **Attendance Verification** otomatis

#### 📱 **User Experience**
- ✅ **Responsive Design** mobile-friendly
- ✅ **Modern UI/UX** dengan Tailwind CSS
- ✅ **Toast Notifications** real-time feedback
- ✅ **Loading States** smooth user experience

### **👨‍💼 FITUR UNTUK ADMIN:**

#### 📊 **Dashboard & Analytics**
- ✅ **Statistics Dashboard** dengan charts
- ✅ **Event Analytics** participation rates
- ✅ **User Management** overview
- ✅ **Real-time Data** updates

#### 🎪 **Event Management (CRUD)**
- ✅ **Create Events** dengan flyer upload
- ✅ **Edit Events** real-time updates
- ✅ **Delete Events** dengan confirmation
- ✅ **Event Status** management

#### 📈 **Reporting & Export**
- ✅ **Excel Export** event data
- ✅ **Participant Lists** per event
- ✅ **Attendance Reports** detailed analytics
- ✅ **Custom Date Ranges** filtering

#### 👥 **User Management**
- ✅ **User Roles** (Admin/Peserta)
- ✅ **User Verification** status
- ✅ **Bulk Operations** efficiency tools

---

## 🏗️ ARSITEKTUR SISTEM

### **Frontend Architecture:**
```
React App (SPA)
├── Components (Reusable UI)
├── Pages (Route Components)
├── Services (API Calls)
├── Hooks (Custom React Hooks)
├── Utils (Helper Functions)
└── Context (State Management)
```

### **Backend Architecture:**
```
Express.js Server
├── Controllers (Business Logic)
├── Models (Database Schema)
├── Routes (API Endpoints)
├── Middleware (Auth, Validation)
├── Utils (Helper Functions)
└── Config (Database, Email)
```

### **Database Schema:**
- **Users** - User accounts and profiles
- **Events** - Event information and metadata
- **Event_Registrations** - User-Event relationships
- **Password_Resets** - Password reset tokens

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- MySQL (v8+)
- npm or yarn

### Installation

#### 1. Clone & Install
```bash
# Clone repository
git clone <repo-url>
cd ujikom_event

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

#### 2. Configuration
```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your database credentials and API keys

# Database
# Create MySQL database: event_db
npm run migrate
npm run seed
```

#### 3. Run Application
```bash
# Terminal 1 - Backend (http://localhost:3000)
cd backend
npm start

# Terminal 2 - Frontend (http://localhost:5173)
cd frontend
npm run dev
```

### � Detailed Setup
For detailed installation instructions, see:
- **[Setup Guides](./docs/setup/)** - Complete setup documentation
- **[Payment Integration](./docs/setup/MIDTRANS_PAYMENT_INTEGRATION.md)** - Payment gateway setup
- **[Database Setup](./backend/docs/QUICK-START-SEED.md)** - Database seeding guide

---

## 📁 Project Structure

```
ujikom_event/
├── 📚 docs/              # Documentation hub
├── 🔧 backend/           # Node.js + Express API
├── 🎨 frontend/          # React + Vite app
└── 📄 README.md          # This file
```

**For complete structure:** See **[PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)**

---

## 🔒 Security

### Authentication
- ✅ JWT-based authentication
- ✅ Bcrypt password hashing (saltRounds: 12)
- ✅ Email verification required
- ✅ Session timeout (admin: 5 min)
- ✅ Secure password reset flow

### Environment Security
**⚠️ NEVER commit:**
- `.env` files
- `uploads/` folder
- Database credentials
- API keys

---

## 📚 Documentation

All documentation has been organized for easy access:

### 📖 User Guides
- [Admin Session Timeout](./docs/guides/ADMIN_SESSION_TIMEOUT_GUIDE.md)
- [Certificate Management](./docs/guides/CERTIFICATE-MANAGEMENT-DONE.md)
- [Payment System](./docs/guides/PAYMENT_DYNAMIC_SETUP.md)
- [Profile Settings](./docs/guides/PROFILE_SETTINGS_GUIDE.md)
- [QR Scanner](./docs/guides/SCANNER_DEBUG_GUIDE.md)

### 🔌 API Reference
- [Complete API Docs](./docs/api/API_DOCUMENTATION.md)
- [Postman Collection](./docs/api/Event_Management_API.postman_collection.json)

### ⚙️ Setup & Config
- [Payment Integration](./docs/setup/MIDTRANS_PAYMENT_INTEGRATION.md)
- [Ticket Categories](./docs/setup/setup-ticket-categories.md)

---

## 🎯 User Roles

| Role | Capabilities |
|------|-------------|
| **Admin** | Full system access, analytics, user management |
| **Event Organizer** | Create/manage events, view analytics, finance tracking |
| **Regular User** | Browse events, register, view certificates |

---

## 💻 Tech Stack

**Frontend:** React 18, Vite, TailwindCSS, Axios, React Router  
**Backend:** Node.js, Express, Sequelize, MySQL  
**Payment:** Xendit/Midtrans  
**Others:** JWT, Bcrypt, Nodemailer, QRCode, PDFKit

---

## 📞 Support

- 📚 Check [Documentation](./docs/)
- 🔌 Review [API Docs](./docs/api/)
- ⚙️ See [Setup Guides](./docs/setup/)
- 📁 View [Project Structure](./PROJECT_STRUCTURE.md)

---

## 📄 License

This project is for educational purposes (Ujian Kompetensi Keahlian).

---

**Last Updated:** November 26, 2025  
**Version:** 2.0 - Professional Structure ✨
