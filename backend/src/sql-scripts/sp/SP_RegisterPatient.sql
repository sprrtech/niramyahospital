delimiter $$
CREATE DEFINER=`root`@`localhost` PROCEDURE `SP_RegisterPatient`(IN json_data JSON, OUT new_patient_id INT)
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
END $$
DELIMITER ;
