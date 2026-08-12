delimiter $$
CREATE DEFINER=`root`@`localhost` PROCEDURE `SP_BookAppointment`(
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
END $$
DELIMITER ;