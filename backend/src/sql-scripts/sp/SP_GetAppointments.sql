CREATE DEFINER=`u436236262_isdevteam`@`%` PROCEDURE `SP_GetAppointments`(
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
