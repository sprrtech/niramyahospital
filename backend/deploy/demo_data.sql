-- ============================================================
-- HospitalCare demo data (safe to run once on an empty DB)
-- Creates the 3 tables missing from the backup (appointments,
-- ipd_patients, patient_payments) so the dashboard works, then
-- inserts ~4 demo records across the main tables.
-- ============================================================
SET FOREIGN_KEY_CHECKS = 0;

-- ---------- Missing tables (schemas inferred from the stored procedures) ----------
CREATE TABLE IF NOT EXISTS `appointments` (
  `AppointmentID` int(11) NOT NULL AUTO_INCREMENT,
  `PatientID` int(11) DEFAULT NULL,
  `DepartmentID` int(11) DEFAULT NULL,
  `PrefferedDoctorID` int(11) DEFAULT NULL,
  `AttendeeDoctorID` int(11) DEFAULT NULL,
  `AppointmentDate` datetime DEFAULT NULL,
  `ReasonForVisit` varchar(255) DEFAULT NULL,
  `Remarks` text DEFAULT NULL,
  `IsEmergency` tinyint(1) DEFAULT 0,
  `StatusID` int(11) DEFAULT NULL,
  `StatusAtDoctor` varchar(50) DEFAULT 'New',
  `StatusAtLab` varchar(50) DEFAULT 'New',
  `StatusAtChemist` varchar(50) DEFAULT 'New',
  `PrescriptionForPatient` text DEFAULT NULL,
  `PrescriptionForLab` text DEFAULT NULL,
  `PrescriptionForChemist` text DEFAULT NULL,
  `CreatedOn` datetime DEFAULT current_timestamp(),
  `CreatedBy` int(11) DEFAULT NULL,
  `LastUpdatedOn` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `LastUpdatedBy` int(11) DEFAULT NULL,
  PRIMARY KEY (`AppointmentID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `patient_payments` (
  `PaymentID` int(11) NOT NULL AUTO_INCREMENT,
  `AppointmentID` int(11) DEFAULT NULL,
  `PatientID` int(11) DEFAULT NULL,
  `PaymentAmount` decimal(10,2) DEFAULT 0.00,
  `PaymentMethod` varchar(30) DEFAULT NULL,
  `CreatedOn` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`PaymentID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `ipd_patients` (
  `IPDID` int(11) NOT NULL AUTO_INCREMENT,
  `IPDRegistrationNumber` varchar(50) DEFAULT NULL,
  `PatientID` int(11) DEFAULT NULL,
  `AdmissionDateTime` datetime DEFAULT current_timestamp(),
  `DischargeDateTime` datetime DEFAULT NULL,
  `WardNo` varchar(20) DEFAULT NULL,
  `BedNo` varchar(20) DEFAULT NULL,
  `CreatedOn` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`IPDID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ---------- Departments ----------
INSERT INTO `departments` (`DepartmentName`, `ShortName`, `Description`, `Active`) VALUES
('General Medicine', 'GEN MED', 'General consultation and internal medicine', 1),
('Orthopedics', 'ORTHO', 'Bone, joint and spine care', 1),
('Pediatrics', 'PEDIA', 'Child healthcare', 1),
('Cardiology', 'CARDIO', 'Heart and vascular care', 1);

-- ---------- Doctors ----------
INSERT INTO `doctors` (`Name`, `About`, `Mobile`, `Email`, `Available`, `Active`, `OPDFee`, `JoinedOn`, `TotalExpInYrs`, `RoomNo`, `DaysAvailable`, `Speciality`, `Departments`) VALUES
('Dr. Rajesh Verma', 'Senior Physician', '9811100001', 'rajesh.verma@hospitalcare.com', 1, 1, 500, '2020-01-10', 12, '101', 'Mon-Sat', 'Internal Medicine', 'General Medicine'),
('Dr. Priya Nair', 'Orthopedic Surgeon', '9811100002', 'priya.nair@hospitalcare.com', 1, 1, 700, '2019-06-15', 10, '102', 'Mon-Fri', 'Orthopedic Surgery', 'Orthopedics'),
('Dr. Amit Sharma', 'Pediatrician', '9811100003', 'amit.sharma@hospitalcare.com', 1, 1, 450, '2021-03-20', 8, '103', 'Tue-Sun', 'Child Health', 'Pediatrics'),
('Dr. Sneha Iyer', 'Cardiologist', '9811100004', 'sneha.iyer@hospitalcare.com', 1, 1, 900, '2018-09-05', 14, '104', 'Mon-Sat', 'Cardiology', 'Cardiology');

-- ---------- Patients ----------
INSERT INTO `patients` (`PatientID`, `Name`, `Mobile`, `RegistrationFor`, `Email`, `Gender`, `Age`, `CurrentAddress`, `BloodGroup`, `PaymentMethod`) VALUES
('P0001', 'Ravi Kumar', '9900000001', 'Self', 'ravi.kumar@example.com', 'Male', 34, 'Sector 12, New Delhi', 'B+', 'Cash'),
('P0002', 'Anjali Mehta', '9900000002', 'Self', 'anjali.mehta@example.com', 'Female', 28, 'MG Road, Pune', 'O+', 'UPI'),
('P0003', 'Suresh Patel', '9900000003', 'Self', 'suresh.patel@example.com', 'Male', 52, 'Satellite, Ahmedabad', 'A+', 'Card'),
('P0004', 'Fatima Sheikh', '9900000004', 'Self', 'fatima.sheikh@example.com', 'Female', 41, 'Banjara Hills, Hyderabad', 'AB+', 'Cash');

-- ---------- Appointments (4) ----------
INSERT INTO `appointments` (`PatientID`, `DepartmentID`, `PrefferedDoctorID`, `AppointmentDate`, `ReasonForVisit`, `StatusAtDoctor`, `StatusAtLab`, `IsEmergency`) VALUES
(1, 1, 1, NOW(), 'Fever and body ache', 'New', 'New', 0),
(2, 3, 3, NOW(), 'Child routine checkup', 'New', 'New', 0),
(3, 2, 2, NOW(), 'Knee pain', 'New', 'New', 0),
(4, 4, 4, NOW(), 'Chest discomfort', 'New', 'New', 1);

-- ---------- Payments (4) ----------
INSERT INTO `patient_payments` (`AppointmentID`, `PatientID`, `PaymentAmount`, `PaymentMethod`) VALUES
(1, 1, 500.00, 'Cash'),
(2, 2, 450.00, 'UPI'),
(3, 3, 700.00, 'Card'),
(4, 4, 900.00, 'Cash');

-- ---------- IPD patients (2 admitted, 1 discharged) ----------
INSERT INTO `ipd_patients` (`IPDRegistrationNumber`, `PatientID`, `AdmissionDateTime`, `DischargeDateTime`, `WardNo`, `BedNo`) VALUES
('IPD0001', 3, NOW(), NULL, 'A', 'A-12'),
('IPD0002', 4, NOW(), NULL, 'B', 'B-07'),
('IPD0003', 1, DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), 'A', 'A-03');

SET FOREIGN_KEY_CHECKS = 1;
