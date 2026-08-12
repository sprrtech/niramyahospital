delimiter $$
CREATE DEFINER=`root`@`localhost` PROCEDURE `SP_SearchPatient`(
IN searchTerm VARCHAR(15)
)
BEGIN
    SELECT * FROM patients
    WHERE PatientID = searchTerm OR Mobile = searchTerm;
END $$
DELIMITER ;
