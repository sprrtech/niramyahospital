delimiter $$
CREATE DEFINER=`u436236262_isdevteam`@`%` PROCEDURE `SP_GetDashboardData`()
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
END $$
DELIMITER ;
