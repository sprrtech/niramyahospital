delimiter $$
CREATE DEFINER=`root`@`localhost` PROCEDURE `SP_GetPatientSearchAll`(
    IN Name VARCHAR(50),
    IN PatientID VARCHAR(15),
    IN Mobile VARCHAR(15),
    IN PageNumber INT,
    IN PageSize INT
)
BEGIN
    DECLARE offset_value INT;
    DECLARE limit_value INT;

    SET offset_value = (PageNumber - 1) * PageSize;
    SET limit_value = PageSize;

    -- Get the total count of records based on the filter
    SELECT COUNT(*) AS 'RowCount'
    FROM patients
    WHERE 
        (Name IS NULL OR patients.Name LIKE CONCAT('%', Name, '%'))
        AND (PatientID IS NULL OR patients.PatientID = PatientID)
        AND (Mobile IS NULL OR patients.Mobile = Mobile);

    -- Select the matching records with pagination
    SELECT *
    FROM patients
    WHERE 
        (Name IS NULL OR patients.Name LIKE CONCAT('%', Name, '%'))
        AND (PatientID IS NULL OR patients.PatientID = PatientID)
        AND (Mobile IS NULL OR patients.Mobile = Mobile)
    LIMIT limit_value OFFSET offset_value;
END $$
DELIMITER ;
