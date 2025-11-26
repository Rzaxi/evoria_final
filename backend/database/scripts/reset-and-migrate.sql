-- ================================================================
-- RESET AND MIGRATE DATABASE - FRESH START
-- ================================================================
-- Run this in MySQL command line or phpMyAdmin
-- Database: hi
-- Purpose: Drop all tables and prepare for fresh migration
-- ================================================================

USE hi;

-- 1. Drop SequelizeMeta (migration tracking table)
DROP TABLE IF EXISTS SequelizeMeta;

-- 2. Drop all existing tables (if any) in correct order
-- Drop tables with foreign keys first
DROP TABLE IF EXISTS CertificatesIssued;
DROP TABLE IF EXISTS DailyAttendances;
DROP TABLE IF EXISTS EventBookmarks;
DROP TABLE IF EXISTS Notifications;
DROP TABLE IF EXISTS Invoices;
DROP TABLE IF EXISTS EventRegistrations;
DROP TABLE IF EXISTS TicketCategories;
DROP TABLE IF EXISTS Payments;
DROP TABLE IF EXISTS PasswordResets;
DROP TABLE IF EXISTS Events;
DROP TABLE IF EXISTS Users;

-- 3. Verify database is clean
SHOW TABLES;

-- ================================================================
-- AFTER RUNNING THIS, GO BACK TO TERMINAL AND RUN:
-- cd backend
-- npx sequelize-cli db:migrate
-- ================================================================

-- Expected Result: Empty database ready for fresh migration
