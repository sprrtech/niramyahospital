CREATE TABLE link_table (
	ID INT AUTO_INCREMENT PRIMARY KEY,
    Source VARCHAR(100),
    SourceID INT,
    Target VARCHAR(250),
    TargetID INT
);

CREATE TABLE appointments (
    AppointmentID INT AUTO_INCREMENT PRIMARY KEY,
    PatientID INT,
    DepartmentID INT,
    PrefferedDoctorID INT,
    AttendeeDoctorID INT,
    AppointmentDate DATETIME,
    Remarks VARCHAR(250),
    PrescriptionForLab TEXT,
    PrescriptionForChemist Text,
    PrescriptionForPatient Text,
    IsEmergency BOOLEAN,
    StatusID INT DEFAULT NULL,
    CreatedOn datetime DEFAULT NULL,
    CreatedBy INT DEFAULT NULL,
    LastUpdatedOn datetime DEFAULT NULL,
    LastUpdatedBy INT DEFAULT NULL,
    ReasonForVisit varchar(255) DEFAULT NULL,
    StatusAtDoctor varchar(55) DEFAULT NULL,
    StatusAtLab varchar(55) DEFAULT NULL,
    StatusAtChemist varchar(55) DEFAULT NULL
);

CREATE TABLE patient_payments (
    PaymentID INT AUTO_INCREMENT PRIMARY KEY,            -- Unique identifier for each payment
  	AppointmentID INT NOT NULL,
    PatientID INT NOT NULL,                              -- The ID of the patient making the payment
    PaymentFor VARCHAR(50),
    PaymentAmount DECIMAL(10, 2) NOT NULL,               -- The amount paid by the patient
    PaymentDate DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,                       -- The date and time of the payment
    PaymentMethod VARCHAR(50) NOT NULL,                  -- The method of payment (e.g., Cash, Credit Card, etc.)
    PaymentReference VARCHAR(255) NOT NULL,              -- A reference number for the payment (could be a transaction ID, receipt number, etc.)
    CreatedOn DATETIME DEFAULT CURRENT_TIMESTAMP,        -- Timestamp for when the payment record was created
    CreatedBy INT                                        -- ID of the user who created the record (e.g., admin, staff)
);

CREATE TABLE status (
    StatusID INT AUTO_INCREMENT PRIMARY KEY,            -- Unique identifier for each payment
    StatusName VARCHAR(50)                                  -- ID of the user who created the record (e.g., admin, staff)
);

CREATE TABLE ipd_patients (
    IPDRegistrationNumber INT AUTO_INCREMENT PRIMARY KEY,
    PatientID INT,
    DepartmentID INT,
    AdmittingDoctorID INT,
    AdmissionDate DATETIME,
    ReasonForAdmission VARCHAR(250),
    ReferredBy VARCHAR(100),
    ModeOfAdmission VARCHAR(50),
    TypeOfAdmission VARCHAR(50),
    RoomNo VARCHAR(10),
    Field1 VARCHAR(200),
    Field2 VARCHAR(200),
    DischargeDateTime DATETIME,
    DischargeSummary VARCHAR(500)
);

CREATE TABLE ipd_patient_summary (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    IPDRegistrationNumber INT,
    PrescriptionDetails VARCHAR(500),
    PrescriptionDate DATETIME,
    AdditionalComments VARCHAR(500)
);

CREATE TABLE report (
    ReportID INT AUTO_INCREMENT PRIMARY KEY,
    PatientID VARCHAR(10),
    ReportFor VARCHAR(100),
    IdentificationDocType VARCHAR(50),
    IdentificationDocNumber VARCHAR(50),
    AppointmentID INT,
    ReportFileName VARCHAR(200),
    SampleCollectedOn DATETIME,
    ReportGeneratedOn DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    TestName VARCHAR(100),
    Field1 INT,
    Field2 VARCHAR(100),
    IsFinalReport BOOLEAN,
    AdditionalComments VARCHAR(500)
);

CREATE TABLE test_only_patients (
    TestPatientID INT AUTO_INCREMENT PRIMARY KEY,
    AppointmentID INT,
    PatientIDText VARCHAR(50),
    PatientName VARCHAR(150),
    DoctorID INT,
    DepartmentID INT,
    Mobile VARCHAR(15),
    Age INT,
    Sex VARCHAR(5),
    PatientType VARCHAR(25),
    ReferredBy VARCHAR(100),
    IdentificationDocType VARCHAR(50),
    IdentificationDocNumber VARCHAR(50),
    SampleCollectedOn DATETIME,
    ReportGeneratedOn DATETIME,
    PaymentAmount INT,
    AdditionalComments VARCHAR(250),
    TestDetails JSON,
    CreatedOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP 
);

CREATE TABLE staff (
    StaffID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(50) NOT NULL,
    DateOfBirth DATE,
    Gender VARCHAR(20),
    MaritalStatus VARCHAR(20),
    Nationality VARCHAR(20),
    Phone VARCHAR(15),
    Email VARCHAR(100) UNIQUE,
    Address VARCHAR(250),
    JobTitle VARCHAR(50),
    Department VARCHAR(100),
    JoinDate DATE NOT NULL,
    IsManager BOOLEAN DEFAULT FALSE,
    ManagerID INT,
    EcName VARCHAR(100),
    EcRelationship VARCHAR(50),
    EcContact VARCHAR(15),
    Field1 VARCHAR(50),
    Field2 VARCHAR(50),
    Field3 INT
);

CREATE TABLE stock_audit (
    AuditID INT AUTO_INCREMENT PRIMARY KEY,
    RecordID INT NOT NULL DEFAULT 0,
    AuditType VARCHAR(50) NOT NULL,
    CreatedOn DATETIME,
    CreatedBy INT,
    Details VARCHAR(350),
    ItemName VARCHAR(50),
    ItemQuantity INT
);
