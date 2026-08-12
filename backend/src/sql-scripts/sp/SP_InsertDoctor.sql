delimiter $$
CREATE DEFINER=`root`@`localhost` PROCEDURE `SP_InsertDoctor`(
    IN p_name VARCHAR(255),
    IN p_mobile VARCHAR(20),
    IN p_specialty VARCHAR(255),
    IN p_joined_on DATE,
    IN p_total_exp_in_yrs INT,
    IN p_departments VARCHAR(255),
    IN p_opd_fee DECIMAL(10, 2),
    IN p_room_no VARCHAR(10),
    OUT DoctorID INT
)
BEGIN
	INSERT INTO doctors (Name, Mobile, Speciality, JoinedOn, TotalExpInYrs, Departments, OPDFee, RoomNo)
    VALUES (p_name, p_mobile, p_specialty, p_joined_on, p_total_exp_in_yrs, p_departments, p_opd_fee, p_room_no);
    
    SET DoctorID = LAST_INSERT_ID();
END $$
DELIMITER ;
