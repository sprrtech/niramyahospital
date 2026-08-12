delimiter $$
CREATE DEFINER=`root`@`localhost` PROCEDURE `SP_UpdateDoctorPrecsriptionByAppointmentID`(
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
END $$
DELIMITER ;
