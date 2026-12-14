-- Student Management REST API - MySQL Database Schema
-- Compatible with MySQL 8+ and MariaDB (XAMPP)

CREATE DATABASE IF NOT EXISTS `student_management_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `student_management_db`;

CREATE TABLE IF NOT EXISTS `students` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `student_code` VARCHAR(24) NOT NULL,
  `first_name` VARCHAR(80) NOT NULL,
  `last_name` VARCHAR(80) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(25) DEFAULT NULL,
  `department` VARCHAR(100) NOT NULL,
  `semester` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `gpa` DECIMAL(3,2) NOT NULL DEFAULT 0.00,
  `enrollment_status` ENUM('Active', 'On Leave', 'Graduated', 'Suspended') NOT NULL DEFAULT 'Active',
  `enrollment_date` DATE NOT NULL,
  `address` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_students_code` (`student_code`),
  UNIQUE KEY `uq_students_email` (`email`),
  KEY `idx_students_department` (`department`),
  KEY `idx_students_status` (`enrollment_status`),
  KEY `idx_students_semester` (`semester`),
  KEY `idx_students_name` (`last_name`, `first_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
