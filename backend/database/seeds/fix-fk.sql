-- Fix invoices foreign key constraint
-- Run this in MySQL Workbench or command line

USE event_db;

-- 1. Delete orphan registration (ID 189 yang error tadi)
DELETE FROM eventregistrations WHERE id = 189;

-- 2. Drop incorrect foreign key
ALTER TABLE invoices DROP FOREIGN KEY invoices_ibfk_11;

-- 3. Add correct foreign key
ALTER TABLE invoices
ADD CONSTRAINT invoices_registration_id_fk
FOREIGN KEY (registration_id) 
REFERENCES eventregistrations(id)
ON DELETE CASCADE
ON UPDATE CASCADE;

-- Verify
SHOW CREATE TABLE invoices;
