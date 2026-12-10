-- ============================================================
-- Dashboard demo data (13 months of history)
--
-- Fills every dashboard chart with realistic demo history:
--   * 1,800 demo patients        (PatientID 'DMO00001'...)
--   * ~6,000 past OPD visits      (appointments.Remarks = 'DASH_DEMO')
--   * one payment per visit       (patient_payments for those visits)
--   * ~400 IPD admissions         (ipd_patients for demo patients)
--
-- Safe to run again: it first removes its own previous demo rows.
-- It never touches today's appointments (the queue demo) or real records.
-- To remove everything it added, run only section 1.
-- ============================================================

-- ---------- 1. Remove previous dashboard demo rows ----------
DELETE FROM patient_payments
 WHERE AppointmentID IN (SELECT AppointmentID FROM (SELECT AppointmentID FROM appointments WHERE Remarks = 'DASH_DEMO') x);
DELETE FROM appointments WHERE Remarks = 'DASH_DEMO';
DELETE FROM ipd_patients
 WHERE PatientID IN (SELECT ID FROM (SELECT ID FROM patients WHERE PatientID LIKE 'DMO%') x);
DELETE FROM patients WHERE PatientID LIKE 'DMO%';

-- ---------- 2. Helper tables (dropped at the end) ----------
DROP TABLE IF EXISTS zz_demo_digit, zz_demo_seq, zz_demo_month, zz_demo_doc, zz_demo_pat;

CREATE TABLE zz_demo_digit (d INT PRIMARY KEY);
INSERT INTO zz_demo_digit VALUES (0),(1),(2),(3),(4),(5),(6),(7),(8),(9);

CREATE TABLE zz_demo_seq (n INT PRIMARY KEY);
INSERT INTO zz_demo_seq
SELECT a.d + b.d * 10 + c.d * 100 + e.d * 1000 + 1
  FROM zz_demo_digit a, zz_demo_digit b, zz_demo_digit c, zz_demo_digit e
 WHERE a.d + b.d * 10 + c.d * 100 + e.d * 1000 + 1 <= 2000;

-- Visits and admissions per month (m = months ago). The current month is
-- scaled to the days elapsed and never includes today.
CREATE TABLE zz_demo_month (m INT PRIMARY KEY, opd INT, ipd INT);
INSERT INTO zz_demo_month VALUES
 (12, 300, 24), (11, 420, 30), (10, 760, 48), (9, 560, 41), (8, 540, 37), (7, 580, 39),
 (6, 450, 33), (5, 380, 28), (4, 350, 26), (3, 330, 25), (2, 310, 22), (1, 640, 44),
 (0, ROUND(420 * (DAY(CURDATE()) - 1) / 30), ROUND(30 * (DAY(CURDATE()) - 1) / 30));

