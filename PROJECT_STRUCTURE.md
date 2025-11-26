# 📁 Project Structure - Event Management System

Clean and professional folder organization.

---

## 🏗️ Root Directory Structure

```
ujikom_event/
├── 📚 docs/                           # All documentation
│   ├── guides/                        # Feature guides & tutorials
│   ├── api/                           # API documentation
│   ├── setup/                         # Setup & configuration
│   └── README.md                      # Documentation index
│
├── 🔧 backend/                        # Backend application
│   ├── bin/                           # Server startup scripts
│   ├── config/                        # Configuration files
│   ├── controllers/                   # Business logic
│   ├── middleware/                    # Express middleware
│   ├── migrations/                    # Sequelize migrations
│   ├── models/                        # Sequelize models
│   ├── routes/                        # API routes
│   ├── seeders/                       # Database seeders
│   ├── utils/                         # Utility functions
│   ├── views/                         # Email templates
│   ├── public/                        # Static assets
│   ├── uploads/                       # File uploads (certificates, flyers)
│   ├── database/                      # Database related files
│   │   ├── seeds/                     # SQL seed files
│   │   └── scripts/                   # Database utility scripts
│   ├── docs/                          # Backend-specific documentation
│   ├── .env                           # Environment variables (DO NOT COMMIT)
│   ├── .env.example                   # Environment template
│   ├── app.js                         # Express app setup
│   └── package.json                   # Dependencies
│
├── 🎨 frontend/                       # Frontend application (React + Vite)
│   ├── public/                        # Public assets
│   ├── src/                           # Source code
│   │   ├── assets/                    # Images, fonts, etc
│   │   ├── components/                # React components
│   │   │   ├── common/                # Shared components
│   │   │   ├── layout/                # Layout components (Header, Footer)
│   │   │   ├── settings/              # Settings components
│   │   │   └── ...                    # Feature-specific components
│   │   ├── pages/                     # Page components
│   │   │   ├── admin/                 # Admin pages
│   │   │   ├── organizer/             # Event organizer pages
│   │   │   ├── user/                  # User pages
│   │   │   └── ...                    # Public pages
│   │   ├── services/                  # API services
│   │   ├── utils/                     # Utility functions
│   │   ├── App.jsx                    # Main app component
│   │   └── main.jsx                   # Entry point
│   ├── index.html                     # HTML template
│   ├── package.json                   # Dependencies
│   ├── tailwind.config.js             # Tailwind configuration
│   └── vite.config.js                 # Vite configuration
│
├── 📄 README.md                       # Project overview
├── 📝 PROJECT_STRUCTURE.md            # This file
└── .gitignore                         # Git ignore rules
```

---

## 📚 Documentation Organization

### `/docs/guides/` - User Guides
Feature-specific documentation for users and developers:
- Admin session management
- Certificate system
- Payment integration
- Profile management
- QR scanner
- Ticket management

### `/docs/api/` - API Reference
API specifications and testing collections:
- Complete API documentation
- Postman collection for testing
- Request/response examples

### `/docs/setup/` - Setup Guides
Installation and configuration:
- Payment gateway setup
- Initial configuration
- Testing guides
- Environment setup

---

## 🔧 Backend Organization

### Core Application Files
```
backend/
├── app.js                  # Express app configuration
├── .env                    # Environment variables (gitignored)
├── .env.example            # Template for .env
└── package.json            # Dependencies & scripts
```

### Application Logic
```
backend/
├── controllers/            # Business logic for each feature
│   ├── authController.js
│   ├── eventController.js
│   ├── paymentController.js
│   ├── certificateController.js
│   └── ...
│
├── routes/                 # API route definitions
│   ├── api.js
│   ├── admin.js
│   ├── organizer.js
│   └── ...
│
├── middleware/             # Express middleware
│   ├── auth.js             # Authentication
│   ├── upload.js           # File upload
│   └── ...
│
└── models/                 # Sequelize ORM models
    ├── user.js
    ├── event.js
    ├── payment.js
    └── ...
```

### Database Management
```
backend/
├── migrations/             # Sequelize migrations (version control for DB)
├── seeders/                # Sequelize seeders (sample data)
│
└── database/
    ├── seeds/              # Raw SQL seed files
    └── scripts/            # Database utility scripts
```

### Support Files
```
backend/
├── utils/                  # Utility functions
│   ├── emailService.js
│   ├── pdfGenerator.js
│   └── ...
│
├── views/                  # Email templates (EJS)
│   ├── verification-email.ejs
│   └── ...
│
├── docs/                   # Backend-specific documentation
│   ├── BUG-FIXES-ORGANIZER.md
│   ├── CARA-TEST-CERTIFICATE.md
│   └── ...
│
├── public/                 # Static files served by Express
│   └── uploads/
│
└── uploads/                # User-uploaded files
    ├── flyers/
    ├── certificates/
    └── ...
```

---

## 🎨 Frontend Organization

### Core Application
```
frontend/src/
├── App.jsx                 # Main app with routing
├── main.jsx                # Entry point
└── index.css               # Global styles
```

