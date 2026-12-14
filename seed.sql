-- Sample seed records for Student Management REST API
-- Uses INSERT IGNORE so re-running never fails on duplicate unique keys

USE `student_management_db`;

INSERT IGNORE INTO `students`
  (`student_code`, `first_name`, `last_name`, `email`, `phone`, `department`, `semester`, `gpa`, `enrollment_status`, `enrollment_date`, `address`)
VALUES
  ('STU-2026-001', 'Aarav', 'Sharma', 'aarav.sharma@university.edu', '+91 98765 43210', 'Computer Science', 6, 3.88, 'Active', '2024-08-15', 'Bengaluru, Karnataka'),
  ('STU-2026-002', 'Maya', 'Lin', 'maya.lin@university.edu', '+1 415 555 0142', 'Data Science', 4, 3.94, 'Active', '2025-01-12', 'San Francisco, CA'),
  ('STU-2026-003', 'Liam', 'OConnor', 'liam.oconnor@university.edu', '+1 617 555 0198', 'Cybersecurity', 8, 3.71, 'Graduated', '2022-09-01', 'Boston, MA'),
  ('STU-2026-004', 'Priya', 'Patel', 'priya.patel@university.edu', '+91 98201 11223', 'Computer Science', 5, 3.65, 'Active', '2024-08-15', 'Mumbai, Maharashtra'),
  ('STU-2026-005', 'Noah', 'Martinez', 'noah.martinez@university.edu', '+1 512 555 0175', 'Electronics Engineering', 3, 3.42, 'Active', '2025-08-20', 'Austin, TX'),
  ('STU-2026-006', 'Sofia', 'Rossi', 'sofia.rossi@university.edu', '+1 212 555 0164', 'Business Analytics', 6, 3.79, 'On Leave', '2024-01-18', 'New York, NY'),
  ('STU-2026-007', 'Ethan', 'Kim', 'ethan.kim@university.edu', '+1 206 555 0133', 'Data Science', 7, 3.85, 'Active', '2023-09-05', 'Seattle, WA'),
  ('STU-2026-008', 'Zara', 'Al-Mansoor', 'zara.almansoor@university.edu', '+1 312 555 0189', 'Mechanical Engineering', 4, 3.28, 'Active', '2025-01-14', 'Chicago, IL'),
  ('STU-2026-009', 'Rohan', 'Verma', 'rohan.verma@university.edu', '+91 99100 55442', 'Cybersecurity', 2, 3.55, 'Active', '2026-01-10', 'New Delhi, Delhi'),
  ('STU-2026-010', 'Elena', 'Petrova', 'elena.petrova@university.edu', '+1 303 555 0117', 'Electronics Engineering', 8, 3.91, 'Graduated', '2022-09-01', 'Denver, CO');