-- ---------- 3. Demo patients ----------
INSERT INTO patients (PatientID, Name, Mobile, RegistrationFor, Gender, Age, CurrentAddress, BloodGroup, PaymentMethod)
SELECT
  CONCAT('DMO', LPAD(s.n, 5, '0')),
  CONCAT(
    IF(MOD(s.n * 7, 100) < 52,
       ELT(1 + MOD(s.n * 13, 20), 'Priya','Anjali','Kavita','Sunita','Neha','Pooja','Meera','Lakshmi','Rekha','Asha',
                                  'Divya','Shalini','Nisha','Ritu','Sneha','Fatima','Geeta','Sana','Komal','Swati'),
       ELT(1 + MOD(s.n * 17, 20), 'Rahul','Amit','Suresh','Rajesh','Vikram','Arjun','Manoj','Rohit','Sanjay','Imran',
                                  'Deepak','Anil','Vijay','Karan','Ravi','Ajay','Nitin','Harish','Mohit','Aakash')),
    ' ',
    ELT(1 + MOD(s.n * 11, 24), 'Sharma','Verma','Gupta','Singh','Yadav','Khan','Patel','Mishra','Agarwal','Saxena',
                               'Srivastava','Pandey','Tiwari','Chauhan','Rastogi','Kapoor','Mehta','Joshi','Rawat','Siddiqui',
                               'Malik','Dubey','Shukla','Bansal')),
  CONCAT('9', LPAD(MOD(s.n * 7919 + 1234567, 1000000000), 9, '0')),
  'Self',
  CASE
    WHEN MOD(s.n * 7, 100) < 52 THEN 'Female'
    WHEN MOD(s.n * 7, 100) < 96 THEN 'Male'
    WHEN MOD(s.n * 7, 100) < 99 THEN NULL
    ELSE 'Transgender'
  END,
  IF(MOD(s.n, 9) = 0, 1 + MOD(s.n * 3, 14), 15 + MOD(s.n * 37, 70)),
  ELT(1 + MOD(s.n * 3, 12), 'Aonla, Bareilly','Civil Lines, Bareilly','Rajendra Nagar, Bareilly','Badaun','Shahjahanpur',
                            'Pilibhit','Rampur','Moradabad','Izzatnagar, Bareilly','Faridpur','Bisalpur','Nawabganj'),
  ELT(1 + MOD(s.n, 8), 'A+','B+','O+','AB+','A-','B-','O-','AB-'),
  ELT(1 + MOD(s.n, 3), 'Cash','UPI','Card')
FROM zz_demo_seq s
WHERE s.n <= 1800;

CREATE TABLE zz_demo_pat (idx INT PRIMARY KEY, ID INT);
INSERT INTO zz_demo_pat
SELECT CAST(SUBSTRING(PatientID, 4) AS UNSIGNED), ID FROM patients WHERE PatientID LIKE 'DMO%';

-- ---------- 4. Doctors (existing active doctors, ranked) ----------
CREATE TABLE zz_demo_doc (r INT PRIMARY KEY, DoctorID INT, DepartmentID INT);
INSERT INTO zz_demo_doc
SELECT ROW_NUMBER() OVER (ORDER BY d.DoctorID), d.DoctorID,
       COALESCE((SELECT dp.DepartmentID FROM departments dp WHERE dp.DepartmentName = d.Departments LIMIT 1),
                (SELECT MIN(DepartmentID) FROM departments))
  FROM doctors d
 WHERE d.Active = 1;
SET @D := (SELECT COUNT(*) FROM zz_demo_doc);

-- ---------- 5. Past OPD visits ----------
-- k is a per-row key used for repeatable pseudo-random choices.
-- Doctors are picked with a skew, so departments rank differently.
INSERT INTO appointments
  (PatientID, DepartmentID, PrefferedDoctorID, AppointmentDate, ReasonForVisit, Remarks,
   StatusAtDoctor, StatusAtLab, IsEmergency, QueueNumber, QueueStatus)
SELECT
  p.ID,
  doc.DepartmentID,
  doc.DoctorID,
  DATE_FORMAT(CURDATE() - INTERVAL mo.m MONTH, '%Y-%m-01')
    + INTERVAL MOD((mo.m * 1000 + s.n) * 37,
                   IF(mo.m = 0, GREATEST(DAY(CURDATE()) - 1, 1),
                      DAY(LAST_DAY(DATE_FORMAT(CURDATE() - INTERVAL mo.m MONTH, '%Y-%m-01'))))) DAY
    + INTERVAL (9 + MOD((mo.m * 1000 + s.n) * 7, 9)) HOUR
    + INTERVAL (MOD((mo.m * 1000 + s.n) * 13, 4) * 15) MINUTE,
  ELT(1 + MOD((mo.m * 1000 + s.n) * 3, 12), 'Fever','Cough and cold','Follow-up visit','Back pain','Stomach pain','Headache',
      'Joint pain','Routine checkup','Diabetes review','Blood pressure check','Skin rash','Child vaccination'),
  'DASH_DEMO',
  'Done',
  'Done',
  IF(MOD((mo.m * 1000 + s.n) * 31, 100) < 6, 1, 0),
  NULL,
  'Done'
