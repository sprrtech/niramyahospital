delimiter $$
CREATE DEFINER=`root`@`localhost` PROCEDURE `SP_AuthenticateUser`(
    IN Username VARCHAR(100)
)
BEGIN
	SELECT 
        users.*,
        user_roles.RoleID,
        roles.RoleName
    FROM users users
    LEFT JOIN user_roles user_roles ON user_roles.UserID = users.UserID
    LEFT JOIN roles roles ON user_roles.RoleID = roles.RoleID
   	WHERE users.Username = Username;
END $$
DELIMITER ;
