delimiter $$
CREATE DEFINER=`root`@`localhost` PROCEDURE `SP_GetAppointmentSlipData`(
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
END $$
DELIMITER ;