FROM zz_demo_month mo
JOIN zz_demo_seq s ON s.n <= mo.opd
JOIN zz_demo_pat p ON p.idx = 1 + MOD((mo.m * 1000 + s.n) * 7919, 1800)
JOIN zz_demo_doc doc ON doc.r = LEAST(@D, 1 + FLOOR(@D * POW(MOD((mo.m * 1000 + s.n) * 7919 + 13, 1000) / 1000, 1.6)))
WHERE @D > 0;

-- ---------- 6. Payments for those visits (columns detected) ----------
SET @db := DATABASE();
SET @has_for     := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'patient_payments' AND COLUMN_NAME = 'PaymentFor');
SET @has_ref     := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'patient_payments' AND COLUMN_NAME = 'PaymentReference');
SET @has_status  := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'patient_payments' AND COLUMN_NAME = 'PaymentStatus');
SET @has_pdate   := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'patient_payments' AND COLUMN_NAME = 'PaymentDate');
SET @has_created := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'patient_payments' AND COLUMN_NAME = 'CreatedOn');

SET @sql := CONCAT(
  'INSERT INTO patient_payments (AppointmentID, PatientID, PaymentAmount, PaymentMethod',
  IF(@has_for, ', PaymentFor', ''), IF(@has_ref, ', PaymentReference', ''), IF(@has_status, ', PaymentStatus', ''),
  IF(@has_pdate, ', PaymentDate', ''), IF(@has_created, ', CreatedOn', ''),
  ') SELECT a.AppointmentID, a.PatientID, ',
  'IF(a.IsEmergency = 1, 1500, COALESCE(NULLIF(d.OPDFee, 0), 500)), ',
  'ELT(1 + MOD(a.AppointmentID, 3), ''Cash'', ''UPI'', ''Card'')',
  IF(@has_for, ', ''OPD''', ''), IF(@has_ref, ', CONCAT(''DEMO-'', a.AppointmentID)', ''), IF(@has_status, ', ''Done''', ''),
  IF(@has_pdate, ', a.AppointmentDate', ''), IF(@has_created, ', a.AppointmentDate', ''),
  ' FROM appointments a LEFT JOIN doctors d ON d.DoctorID = a.PrefferedDoctorID WHERE a.Remarks = ''DASH_DEMO''');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

-- ---------- 7. IPD admissions (columns detected) ----------
-- Admissions in the last 10 days stay admitted; older ones are discharged after 2-8 days.
SET @ipd_date := (SELECT COLUMN_NAME FROM information_schema.COLUMNS
                   WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ipd_patients' AND COLUMN_NAME IN ('AdmissionDateTime', 'AdmissionDate')
                   ORDER BY COLUMN_NAME = 'AdmissionDateTime' DESC LIMIT 1);
SET @ipd_reg_auto := (SELECT COUNT(*) FROM information_schema.COLUMNS
                       WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ipd_patients' AND COLUMN_NAME = 'IPDRegistrationNumber' AND EXTRA LIKE '%auto_increment%');
SET @ipd_has_reg  := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ipd_patients' AND COLUMN_NAME = 'IPDRegistrationNumber');
SET @ipd_has_ward := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ipd_patients' AND COLUMN_NAME = 'WardNo');
SET @ipd_has_bed  := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ipd_patients' AND COLUMN_NAME = 'BedNo');
SET @ipd_has_room := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ipd_patients' AND COLUMN_NAME = 'RoomNo');
SET @ipd_has_dept := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ipd_patients' AND COLUMN_NAME = 'DepartmentID');
SET @ipd_has_doc  := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ipd_patients' AND COLUMN_NAME = 'AdmittingDoctorID');
SET @ipd_has_why  := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'ipd_patients' AND COLUMN_NAME = 'ReasonForAdmission');

