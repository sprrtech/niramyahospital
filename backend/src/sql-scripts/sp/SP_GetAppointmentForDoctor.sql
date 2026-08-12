delimiter $$
CREATE DEFINER=`u436236262_isdevteam`@`%` PROCEDURE `SP_GetAppointmentForDoctor`(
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
END $$
DELIMITER ;