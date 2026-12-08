-- Combined deploy file (tables + admin + available procedures), regenerated with uniform DELIMITER
-- NOTE: 9 procedures are NOT in the repo and are missing. See chat.
SET FOREIGN_KEY_CHECKS=0;

-- ============ SCHEMA + DATA ============
-- MariaDB dump 10.19  Distrib 10.4.28-MariaDB, for osx10.10 (x86_64)
--
-- Host: localhost    Database: niramya_hospital_dev
-- ------------------------------------------------------
-- Server version	10.4.28-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `attendance` (
  `AttendanceID` int(11) NOT NULL AUTO_INCREMENT,
  `PersonType` varchar(10) NOT NULL,
  `DoctorID` int(11) DEFAULT NULL,
  `StaffID` int(11) DEFAULT NULL,
  `AttendanceDate` date NOT NULL,
  `AttendanceType` varchar(20) NOT NULL,
  `CheckIn` datetime DEFAULT NULL,
  `CheckOut` datetime DEFAULT NULL,
  `OvertimeHours` decimal(4,2) DEFAULT NULL,
  `LeaveType` varchar(50) DEFAULT NULL,
  `Remarks` varchar(250) DEFAULT NULL,
  `Field1` varchar(200) DEFAULT NULL,
  `Field2` varchar(200) DEFAULT NULL,
  `CreatedOn` datetime DEFAULT current_timestamp(),
  `CreatedBy` int(11) DEFAULT NULL,
  `LastUpdatedOn` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `LastUpdatedBy` int(11) DEFAULT NULL,
  PRIMARY KEY (`AttendanceID`),
  UNIQUE KEY `uq_attendance` (`PersonType`,`DoctorID`,`StaffID`,`AttendanceDate`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance`
--

LOCK TABLES `attendance` WRITE;
/*!40000 ALTER TABLE `attendance` DISABLE KEYS */;
/*!40000 ALTER TABLE `attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `blood_bank_assignments`
--

DROP TABLE IF EXISTS `blood_bank_assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `blood_bank_assignments` (
  `AssignmentID` int(11) NOT NULL AUTO_INCREMENT,
  `BloodGroup` varchar(5) NOT NULL,
  `Units` int(11) NOT NULL,
  `PatientID` int(11) DEFAULT NULL,
  `PatientName` varchar(100) DEFAULT NULL,
  `PatientMobile` varchar(15) DEFAULT NULL,
  `AppointmentID` int(11) DEFAULT NULL,
  `IPDRegNo` int(11) DEFAULT NULL,
  `AssignedOn` datetime NOT NULL DEFAULT current_timestamp(),
  `Purpose` varchar(100) DEFAULT NULL,
  `AssignedBy` int(11) DEFAULT NULL,
  `Remarks` varchar(250) DEFAULT NULL,
  `Field1` varchar(200) DEFAULT NULL,
  `Field2` varchar(200) DEFAULT NULL,
  `CreatedOn` datetime DEFAULT current_timestamp(),
  `CreatedBy` int(11) DEFAULT NULL,
  `LastUpdatedOn` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `LastUpdatedBy` int(11) DEFAULT NULL,
  PRIMARY KEY (`AssignmentID`),
  KEY `idx_bba_bloodgroup` (`BloodGroup`,`AssignedOn`),
  KEY `idx_bba_patient` (`PatientID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `blood_bank_assignments`
--

LOCK TABLES `blood_bank_assignments` WRITE;
/*!40000 ALTER TABLE `blood_bank_assignments` DISABLE KEYS */;
/*!40000 ALTER TABLE `blood_bank_assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `blood_bank_stock`
--

DROP TABLE IF EXISTS `blood_bank_stock`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `blood_bank_stock` (
  `StockID` int(11) NOT NULL AUTO_INCREMENT,
  `BloodGroup` varchar(5) NOT NULL,
  `Units` int(11) NOT NULL,
  `Source` varchar(50) DEFAULT NULL,
  `DonorName` varchar(100) DEFAULT NULL,
  `DonorMobile` varchar(15) DEFAULT NULL,
  `CollectedOn` date NOT NULL,
  `ExpiryDate` date DEFAULT NULL,
  `BagNo` varchar(50) DEFAULT NULL,
  `Remarks` varchar(250) DEFAULT NULL,
  `Field1` varchar(200) DEFAULT NULL,
  `Field2` varchar(200) DEFAULT NULL,
  `CreatedOn` datetime DEFAULT current_timestamp(),
  `CreatedBy` int(11) DEFAULT NULL,
  `LastUpdatedOn` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `LastUpdatedBy` int(11) DEFAULT NULL,
  PRIMARY KEY (`StockID`),
  KEY `idx_bbs_bloodgroup` (`BloodGroup`,`CollectedOn`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `blood_bank_stock`
--

LOCK TABLES `blood_bank_stock` WRITE;
/*!40000 ALTER TABLE `blood_bank_stock` DISABLE KEYS */;
/*!40000 ALTER TABLE `blood_bank_stock` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `departments` (
  `DepartmentID` int(11) NOT NULL AUTO_INCREMENT,
  `DepartmentName` varchar(255) NOT NULL,
  `ShortName` varchar(50) DEFAULT NULL,
  `Description` text DEFAULT NULL,
  `Active` tinyint(1) DEFAULT NULL,
  `Field1` varchar(200) DEFAULT NULL,
  `Field2` varchar(200) DEFAULT NULL,
  `CreatedOn` datetime DEFAULT current_timestamp(),
  `CreatedBy` int(11) DEFAULT NULL,
  `LastUpdatedOn` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `LastUpdatedBy` int(11) DEFAULT NULL,
  PRIMARY KEY (`DepartmentID`),
  UNIQUE KEY `DepartmentName` (`DepartmentName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `doctors`
--

DROP TABLE IF EXISTS `doctors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `doctors` (
  `DoctorID` int(11) NOT NULL AUTO_INCREMENT,
  `Name` varchar(50) DEFAULT NULL,
  `About` text DEFAULT NULL,
  `Mobile` varchar(15) DEFAULT NULL,
  `Email` varchar(100) DEFAULT NULL,
  `Available` tinyint(1) DEFAULT NULL,
  `Active` tinyint(1) DEFAULT NULL,
  `OPDFee` int(11) DEFAULT NULL,
  `JoinedOn` datetime DEFAULT NULL,
  `TotalExpInYrs` int(11) DEFAULT NULL,
  `RoomNo` varchar(10) DEFAULT NULL,
  `DaysAvailable` varchar(50) DEFAULT NULL,
  `Speciality` varchar(200) DEFAULT NULL,
  `Departments` varchar(50) DEFAULT NULL,
  `Field3` varchar(200) DEFAULT NULL,
  `CreatedOn` datetime DEFAULT current_timestamp(),
  `CreatedBy` int(11) DEFAULT NULL,
  `LastUpdatedOn` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `LastUpdatedBy` int(11) DEFAULT NULL,
  PRIMARY KEY (`DoctorID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `doctors`
--

LOCK TABLES `doctors` WRITE;
/*!40000 ALTER TABLE `doctors` DISABLE KEYS */;
/*!40000 ALTER TABLE `doctors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `list`
--

DROP TABLE IF EXISTS `list`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `list` (
  `ListID` int(11) NOT NULL AUTO_INCREMENT,
  `ListName` varchar(100) DEFAULT NULL,
  `ListDescription` varchar(250) DEFAULT NULL,
  `Active` tinyint(1) DEFAULT NULL,
  `CreatedAt` datetime DEFAULT current_timestamp(),
  `UpdatedAt` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`ListID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `list`
--

LOCK TABLES `list` WRITE;
/*!40000 ALTER TABLE `list` DISABLE KEYS */;
/*!40000 ALTER TABLE `list` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `list_entry`
--

DROP TABLE IF EXISTS `list_entry`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `list_entry` (
  `ListEntryID` int(11) NOT NULL AUTO_INCREMENT,
  `ListID` int(11) DEFAULT NULL,
  `ListEntryName` varchar(100) DEFAULT NULL,
  `ListEntryDescription` varchar(250) DEFAULT NULL,
  `Active` tinyint(1) DEFAULT NULL,
  `Cost` int(11) DEFAULT NULL,
  `Field1` varchar(100) DEFAULT NULL,
  `Field2` int(11) DEFAULT NULL,
  `CreatedAt` datetime DEFAULT current_timestamp(),
  `UpdatedAt` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`ListEntryID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `list_entry`
--

LOCK TABLES `list_entry` WRITE;
/*!40000 ALTER TABLE `list_entry` DISABLE KEYS */;
/*!40000 ALTER TABLE `list_entry` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `master_data`
--

DROP TABLE IF EXISTS `master_data`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `master_data` (
  `MDID` int(11) NOT NULL AUTO_INCREMENT,
  `MDName` varchar(100) DEFAULT NULL,
  `MDType` varchar(30) DEFAULT NULL,
  `MDDescription` varchar(250) DEFAULT NULL,
  `Active` tinyint(1) DEFAULT NULL,
  `CreatedOn` datetime DEFAULT current_timestamp(),
  `UpdatedOn` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`MDID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `master_data`
--

LOCK TABLES `master_data` WRITE;
/*!40000 ALTER TABLE `master_data` DISABLE KEYS */;
/*!40000 ALTER TABLE `master_data` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `master_data_item`
--

DROP TABLE IF EXISTS `master_data_item`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `master_data_item` (
  `MDItemID` int(11) NOT NULL AUTO_INCREMENT,
  `MDID` int(11) DEFAULT NULL,
  `MDItemName` varchar(100) DEFAULT NULL,
  `MDItemDescription` varchar(250) DEFAULT NULL,
  `Active` tinyint(1) DEFAULT NULL,
  `StoreValue` int(11) DEFAULT NULL,
  `MinValue` int(11) DEFAULT NULL,
  `Field1` varchar(100) DEFAULT NULL,
  `Field2` int(11) DEFAULT NULL,
  `CreatedOn` datetime DEFAULT current_timestamp(),
  `UpdatedOn` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`MDItemID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `master_data_item`
--

LOCK TABLES `master_data_item` WRITE;
/*!40000 ALTER TABLE `master_data_item` DISABLE KEYS */;
/*!40000 ALTER TABLE `master_data_item` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `patients`
--

DROP TABLE IF EXISTS `patients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `patients` (
  `ID` int(11) NOT NULL AUTO_INCREMENT,
  `PatientID` varchar(50) DEFAULT NULL,
  `Name` varchar(100) NOT NULL,
  `Mobile` varchar(15) DEFAULT NULL,
  `RegistrationFor` varchar(25) DEFAULT 'Self',
  `Email` varchar(100) DEFAULT NULL,
  `Gender` varchar(20) DEFAULT NULL,
  `Age` int(11) DEFAULT NULL,
  `DateOfBirth` datetime DEFAULT NULL,
  `Occupation` varchar(50) DEFAULT NULL,
  `AltContact` varchar(15) DEFAULT NULL,
  `MaritalStatus` varchar(20) DEFAULT NULL,
  `CurrentAddress` varchar(250) DEFAULT NULL,
  `PermanentAddress` varchar(250) DEFAULT NULL,
  `NationalIDType` varchar(50) DEFAULT NULL,
  `NationalIDNumber` varchar(50) DEFAULT NULL,
  `ReferrelSource` varchar(20) DEFAULT NULL,
  `PaymentMethod` varchar(20) DEFAULT NULL,
  `EcName` varchar(100) DEFAULT NULL,
  `EcRelationship` varchar(50) DEFAULT NULL,
  `EcContactNumber` varchar(15) DEFAULT NULL,
  `BloodGroup` varchar(5) DEFAULT NULL,
  `KnownAllergies` varchar(150) DEFAULT NULL,
  `ChronicConditions` varchar(150) DEFAULT NULL,
  `CurrentMedications` varchar(250) DEFAULT NULL,
  `PastSurgeries` varchar(150) DEFAULT NULL,
  `FamilyMedicalHistory` varchar(150) DEFAULT NULL,
  `PreviousHospitalizationDate` datetime DEFAULT NULL,
  `PreviousHospitalizationDetails` varchar(250) DEFAULT NULL,
  PRIMARY KEY (`ID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `patients`
--

LOCK TABLES `patients` WRITE;
/*!40000 ALTER TABLE `patients` DISABLE KEYS */;
/*!40000 ALTER TABLE `patients` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `permissions` (
  `PermissionID` int(11) NOT NULL AUTO_INCREMENT,
  `PermissionName` varchar(255) NOT NULL,
  `Description` text DEFAULT NULL,
  `CreatedAt` datetime DEFAULT current_timestamp(),
  `UpdatedAt` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`PermissionID`),
  UNIQUE KEY `PermissionName` (`PermissionName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permissions`
--

LOCK TABLES `permissions` WRITE;
/*!40000 ALTER TABLE `permissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role_permissions`
--

DROP TABLE IF EXISTS `role_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `role_permissions` (
  `RoleID` int(11) DEFAULT NULL,
  `PermissionID` int(11) DEFAULT NULL,
  `CreatedAt` datetime DEFAULT current_timestamp(),
  `UpdatedAt` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role_permissions`
--

LOCK TABLES `role_permissions` WRITE;
/*!40000 ALTER TABLE `role_permissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `role_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `roles` (
  `RoleID` int(11) NOT NULL AUTO_INCREMENT,
  `RoleName` varchar(255) NOT NULL,
  `Description` text DEFAULT NULL,
  `CreatedAt` datetime DEFAULT current_timestamp(),
  `UpdatedAt` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`RoleID`),
  UNIQUE KEY `RoleName` (`RoleName`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'Admin','Administrator','2026-08-11 12:55:26','2026-08-11 12:55:26');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_roles`
--

DROP TABLE IF EXISTS `user_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user_roles` (
  `UserID` int(11) DEFAULT NULL,
  `RoleID` int(11) DEFAULT NULL,
  `AssignedAt` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_roles`
--

LOCK TABLES `user_roles` WRITE;
/*!40000 ALTER TABLE `user_roles` DISABLE KEYS */;
INSERT INTO `user_roles` VALUES (1,1,'2026-08-11 12:55:41');
/*!40000 ALTER TABLE `user_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `UserID` int(11) NOT NULL AUTO_INCREMENT,
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `Username` varchar(50) NOT NULL,
  `Mobile` varchar(15) NOT NULL,
  `Email` varchar(255) NOT NULL,
  `Password` varchar(255) NOT NULL,
  `CreatedAt` datetime DEFAULT current_timestamp(),
  `UpdatedAt` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`UserID`),
  UNIQUE KEY `Username` (`Username`),
  UNIQUE KEY `Email` (`Email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Admin','SPRR','adminsprr','9999999999','admin@gmail.com','$2a$10$vBXy0Xddn5AfnFpeXQX1Q.POLRe8YdOPlSDM.PnT8MemJq6jmgYpq','2026-08-11 12:44:55','2026-08-11 12:44:55');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-08-11 13:05:32

-- ============ STORED PROCEDURES ============

-- ---- SP_AuthenticateUser.sql ----
DROP PROCEDURE IF EXISTS `SP_AuthenticateUser`;
DELIMITER $$
CREATE PROCEDURE `SP_AuthenticateUser`(
    IN Username VARCHAR(100)
)
BEGIN
	SELECT 
        users.*,
        user_roles.RoleID,
        roles.RoleName
    FROM users users
    LEFT JOIN user_roles user_roles ON user_roles.UserID = users.UserID
    LEFT JOIN roles roles ON user_roles.RoleID = roles.RoleID
   	WHERE users.Username = Username;
END 
$$
DELIMITER ;

-- ---- SP_BookAppointment.sql ----
DROP PROCEDURE IF EXISTS `SP_BookAppointment`;
DELIMITER $$
CREATE PROCEDURE `SP_BookAppointment`(
    IN PatientID INT,
    IN PrefferedDoctorID INT,
	IN DepartmentID INT,
    IN AppointmentDateTime DATETIME,
    IN ReasonForVisit VARCHAR(255),
    IN Remarks TEXT,
    IN IsEmergency BOOLEAN
)
BEGIN
    -- Insert the data into the appointments table
    INSERT INTO appointments (
        PatientID, 
        DepartmentID, 
        PrefferedDoctorID, 
        AppointmentDate,
        ReasonForVisit,
        Remarks,
        StatusAtDoctor,
        StatusAtLab,
        IsEmergency
    )
    VALUES (
        PatientID, 
        DepartmentID, 
        PrefferedDoctorID, 
        AppointmentDateTime, 
        ReasonForVisit,
        Remarks,
        'New',
        'New',
        IsEmergency
    );
    
    -- Return the last inserted AppointmentID
    SELECT LAST_INSERT_ID() AS AppointmentID;
END 
$$
DELIMITER ;

-- ---- SP_GetAppointmentForDoctor.sql ----
DROP PROCEDURE IF EXISTS `SP_GetAppointmentForDoctor`;
DELIMITER $$
CREATE PROCEDURE `SP_GetAppointmentForDoctor`(
  	IN DoctorID INT,
    IN PatientID VARCHAR(15),
  	IN Name VARCHAR(50),
    IN AppointmentDateFrom DATETIME,
    IN AppointmentDateTo DATETIME,
  	IN PageNumber INT,
    IN PageSize INT
)
BEGIN
	DECLARE offset_value INT;
    DECLARE limit_value INT;
    DECLARE _doctorID INT;
    
    SET offset_value = (PageNumber - 1) * PageSize;
    SET limit_value = PageSize;
    SET _doctorID = (SELECT lt.TargetID FROM link_table lt WHERE Source = 'User' AND SourceID = DoctorID AND Target = 'Doctor'); 
    
    SELECT COUNT(*) As 'Count'
    FROM appointments appointments
    LEFT JOIN patients patients ON appointments.PatientID = patients.ID
	WHERE (appointments.PrefferedDoctorID = _doctorID)
    AND (Name IS NULL OR patients.Name LIKE CONCAT('%', Name, '%'))
    AND (PatientID IS NULL OR appointments.PatientID = PatientID)
    AND (AppointmentDateFrom IS NULL OR appointments.AppointmentDate >= AppointmentDateFrom)
    AND (AppointmentDateTo IS NULL OR appointments.AppointmentDate <= AppointmentDateTo)
    -- AND Date(appointments.AppointmentDate) = AppointmentDate
    ;

	SELECT 
		appointments.AppointmentID,
		appointments.DepartmentID,
		appointments.PrefferedDoctorID,
		appointments.AttendeeDoctorID,
		appointments.AppointmentDate,
		appointments.Remarks,
		appointments.PrescriptionForLab,
		appointments.PrescriptionForChemist,
		appointments.PrescriptionForPatient,
		appointments.StatusID,
		appointments.CreatedOn,
		appointments.CreatedBy,
		appointments.LastUpdatedOn,
		appointments.LastUpdatedBy,
		appointments.ReasonForVisit,
		appointments.StatusAtDoctor,
		appointments.StatusAtLab,
		appointments.StatusAtChemist,
        dept.DepartmentName,
        doctors.Name AS DoctorName,
        patients.Name AS PatientName,
        patients.PatientID
    FROM appointments appointments
    LEFT JOIN doctors doctors ON appointments.PrefferedDoctorID = doctors.DoctorID
    LEFT JOIN departments dept ON dept.DepartmentID = appointments.DepartmentID
    LEFT JOIN patients patients ON appointments.PatientID = patients.ID
   	WHERE (appointments.PrefferedDoctorID = _doctorID)
    AND (Name IS NULL OR patients.Name LIKE CONCAT('%', Name, '%'))
    AND (PatientID IS NULL OR appointments.PatientID = PatientID)
    AND (AppointmentDateFrom IS NULL OR appointments.AppointmentDate >= AppointmentDateFrom)
    AND (AppointmentDateTo IS NULL OR appointments.AppointmentDate <= AppointmentDateTo)
    ORDER BY appointments.AppointmentDate DESC
    LIMIT offset_value, limit_value;
END 
$$
DELIMITER ;

-- ---- SP_GetAppointmentForLab.sql ----
DROP PROCEDURE IF EXISTS `SP_GetAppointmentForLab`;
DELIMITER $$
CREATE PROCEDURE `SP_GetAppointmentForLab`(
  IN PatientID VARCHAR(15),
  	IN Name VARCHAR(50),
    IN AppointmentDateFrom DATETIME,
    IN AppointmentDateTo DATETIME,
  	IN PageNumber INT,
    IN PageSize INT
)
BEGIN
	DECLARE offset_value INT;
    DECLARE limit_value INT;
    
    SET offset_value = (PageNumber - 1) * PageSize;
    SET limit_value = PageSize;
    
    SELECT COUNT(*) As 'Count'
    FROM appointments appointments
    LEFT JOIN patients patients ON appointments.PatientID = patients.ID
	WHERE appointments.StatusAtLab IN ('New', 'Done')
    AND appointments.PrescriptionForLab IS NOT NULL
	AND (Name IS NULL OR patients.Name LIKE CONCAT('%', Name, '%'))
    AND (PatientID IS NULL OR appointments.PatientID = PatientID)
    AND (AppointmentDateFrom IS NULL OR appointments.AppointmentDate >= AppointmentDateFrom)
    AND (AppointmentDateTo IS NULL OR appointments.AppointmentDate <= AppointmentDateTo)
    ;

	SELECT 
        appointments.AppointmentID,appointments.DepartmentID,appointments.PrefferedDoctorID,appointments.AttendeeDoctorID,
        appointments.AppointmentDate,appointments.Remarks,appointments.PrescriptionForLab,appointments.PrescriptionForChemist,
		appointments.PrescriptionForPatient,appointments.StatusID,appointments.CreatedOn,appointments.CreatedBy,
		appointments.LastUpdatedOn,appointments.LastUpdatedBy,appointments.ReasonForVisit,appointments.StatusAtDoctor,
		appointments.StatusAtLab,appointments.StatusAtChemist,dept.DepartmentName,
        doctors.Name AS DoctorName,
        patients.Name AS PatientName,
        patients.PatientID
    FROM appointments appointments
    LEFT JOIN doctors doctors ON appointments.PrefferedDoctorID = doctors.DoctorID
    LEFT JOIN departments dept ON dept.DepartmentID = appointments.DepartmentID
    LEFT JOIN patients patients ON appointments.PatientID = patients.ID
	WHERE appointments.StatusAtLab IN ('New', 'Done') 
    AND appointments.PrescriptionForLab IS NOT NULL
	AND (Name IS NULL OR patients.Name LIKE CONCAT('%', Name, '%'))
    AND (PatientID IS NULL OR appointments.PatientID = PatientID)
    AND (AppointmentDateFrom IS NULL OR appointments.AppointmentDate >= AppointmentDateFrom)
    AND (AppointmentDateTo IS NULL OR appointments.AppointmentDate <= AppointmentDateTo)
    ORDER BY appointments.AppointmentDate DESC
    LIMIT offset_value, limit_value;
END 
$$
DELIMITER ;

-- ---- SP_GetAppointmentSlipData.sql ----
DROP PROCEDURE IF EXISTS `SP_GetAppointmentSlipData`;
DELIMITER $$
CREATE PROCEDURE `SP_GetAppointmentSlipData`(
    IN AppointmentID INT
)
BEGIN
	SELECT 
        appointments.*,
        dept.DepartmentName,
        doctors.Name AS DoctorName,
        patients.Name AS PatientName,
        patients.DateOfBirth,
        patients.Gender,
        patients.PatientID,
        patients.Mobile,
        patients.BloodGroup,
        patient_payments.PaymentMethod,
        patient_payments.PaymentAmount,
        doctors.RoomNo
    FROM appointments appointments
    LEFT JOIN doctors doctors ON appointments.PrefferedDoctorID = doctors.DoctorID
    LEFT JOIN departments dept ON dept.DepartmentID = appointments.DepartmentID
    LEFT JOIN patient_payments patient_payments ON appointments.AppointmentID = patient_payments.AppointmentID
    LEFT JOIN patients patients ON appointments.PatientID = patients.ID
   	WHERE appointments.AppointmentID = AppointmentID;
END 
$$
DELIMITER ;

-- ---- SP_GetAppointments.sql ----
DROP PROCEDURE IF EXISTS `SP_GetAppointments`;
DELIMITER $$
CREATE PROCEDURE `SP_GetAppointments`(
    IN PatientID VARCHAR(15),
  	IN Name VARCHAR(50),
    IN AppointmentDateFrom DATETIME,
    IN AppointmentDateTo DATETIME,
    IN IsEmergency BOOLEAN,
  	IN PageNumber INT,
    IN PageSize INT
)
BEGIN
	DECLARE offset_value INT;
    DECLARE limit_value INT;
    
    SET offset_value = (PageNumber - 1) * PageSize;
    SET limit_value = PageSize;
    
    SELECT COUNT(*) AS 'RowCount'
    FROM appointments appointments
    LEFT JOIN patients patients ON appointments.PatientID = patients.ID
	WHERE 
	(Name IS NULL OR patients.Name LIKE CONCAT('%', Name, '%'))
    AND (PatientID IS NULL OR appointments.PatientID = PatientID)
    AND (AppointmentDateFrom IS NULL OR appointments.AppointmentDate >= AppointmentDateFrom)
    AND (AppointmentDateTo IS NULL OR appointments.AppointmentDate <= AppointmentDateTo)
    AND (IsEmergency IS NULL OR appointments.IsEmergency = IsEmergency)
    ;

	SELECT 
        appointments.AppointmentID,
		appointments.DepartmentID,
		appointments.PrefferedDoctorID,
		appointments.AttendeeDoctorID,
		appointments.AppointmentDate,
		appointments.Remarks,
		appointments.PrescriptionForLab,
		appointments.PrescriptionForChemist,
		appointments.PrescriptionForPatient,
		appointments.StatusID,
        appointments.IsEmergency,
		appointments.CreatedOn,
		appointments.CreatedBy,
		appointments.LastUpdatedOn,
		appointments.LastUpdatedBy,
		appointments.ReasonForVisit,
		appointments.StatusAtDoctor,
		appointments.StatusAtLab,
		appointments.StatusAtChemist,
        dept.DepartmentName,
        doctors.Name AS DoctorName,
        patients.Name AS PatientName,
        patients.PatientID
    FROM appointments appointments
    LEFT JOIN doctors doctors ON appointments.PrefferedDoctorID = doctors.DoctorID
    LEFT JOIN departments dept ON dept.DepartmentID = appointments.DepartmentID
    LEFT JOIN patients patients ON appointments.PatientID = patients.ID
    WHERE 
	(Name IS NULL OR patients.Name LIKE CONCAT('%', Name, '%'))
    AND (PatientID IS NULL OR appointments.PatientID = PatientID)
    AND (AppointmentDateFrom IS NULL OR appointments.AppointmentDate >= AppointmentDateFrom)
    AND (AppointmentDateTo IS NULL OR appointments.AppointmentDate <= AppointmentDateTo)
    AND (IsEmergency IS NULL OR appointments.IsEmergency = IsEmergency)
    
    ORDER BY appointments.AppointmentDate DESC
    LIMIT offset_value, limit_value;
END
$$
DELIMITER ;

-- ---- SP_GetDashboardData.sql ----
DROP PROCEDURE IF EXISTS `SP_GetDashboardData`;
DELIMITER $$
CREATE PROCEDURE `SP_GetDashboardData`()
BEGIN
SELECT COUNT(patients.PatientID) AS TotalPatientCount from patients patients
    UNION ALL
	-- SELECT COUNT(ipd_patients.IPDRegistrationNumber) AS OPDPatients FROM ipd_patients ipd_patients
    SELECT COUNT(appointments.AppointmentID) AS AppointmentToday FROM appointments appointments
	UNION ALL
	SELECT COUNT(ipd_patients.IPDRegistrationNumber) AS IPDPatients FROM ipd_patients ipd_patients
    UNION ALL
    SELECT SUM(patient_payments.PaymentAmount) AS TotalEnrnings FROM patient_payments patient_payments
    UNION ALL
	SELECT COUNT(appointments.AppointmentID) AS AppointmentToday FROM appointments appointments
	UNION ALL
	SELECT COUNT(doctors.DoctorID) AS TotalDoctorCount FROM doctors doctors
    UNION ALL
    SELECT 0 AS TotalStaffCount
    UNION ALL
    SELECT 0 AS TotalOperation
    UNION ALL
    SELECT COUNT(ipd_patients.IPDRegistrationNumber) AS TotalAdmittedCount from ipd_patients ipd_patients WHERE ipd_patients.DischargeDateTime IS NULL
    UNION ALL
    SELECT COUNT(ipd_patients.IPDRegistrationNumber) AS TotalDischargedCount from ipd_patients ipd_patients WHERE ipd_patients.DischargeDateTime IS NOT NULL
    ;
END 
$$
DELIMITER ;

-- ---- SP_GetDepartmentsForAutoComplete.sql ----
DROP PROCEDURE IF EXISTS `SP_GetDepartmentsForAutoComplete`;
DELIMITER $$
CREATE PROCEDURE `SP_GetDepartmentsForAutoComplete`(
    IN Name VARCHAR(255),
	IN PageNumber INT,
    IN PageSize INT
  )
BEGIN
	DECLARE offset_value INT;
    DECLARE limit_value INT;

    -- Calculate the offset and limit
    SET offset_value = (PageNumber - 1) * PageSize;
    SET limit_value = PageSize;
    SELECT COUNT(*) AS Count
    FROM departments
    WHERE DepartmentName LIKE CONCAT('%', Name, '%');

    SELECT DepartmentID, DepartmentName
    FROM departments
    WHERE DepartmentName LIKE CONCAT('%', Name, '%')
    ORDER BY DepartmentName
    LIMIT offset_value, limit_value;
END 
$$
DELIMITER ;

-- ---- SP_GetDoctorsForAutoComplete.sql ----
DROP PROCEDURE IF EXISTS `SP_GetDoctorsForAutoComplete`;
DELIMITER $$
CREATE PROCEDURE `SP_GetDoctorsForAutoComplete`(
    IN DoctorName VARCHAR(255),
    IN PageNumber INT,
    IN PageSize INT
  )
BEGIN
	DECLARE offset_value INT;
    DECLARE limit_value INT;

    -- Calculate the offset and limit
    SET offset_value = (PageNumber - 1) * PageSize;
    SET limit_value = PageSize;
    -- Return the count of doctors matching the search term
    SELECT COUNT(*) AS Count
    FROM doctors doctors
    WHERE doctors.Name LIKE CONCAT('%', DoctorName, '%');
    
    -- Return the doctor details with pagination
    SELECT DoctorID, Name, Available
    FROM doctors
    WHERE doctors.Name LIKE CONCAT('%', DoctorName, '%')
    ORDER BY Name
    LIMIT offset_value, limit_value;
END 
$$
DELIMITER ;

-- ---- SP_GetPatientSearchAll.sql ----
DROP PROCEDURE IF EXISTS `SP_GetPatientSearchAll`;
DELIMITER $$
CREATE PROCEDURE `SP_GetPatientSearchAll`(
    IN Name VARCHAR(50),
    IN PatientID VARCHAR(15),
    IN Mobile VARCHAR(15),
    IN PageNumber INT,
    IN PageSize INT
)
BEGIN
    DECLARE offset_value INT;
    DECLARE limit_value INT;

    SET offset_value = (PageNumber - 1) * PageSize;
    SET limit_value = PageSize;

    -- Get the total count of records based on the filter
    SELECT COUNT(*) AS 'RowCount'
    FROM patients
    WHERE 
        (Name IS NULL OR patients.Name LIKE CONCAT('%', Name, '%'))
        AND (PatientID IS NULL OR patients.PatientID = PatientID)
        AND (Mobile IS NULL OR patients.Mobile = Mobile);

    -- Select the matching records with pagination
    SELECT *
    FROM patients
    WHERE 
        (Name IS NULL OR patients.Name LIKE CONCAT('%', Name, '%'))
        AND (PatientID IS NULL OR patients.PatientID = PatientID)
        AND (Mobile IS NULL OR patients.Mobile = Mobile)
    LIMIT limit_value OFFSET offset_value;
END 
$$
DELIMITER ;

-- ---- SP_InsertDoctor.sql ----
DROP PROCEDURE IF EXISTS `SP_InsertDoctor`;
DELIMITER $$
CREATE PROCEDURE `SP_InsertDoctor`(
    IN p_name VARCHAR(255),
    IN p_mobile VARCHAR(20),
    IN p_specialty VARCHAR(255),
    IN p_joined_on DATE,
    IN p_total_exp_in_yrs INT,
    IN p_departments VARCHAR(255),
    IN p_opd_fee DECIMAL(10, 2),
    IN p_room_no VARCHAR(10),
    OUT DoctorID INT
)
BEGIN
	INSERT INTO doctors (Name, Mobile, Speciality, JoinedOn, TotalExpInYrs, Departments, OPDFee, RoomNo)
    VALUES (p_name, p_mobile, p_specialty, p_joined_on, p_total_exp_in_yrs, p_departments, p_opd_fee, p_room_no);
    
    SET DoctorID = LAST_INSERT_ID();
END 
$$
DELIMITER ;

-- ---- SP_RegisterPatient.sql ----
DROP PROCEDURE IF EXISTS `SP_RegisterPatient`;
DELIMITER $$
CREATE PROCEDURE `SP_RegisterPatient`(IN json_data JSON, OUT new_patient_id INT)
BEGIN
    -- Declare variables to hold individual fields from the JSON
    DECLARE v_patient_id VARCHAR(50);
    DECLARE v_name VARCHAR(100);
    DECLARE v_age INT;
    DECLARE v_mobile VARCHAR(15);
    DECLARE v_registration_for VARCHAR(25);
    DECLARE v_email VARCHAR(100);
    DECLARE v_gender VARCHAR(20);
    DECLARE v_date_of_birth DATETIME;
    DECLARE v_occupation VARCHAR(50);
    DECLARE v_alt_contact VARCHAR(15);
    DECLARE v_marital_status VARCHAR(20);
    DECLARE v_current_address VARCHAR(250);
    DECLARE v_permanent_address VARCHAR(250);
    DECLARE v_national_id_type VARCHAR(50);
    DECLARE v_national_id_number VARCHAR(50);
    DECLARE v_referrel_source VARCHAR(20);
    DECLARE v_payment_method VARCHAR(20);
    DECLARE v_ec_name VARCHAR(100);
    DECLARE v_ec_relationship VARCHAR(50);
    DECLARE v_ec_contact_number VARCHAR(15);
    DECLARE v_blood_group VARCHAR(5);
    DECLARE v_known_allergies VARCHAR(150);
    DECLARE v_chronic_conditions VARCHAR(150);
    DECLARE v_current_medications VARCHAR(250);
    DECLARE v_past_surgeries VARCHAR(150);
    DECLARE v_family_medical_history VARCHAR(150);
    DECLARE v_previous_hospitalization_date DATETIME;
    DECLARE v_previous_hospitalization_details VARCHAR(250);

    -- Extract values from the JSON input
    SET v_patient_id = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.PatientID'));
    SET v_name = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.Name'));
    SET v_age = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.Age'));
    SET v_mobile = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.Mobile'));
    SET v_registration_for = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.RegistrationFor'));
    SET v_email = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.Email'));
    SET v_gender = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.Gender'));
    SET v_date_of_birth = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.DateOfBirth'));
    SET v_occupation = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.Occupation'));
    SET v_alt_contact = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.AltContact'));
    SET v_marital_status = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.MaritalStatus'));
    SET v_current_address = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.CurrentAddress'));
    SET v_permanent_address = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.PermanentAddress'));
    SET v_national_id_type = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.NationalIDType'));
    SET v_national_id_number = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.NationalIDNumber'));
    SET v_referrel_source = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.ReferrelSource'));
    SET v_payment_method = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.PaymentMethod'));
    SET v_ec_name = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.EcName'));
    SET v_ec_relationship = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.EcRelationship'));
    SET v_ec_contact_number = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.EcContactNumber'));
    SET v_blood_group = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.BloodGroup'));
    SET v_known_allergies = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.KnownAllergies'));
    SET v_chronic_conditions = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.ChronicConditions'));
    SET v_current_medications = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.CurrentMedications'));
    SET v_past_surgeries = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.PastSurgeries'));
    SET v_family_medical_history = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.FamilyMedicalHistory'));
    SET v_previous_hospitalization_date = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.PreviousHospitalizationDate'));
    SET v_previous_hospitalization_details = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.PreviousHospitalizationDetails'));

    -- Insert into the patients table
    INSERT INTO patients (
        PatientID,
        Name,
        Age,
        Mobile,
        RegistrationFor,
        Email,
        Gender,
        DateOfBirth,
        Occupation,
        AltContact,
        MaritalStatus,
        CurrentAddress,
        PermanentAddress,
        NationalIDType,
        NationalIDNumber,
        ReferrelSource,
        PaymentMethod,
        EcName,
        EcRelationship,
        EcContactNumber,
        BloodGroup,
        KnownAllergies,
        ChronicConditions,
        CurrentMedications,
        PastSurgeries,
        FamilyMedicalHistory,
        PreviousHospitalizationDate,
        PreviousHospitalizationDetails
    )
    VALUES (
        v_patient_id,
        v_name,
        v_age,
        v_mobile,
        v_registration_for,
        v_email,
        v_gender,
        v_date_of_birth,
        v_occupation,
        v_alt_contact,
        v_marital_status,
        v_current_address,
        v_permanent_address,
        v_national_id_type,
        v_national_id_number,
        v_referrel_source,
        v_payment_method,
        v_ec_name,
        v_ec_relationship,
        v_ec_contact_number,
        v_blood_group,
        v_known_allergies,
        v_chronic_conditions,
        v_current_medications,
        v_past_surgeries,
        v_family_medical_history,
        v_previous_hospitalization_date,
        v_previous_hospitalization_details
    );
    
    -- Set the OUT parameter with the generated patient ID
    SET new_patient_id = LAST_INSERT_ID();
    
    -- Optional: Return a success message
    SELECT 'Patient added successfully' AS message, new_patient_id;
END 
$$
DELIMITER ;

-- ---- SP_SearchPatients.sql ----
DROP PROCEDURE IF EXISTS `SP_SearchPatient`;
DELIMITER $$
CREATE PROCEDURE `SP_SearchPatient`(
IN searchTerm VARCHAR(15)
)
BEGIN
    SELECT * FROM patients
    WHERE PatientID = searchTerm OR Mobile = searchTerm;
END 
$$
DELIMITER ;

-- ---- SP_UpdateDoctorPrecsriptionByAppointmentID.sql ----
DROP PROCEDURE IF EXISTS `SP_UpdateDoctorPrecsriptionByAppointmentID`;
DELIMITER $$
CREATE PROCEDURE `SP_UpdateDoctorPrecsriptionByAppointmentID`(
	IN AppointmentID INT,
    IN ChemistPrec TEXT,
    IN LabPrec TEXT,
    IN UpdatedBy INT,
    IN StatusAtLab VARCHAR(55),
    IN StatusAtChemist VARCHAR(55)
)
BEGIN
	UPDATE appointments appointments
    SET PrescriptionForChemist = ChemistPrec,
    PrescriptionForLab = LabPrec,
    LastUpdatedBy = UpdatedBy,
    StatusAtDoctor = 'Done',
    StatusAtLab = StatusAtLab,
    StatusAtChemist = StatusAtChemist
    WHERE appointments.AppointmentID = AppointmentID;
END 
$$
DELIMITER ;

-- ---- SP_UpdatePatientID.sql ----
DROP PROCEDURE IF EXISTS `SP_UpdatePatientID`;
DELIMITER $$
CREATE PROCEDURE `SP_UpdatePatientID`(
IN id INT,
IN NewPatientID VARCHAR(50)
)
BEGIN
    UPDATE patients patients
    SET PatientID = NewPatientID
    WHERE patients.ID = id;
END 
$$
DELIMITER ;

-- ---- registerpatients.sql ----
DROP PROCEDURE IF EXISTS `registerPatient`;
DELIMITER $$
CREATE PROCEDURE `registerPatient`(IN json_data JSON, OUT new_patient_id INT)
BEGIN
    -- Declare variables to hold individual fields from the JSON
    DECLARE v_patient_id VARCHAR(50);
    DECLARE v_name VARCHAR(100);
    DECLARE v_mobile VARCHAR(15);
    DECLARE v_registration_for VARCHAR(25);
    DECLARE v_email VARCHAR(100);
    DECLARE v_gender VARCHAR(20);
    DECLARE v_date_of_birth DATETIME;
    DECLARE v_occupation VARCHAR(50);
    DECLARE v_alt_contact VARCHAR(15);
    DECLARE v_marital_status VARCHAR(20);
    DECLARE v_current_address VARCHAR(250);
    DECLARE v_permanent_address VARCHAR(250);
    DECLARE v_national_id_type VARCHAR(50);
    DECLARE v_national_id_number VARCHAR(50);
    DECLARE v_referrel_source VARCHAR(20);
    DECLARE v_payment_method VARCHAR(20);
    DECLARE v_ec_name VARCHAR(100);
    DECLARE v_ec_relationship VARCHAR(50);
    DECLARE v_ec_contact_number VARCHAR(15);
    DECLARE v_blood_group VARCHAR(5);
    DECLARE v_known_allergies VARCHAR(150);
    DECLARE v_chronic_conditions VARCHAR(150);
    DECLARE v_current_medications VARCHAR(250);
    DECLARE v_past_surgeries VARCHAR(150);
    DECLARE v_family_medical_history VARCHAR(150);
    DECLARE v_previous_hospitalization_date DATETIME;
    DECLARE v_previous_hospitalization_details VARCHAR(250);

    -- Extract values from the JSON input
    SET v_patient_id = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.PatientID'));
    SET v_name = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.Name'));
    SET v_mobile = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.Mobile'));
    SET v_registration_for = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.RegistrationFor'));
    SET v_email = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.Email'));
    SET v_gender = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.Gender'));
    SET v_date_of_birth = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.DateOfBirth'));
    SET v_occupation = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.Occupation'));
    SET v_alt_contact = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.AltContact'));
    SET v_marital_status = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.MaritalStatus'));
    SET v_current_address = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.CurrentAddress'));
    SET v_permanent_address = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.PermanentAddress'));
    SET v_national_id_type = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.NationalIDType'));
    SET v_national_id_number = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.NationalIDNumber'));
    SET v_referrel_source = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.ReferrelSource'));
    SET v_payment_method = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.PaymentMethod'));
    SET v_ec_name = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.EcName'));
    SET v_ec_relationship = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.EcRelationship'));
    SET v_ec_contact_number = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.EcContactNumber'));
    SET v_blood_group = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.BloodGroup'));
    SET v_known_allergies = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.KnownAllergies'));
    SET v_chronic_conditions = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.ChronicConditions'));
    SET v_current_medications = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.CurrentMedications'));
    SET v_past_surgeries = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.PastSurgeries'));
    SET v_family_medical_history = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.FamilyMedicalHistory'));
    SET v_previous_hospitalization_date = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.PreviousHospitalizationDate'));
    SET v_previous_hospitalization_details = JSON_UNQUOTE(JSON_EXTRACT(json_data, '$.PreviousHospitalizationDetails'));

    -- Insert into the patients table
    INSERT INTO patients (
        PatientID,
        Name,
        Mobile,
        RegistrationFor,
        Email,
        Gender,
        DateOfBirth,
        Occupation,
        AltContact,
        MaritalStatus,
        CurrentAddress,
        PermanentAddress,
        NationalIDType,
        NationalIDNumber,
        ReferrelSource,
        PaymentMethod,
        EcName,
        EcRelationship,
        EcContactNumber,
        BloodGroup,
        KnownAllergies,
        ChronicConditions,
        CurrentMedications,
        PastSurgeries,
        FamilyMedicalHistory,
        PreviousHospitalizationDate,
        PreviousHospitalizationDetails
    )
    VALUES (
        v_patient_id,
        v_name,
        v_mobile,
        v_registration_for,
        v_email,
        v_gender,
        v_date_of_birth,
        v_occupation,
        v_alt_contact,
        v_marital_status,
        v_current_address,
        v_permanent_address,
        v_national_id_type,
        v_national_id_number,
        v_referrel_source,
        v_payment_method,
        v_ec_name,
        v_ec_relationship,
        v_ec_contact_number,
        v_blood_group,
        v_known_allergies,
        v_chronic_conditions,
        v_current_medications,
        v_past_surgeries,
        v_family_medical_history,
        v_previous_hospitalization_date,
        v_previous_hospitalization_details
    );
    
    -- Set the OUT parameter with the generated patient ID
    SET new_patient_id = LAST_INSERT_ID();
    
    -- Optional: Return a success message
    SELECT 'Patient added successfully' AS message, new_patient_id;
END
$$
DELIMITER ;

SET FOREIGN_KEY_CHECKS=1;
