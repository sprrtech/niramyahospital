delimiter $$
CREATE DEFINER=`root`@`localhost` PROCEDURE `SP_GetDepartmentsForAutoComplete`(
    IN Name VARCHAR(255),
	IN PageNumber INT,
    IN PageSize INT
  )
BEGIN
	DECLARE offset_value INT;
    DECLARE limit_value INT;

    -- Calculate the offset and limit
    SET offset_value = (PageNumber - 1) * PageSize;
    SET limit_value = PageSize;
    SELECT COUNT(*) AS Count
    FROM departments
    WHERE DepartmentName LIKE CONCAT('%', Name, '%');

    SELECT DepartmentID, DepartmentName
    FROM departments
    WHERE DepartmentName LIKE CONCAT('%', Name, '%')
    ORDER BY DepartmentName
    LIMIT offset_value, limit_value;
END $$
DELIMITER ;