-- Admission timestamp expression (k = per-row key)
SET @adm := CONCAT(
  'DATE_FORMAT(CURDATE() - INTERVAL mo.m MONTH, ''%Y-%m-01'') + INTERVAL MOD((mo.m * 1000 + s.n) * 41, ',
  'IF(mo.m = 0, GREATEST(DAY(CURDATE()) - 1, 1), DAY(LAST_DAY(DATE_FORMAT(CURDATE() - INTERVAL mo.m MONTH, ''%Y-%m-01''))))) DAY ',
  '+ INTERVAL (8 + MOD((mo.m * 1000 + s.n) * 5, 12)) HOUR');

SET @sql := CONCAT(
  'INSERT INTO ipd_patients (PatientID, ', @ipd_date, ', DischargeDateTime',
  IF(@ipd_has_reg AND NOT @ipd_reg_auto, ', IPDRegistrationNumber', ''),
  IF(@ipd_has_ward, ', WardNo', ''), IF(@ipd_has_bed, ', BedNo', ''), IF(@ipd_has_room, ', RoomNo', ''),
  IF(@ipd_has_dept, ', DepartmentID', ''), IF(@ipd_has_doc, ', AdmittingDoctorID', ''), IF(@ipd_has_why, ', ReasonForAdmission', ''),
  ') SELECT p.ID, ', @adm, ', ',
  'IF(', @adm, ' >= NOW() - INTERVAL 10 DAY, NULL, ', @adm, ' + INTERVAL (2 + MOD((mo.m * 1000 + s.n) * 3, 7)) DAY)',
  IF(@ipd_has_reg AND NOT @ipd_reg_auto, ', CONCAT(''DMIPD'', LPAD(mo.m * 1000 + s.n, 5, ''0''))', ''),
  IF(@ipd_has_ward, ', ELT(1 + MOD(s.n, 4), ''A'', ''B'', ''C'', ''ICU'')', ''),
  IF(@ipd_has_bed, ', CONCAT(ELT(1 + MOD(s.n, 4), ''A'', ''B'', ''C'', ''ICU''), ''-'', LPAD(1 + MOD(s.n * 7, 30), 2, ''0''))', ''),
  IF(@ipd_has_room, ', CONCAT(''R'', 201 + MOD(s.n * 7, 30))', ''),
  IF(@ipd_has_dept, ', doc.DepartmentID', ''), IF(@ipd_has_doc, ', doc.DoctorID', ''),
  IF(@ipd_has_why, ', ELT(1 + MOD(s.n, 6), ''Observation'', ''Surgery'', ''Fracture care'', ''High fever'', ''Delivery'', ''Chest pain'')', ''),
  ' FROM zz_demo_month mo',
  ' JOIN zz_demo_seq s ON s.n <= mo.ipd',
  ' JOIN zz_demo_pat p ON p.idx = 1 + MOD((mo.m * 1000 + s.n) * 104729, 1800)',
  ' JOIN zz_demo_doc doc ON doc.r = 1 + MOD(s.n, GREATEST(@D, 1))',
  ' WHERE @D > 0');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

-- ---------- 8. Clean up helpers + summary ----------
DROP TABLE IF EXISTS zz_demo_digit, zz_demo_seq, zz_demo_month, zz_demo_doc, zz_demo_pat;

SELECT 'Demo patients'  AS Item, COUNT(*) AS Total FROM patients WHERE PatientID LIKE 'DMO%'
UNION ALL SELECT 'Demo OPD visits', COUNT(*) FROM appointments WHERE Remarks = 'DASH_DEMO'
UNION ALL SELECT 'Demo payments (Rs)', COALESCE(SUM(pp.PaymentAmount), 0) FROM patient_payments pp JOIN appointments a ON a.AppointmentID = pp.AppointmentID WHERE a.Remarks = 'DASH_DEMO'
UNION ALL SELECT 'Demo IPD admissions', COUNT(*) FROM ipd_patients WHERE PatientID IN (SELECT ID FROM patients WHERE PatientID LIKE 'DMO%');
