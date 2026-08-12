-- ============================================================
-- Blood Bank Module
-- ============================================================

-- Tracks each unit added to the blood bank (donations / procurements)
CREATE TABLE blood_bank_stock (
    StockID         INT AUTO_INCREMENT PRIMARY KEY,
    BloodGroup      VARCHAR(5)   NOT NULL,          -- A+, A-, B+, B-, AB+, AB-, O+, O-
    Units           INT          NOT NULL,           -- Number of units added
    Source          VARCHAR(50)  NULL,               -- e.g. 'Donor', 'Purchase', 'Transfer'
    DonorName       VARCHAR(100) NULL,
    DonorMobile     VARCHAR(15)  NULL,
    CollectedOn     DATE         NOT NULL,           -- Date blood was collected / received
    ExpiryDate      DATE         NULL,               -- Blood unit expiry date
    BagNo           VARCHAR(50)  NULL,               -- Bag/unit reference number
    Remarks         VARCHAR(250) NULL,
    Field1          VARCHAR(200) NULL,
    Field2          VARCHAR(200) NULL,
    CreatedOn       DATETIME     DEFAULT CURRENT_TIMESTAMP,
    CreatedBy       INT          NULL,
    LastUpdatedOn   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    LastUpdatedBy   INT          NULL
);

-- Tracks each unit assigned (issued) to a patient
CREATE TABLE blood_bank_assignments (
    AssignmentID    INT AUTO_INCREMENT PRIMARY KEY,
    BloodGroup      VARCHAR(5)   NOT NULL,
    Units           INT          NOT NULL,           -- Number of units issued
    PatientID       INT          NULL,               -- FK → patients.ID (internal patient)
    PatientName     VARCHAR(100) NULL,               -- For external / walk-in patients
    PatientMobile   VARCHAR(15)  NULL,
    AppointmentID   INT          NULL,               -- Optional link to appointment
    IPDRegNo        INT          NULL,               -- Optional link to IPD admission
    AssignedOn      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Purpose         VARCHAR(100) NULL,               -- e.g. 'Surgery', 'Transfusion', 'Emergency'
    AssignedBy      INT          NULL,               -- UserID of staff who assigned
    Remarks         VARCHAR(250) NULL,
    Field1          VARCHAR(200) NULL,
    Field2          VARCHAR(200) NULL,
    CreatedOn       DATETIME     DEFAULT CURRENT_TIMESTAMP,
    CreatedBy       INT          NULL,
    LastUpdatedOn   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    LastUpdatedBy   INT          NULL
);

-- Indexes for fast lookups
CREATE INDEX idx_bbs_bloodgroup   ON blood_bank_stock       (BloodGroup, CollectedOn);
CREATE INDEX idx_bba_bloodgroup   ON blood_bank_assignments (BloodGroup, AssignedOn);
CREATE INDEX idx_bba_patient      ON blood_bank_assignments (PatientID);
