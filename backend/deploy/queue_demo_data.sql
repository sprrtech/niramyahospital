-- ============================================================
-- Queue display demo data
-- 1. Adds the queue columns / index / SP if they are missing
--    (same as create-table-scripts/queue-migration.sql, but safe to re-run).
-- 2. Loads a demo queue for TODAY for the first 3 active doctors.
--
-- Safe to run again any day: it removes yesterday's demo rows
-- (Remarks = 'QUEUE_DEMO', patients 'QD...') and recreates them for today.
-- Real appointments and patients are not touched.
-- ============================================================

-- ---------- 1. Queue migration (idempotent) ----------
SET @col := (SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'appointments' AND COLUMN_NAME = 'QueueNumber');
SET @sql := IF(@col = 0,
  'ALTER TABLE appointments ADD COLUMN QueueNumber INT NULL COMMENT ''Auto-assigned daily queue number per doctor''',
  'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @col := (SELECT COUNT(*) FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'appointments' AND COLUMN_NAME = 'QueueStatus');
SET @sql := IF(@col = 0,
  'ALTER TABLE appointments ADD COLUMN QueueStatus VARCHAR(20) NOT NULL DEFAULT ''Waiting'' COMMENT ''Waiting | Called | InConsultation | Done | Skipped | Cancelled''',
  'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

SET @idx := (SELECT COUNT(*) FROM information_schema.STATISTICS
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'appointments' AND INDEX_NAME = 'idx_appointments_queue');
SET @sql := IF(@idx = 0,
  'CREATE INDEX idx_appointments_queue ON appointments (PrefferedDoctorID, AppointmentDate, QueueStatus)',
  'SELECT 1');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

-- Booking SP that assigns QueueNumber (same 7 params the app already sends)
DROP PROCEDURE IF EXISTS SP_BookAppointment;
DELIMITER $$
CREATE PROCEDURE SP_BookAppointment(
    IN p_PatientID       INT,
    IN p_PrefferedDoctorID INT,
    IN p_DepartmentID    INT,
    IN p_AppointmentDateTime DATETIME,
    IN p_ReasonForVisit  VARCHAR(255),
    IN p_Remarks         TEXT,
    IN p_IsEmergency     BOOLEAN
)
BEGIN
    DECLARE v_QueueNumber INT DEFAULT 1;

    SELECT COALESCE(MAX(QueueNumber), 0) + 1
    INTO v_QueueNumber
    FROM appointments
    WHERE PrefferedDoctorID = p_PrefferedDoctorID
      AND DATE(AppointmentDate) = DATE(p_AppointmentDateTime);

    IF p_IsEmergency THEN
        UPDATE appointments
        SET QueueNumber = QueueNumber + 1
        WHERE PrefferedDoctorID = p_PrefferedDoctorID
          AND DATE(AppointmentDate) = DATE(p_AppointmentDateTime)
          AND QueueStatus IN ('Waiting', 'Called');
        SET v_QueueNumber = 1;
    END IF;

    INSERT INTO appointments (
        PatientID, DepartmentID, PrefferedDoctorID, AppointmentDate,
        ReasonForVisit, Remarks, StatusAtDoctor, StatusAtLab,
        IsEmergency, QueueNumber, QueueStatus
    ) VALUES (
        p_PatientID, p_DepartmentID, p_PrefferedDoctorID, p_AppointmentDateTime,
        p_ReasonForVisit, p_Remarks, 'New', 'New',
        p_IsEmergency, v_QueueNumber, 'Waiting'
    );

    SELECT LAST_INSERT_ID() AS AppointmentID, v_QueueNumber AS QueueNumber;
END $$
DELIMITER ;

-- ---------- 2. Clear previous demo rows ----------
DELETE FROM appointments WHERE Remarks = 'QUEUE_DEMO';
DELETE FROM patients WHERE PatientID LIKE 'QD%';

-- ---------- 3. Demo patients ----------
INSERT INTO patients (PatientID, Name, Mobile, RegistrationFor, Gender, Age, CurrentAddress, BloodGroup, PaymentMethod) VALUES
('QD001', 'Rohit Singh',     '9900100001', 'Self', 'Male',   38, 'Lajpat Nagar, New Delhi', 'B+',  'Cash'),
('QD002', 'Kavita Joshi',    '9900100002', 'Self', 'Female', 45, 'Andheri, Mumbai',         'O+',  'UPI'),
('QD003', 'Manoj Yadav',     '9900100003', 'Self', 'Male',   61, 'Gomti Nagar, Lucknow',    'A+',  'Cash'),
('QD004', 'Pooja Reddy',     '9900100004', 'Self', 'Female', 29, 'Kukatpally, Hyderabad',   'AB+', 'Card'),
('QD005', 'Arjun Malhotra',  '9900100005', 'Self', 'Male',   33, 'Sector 22, Chandigarh',   'O-',  'UPI'),
('QD006', 'Neha Gupta',      '9900100006', 'Self', 'Female', 26, 'Vaishali Nagar, Jaipur',  'B-',  'Cash'),
('QD007', 'Vikram Rao',      '9900100007', 'Self', 'Male',   57, 'Jayanagar, Bengaluru',    'A-',  'Card'),
('QD008', 'Sunita Devi',     '9900100008', 'Self', 'Female', 49, 'Boring Road, Patna',      'O+',  'Cash'),
('QD009', 'Aarav Kapoor',    '9900100009', 'Self', 'Male',    7, 'Model Town, Ludhiana',    'B+',  'UPI'),
('QD010', 'Meera Pillai',    '9900100010', 'Self', 'Female', 36, 'Kakkanad, Kochi',         'A+',  'Card'),
('QD011', 'Imran Khan',      '9900100011', 'Self', 'Male',   42, 'Civil Lines, Kanpur',     'AB-', 'Cash'),
('QD012', 'Lakshmi Iyer',    '9900100012', 'Self', 'Female', 68, 'Mylapore, Chennai',       'O+',  'UPI');

-- ---------- 4. Pick 3 active doctors + their departments ----------
SET @d1 := (SELECT DoctorID FROM doctors WHERE Active = 1 ORDER BY DoctorID LIMIT 0, 1);
SET @d2 := (SELECT DoctorID FROM doctors WHERE Active = 1 ORDER BY DoctorID LIMIT 1, 1);
SET @d3 := (SELECT DoctorID FROM doctors WHERE Active = 1 ORDER BY DoctorID LIMIT 2, 1);

SET @dep1 := COALESCE((SELECT dp.DepartmentID FROM departments dp JOIN doctors d ON d.Departments = dp.DepartmentName WHERE d.DoctorID = @d1 LIMIT 1),
                      (SELECT DepartmentID FROM departments ORDER BY DepartmentID LIMIT 1));
SET @dep2 := COALESCE((SELECT dp.DepartmentID FROM departments dp JOIN doctors d ON d.Departments = dp.DepartmentName WHERE d.DoctorID = @d2 LIMIT 1), @dep1);
SET @dep3 := COALESCE((SELECT dp.DepartmentID FROM departments dp JOIN doctors d ON d.Departments = dp.DepartmentName WHERE d.DoctorID = @d3 LIMIT 1), @dep1);

-- ---------- 5. Today's queue ----------
INSERT INTO appointments
  (PatientID, DepartmentID, PrefferedDoctorID, AppointmentDate, ReasonForVisit, Remarks,
   StatusAtDoctor, StatusAtLab, IsEmergency, QueueNumber, QueueStatus)
SELECT p.ID, q.dep, q.doc, CURDATE() + INTERVAL q.mins MINUTE, q.reason, 'QUEUE_DEMO',
       'New', 'New', q.emg, q.qno, q.status
FROM (
  -- Doctor 1
  SELECT 'QD001' code, @d1 doc, @dep1 dep, 1 qno, 'Done'           status, 0 emg, 540 mins, 'Fever and cough'        reason UNION ALL
  SELECT 'QD002',      @d1,     @dep1,     2,     'InConsultation',        0,     555,      'Diabetes follow-up'            UNION ALL
  SELECT 'QD003',      @d1,     @dep1,     3,     'Called',                0,     570,      'High blood pressure'           UNION ALL
  SELECT 'QD004',      @d1,     @dep1,     4,     'Waiting',               0,     585,      'Stomach pain'                  UNION ALL
  SELECT 'QD005',      @d1,     @dep1,     5,     'Waiting',               0,     600,      'Headache'                      UNION ALL
  -- Doctor 2
  SELECT 'QD006',      @d2,     @dep2,     1,     'Done',                  0,     540,      'Back pain'                     UNION ALL
  SELECT 'QD007',      @d2,     @dep2,     2,     'InConsultation',        0,     560,      'Knee pain'                     UNION ALL
  SELECT 'QD008',      @d2,     @dep2,     3,     'Waiting',               1,     575,      'Fall injury - wrist'           UNION ALL
  SELECT 'QD009',      @d2,     @dep2,     4,     'Waiting',               0,     590,      'Shoulder stiffness'            UNION ALL
  -- Doctor 3
  SELECT 'QD010',      @d3,     @dep3,     1,     'InConsultation',        0,     545,      'Routine checkup'               UNION ALL
  SELECT 'QD011',      @d3,     @dep3,     2,     'Called',                0,     565,      'Chest discomfort'              UNION ALL
  SELECT 'QD012',      @d3,     @dep3,     3,     'Waiting',               0,     580,      'Breathlessness'
) q
JOIN patients p ON p.PatientID = q.code
WHERE q.doc IS NOT NULL;

-- ---------- 6. Result ----------
SELECT d.Name AS Doctor, COUNT(*) AS DemoPatientsToday
FROM appointments a JOIN doctors d ON d.DoctorID = a.PrefferedDoctorID
WHERE a.Remarks = 'QUEUE_DEMO' AND DATE(a.AppointmentDate) = CURDATE()
GROUP BY d.Name;
