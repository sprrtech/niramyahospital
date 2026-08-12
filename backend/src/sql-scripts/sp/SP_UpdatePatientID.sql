delimiter $$
CREATE DEFINER=`root`@`localhost` PROCEDURE `SP_UpdatePatientID`(
IN id INT,
IN NewPatientID VARCHAR(50)
)
BEGIN
    UPDATE patients patients
    SET PatientID = NewPatientID
    WHERE patients.ID = id;
END $$
DELIMITER ;
