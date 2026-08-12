CREATE TABLE patients (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    PatientID VARCHAR(50),
    Name VARCHAR(100) NOT NULL,
    Mobile VARCHAR(15),
    RegistrationFor VARCHAR(25) DEFAULT 'Self',
    Email VARCHAR(100),
    Gender VARCHAR(20),
    Age INT,
    DateOfBirth DATETIME,
    Occupation VARCHAR(50),
    AltContact VARCHAR(15),
    MaritalStatus VARCHAR(20),
    CurrentAddress VARCHAR(250),
    PermanentAddress VARCHAR(250),
    -- identification details
    NationalIDType VARCHAR(50),
    NationalIDNumber VARCHAR(50),
    ReferrelSource VARCHAR(20),
    PaymentMethod VARCHAR(20),
    -- emergency contact
    EcName VARCHAR(100),
    EcRelationship VARCHAR(50),
    EcContactNumber VARCHAR(15),
    -- medical history
    BloodGroup VARCHAR(5),
    KnownAllergies VARCHAR(150),
    ChronicConditions VARCHAR(150),
    CurrentMedications VARCHAR(250),
    PastSurgeries VARCHAR(150),
    FamilyMedicalHistory VARCHAR(150),
    PreviousHospitalizationDate DATETIME,
    PreviousHospitalizationDetails VARCHAR(250)
    -- visit details (should go in appointments)
);