### Components Structure
```
frontend/src/components/
├── common/                 # Reusable components
│   ├── SessionManager.jsx
│   ├── ProfileCompletionPopup.jsx
│   └── ...
│
├── layout/                 # Layout components
│   ├── Header.jsx
│   ├── Footer.jsx
│   └── Sidebar.jsx
│
├── settings/               # Settings-related components
│   ├── EditProfile.jsx
│   ├── PasswordSettings.jsx
│   └── ...
│
└── [feature]/              # Feature-specific components
    ├── EventCard.jsx
    ├── PaymentForm.jsx
    └── ...
```

### Pages Structure
```
frontend/src/pages/
├── admin/                  # Admin dashboard pages
│   ├── Dashboard.jsx
│   ├── EventManagement.jsx
│   ├── PaymentManagement.jsx
│   └── ...
│
├── organizer/              # Event organizer pages
│   ├── EODashboard.jsx
│   ├── EOEvents.jsx
│   ├── EOFinance.jsx
│   └── ...
│
├── user/                   # Regular user pages
│   ├── ProfileSettings.jsx
│   ├── MyCertificates.jsx
│   └── ...
│
└── [public]/               # Public pages
    ├── Home.jsx
    ├── Login.jsx
    ├── Register.jsx
    └── ...
```

### Services & Utils
```
frontend/src/
├── services/               # API integration
│   ├── api.js              # Axios configuration & API calls
│   └── ...
│
└── utils/                  # Utility functions
    ├── dateFormatter.js
    ├── currencyFormatter.js
    └── ...
```

---

## 🗄️ Database Files Organization

### Sequelize (Primary)
```
backend/
├── migrations/             # Database schema changes (version control)
│   ├── 20241001-create-users.js
│   ├── 20241002-create-events.js
│   └── ...
│
└── seeders/                # Sample data for development
    ├── 20241001-demo-users.js
    ├── 20241002-demo-events.js
    └── ...
```

### Raw SQL (Additional)
```
backend/database/
├── seeds/                  # Raw SQL seed files
│   ├── seed-hero-events.sql
│   ├── test-certificate-data.sql
│   └── ...
│
└── scripts/                # Database utility scripts
    ├── check-tables.js
    └── fix-database.js
```

---

## 📦 Configuration Files

### Backend
- `.env` - Environment variables (database, API keys, secrets)
- `.env.example` - Template for environment setup
- `package.json` - Dependencies and npm scripts

### Frontend
- `vite.config.js` - Vite build configuration
- `tailwind.config.js` - Tailwind CSS configuration
- `postcss.config.js` - PostCSS configuration
- `eslint.config.js` - ESLint rules
- `package.json` - Dependencies and npm scripts

### Root
- `.gitignore` - Files to exclude from Git
- `README.md` - Project overview
- `PROJECT_STRUCTURE.md` - This file

---

## 🚫 Files to Ignore (.gitignore)

```
# Dependencies
node_modules/
package-lock.json (sometimes)

# Environment
.env

# Build outputs
dist/
build/

# Uploads
uploads/
public/uploads/

# Logs
*.log

# OS files
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
```

---

## 📝 Naming Conventions

### Files
- **Components:** PascalCase (e.g., `EventCard.jsx`)
- **Utils/Services:** camelCase (e.g., `emailService.js`)
- **Pages:** PascalCase (e.g., `Dashboard.jsx`)
- **Controllers:** camelCase (e.g., `eventController.js`)
- **Models:** camelCase (e.g., `user.js`)

### Folders
- **Plural for collections:** `components/`, `pages/`, `utils/`
- **Singular for single purpose:** `config/`, `middleware/`
- **Lowercase with hyphens:** `my-feature/` (if needed)

---

## ✅ Best Practices

### File Organization
- ✅ Group by feature when appropriate
- ✅ Keep related files together
- ✅ Use clear, descriptive names
- ✅ Separate concerns (components, logic, styles)

### Code Organization
- ✅ One component per file
- ✅ Keep files under 300 lines
- ✅ Use index.js for exports (if needed)
- ✅ Consistent import ordering

### Documentation
- ✅ README in each major folder
- ✅ Inline comments for complex logic
- ✅ API documentation up to date
- ✅ Keep guides current with features

---

## 🔄 Migration Notes

### Recent Changes (Nov 26, 2025)
✅ **Organized Documentation:**
- Moved all markdown files to `/docs/`
- Created `/docs/guides/`, `/docs/api/`, `/docs/setup/`
- Added comprehensive README in docs folder

✅ **Backend Cleanup:**
- Created `/backend/database/` for SQL files
- Moved seed files to `/backend/database/seeds/`
- Moved scripts to `/backend/database/scripts/`
- Created `/backend/docs/` for backend documentation

✅ **Professional Structure:**
- Clear separation of concerns
- Easy to navigate
- Scalable organization
- Industry-standard layout

---

## 📊 Statistics

### Project Size
- **Backend Files:** ~93 files
- **Frontend Files:** ~116 files
- **Documentation:** 15+ guides
- **Database Migrations:** 26+ migrations

### Tech Stack
- **Backend:** Node.js, Express, Sequelize, MySQL
- **Frontend:** React, Vite, TailwindCSS
- **Database:** MySQL
- **Payment:** Xendit/Midtrans
- **Email:** Nodemailer
- **QR Code:** qrcode library
- **PDF:** pdfkit

---

**Last Updated:** November 26, 2025
**Project Structure Version:** 2.0 - Professional & Clean ✨
