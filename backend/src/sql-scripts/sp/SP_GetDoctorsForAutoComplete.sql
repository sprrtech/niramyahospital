delimiter $$
CREATE DEFINER=`root`@`localhost` PROCEDURE `SP_GetDoctorsForAutoComplete`(
    IN DoctorName VARCHAR(255),
    IN PageNumber INT,
    IN PageSize INT
  )
BEGIN
	DECLARE offset_value INT;
    DECLARE limit_value INT;

    -- Calculate the offset and limit
    SET offset_value = (PageNumber - 1) * PageSize;
    SET limit_value = PageSize;
    -- Return the count of doctors matching the search term
    SELECT COUNT(*) AS Count
    FROM doctors doctors
    WHERE doctors.Name LIKE CONCAT('%', DoctorName, '%');
    
    -- Return the doctor details with pagination
    SELECT DoctorID, Name, Available
    FROM doctors
    WHERE doctors.Name LIKE CONCAT('%', DoctorName, '%')
    ORDER BY Name
    LIMIT offset_value, limit_value;
END $$
DELIMITER ;
