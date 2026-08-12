CREATE TABLE users (
    UserID INT AUTO_INCREMENT PRIMARY KEY,        -- Unique ID for each user
    FirstName VARCHAR(50) NOT NULL,
    LastName VARCHAR(50) NOT NULL,
    Username VARCHAR(50) NOT NULL UNIQUE,          -- Username (unique for each user)
    Mobile VARCHAR(15) NOT NULL,
    Email VARCHAR(255) NOT NULL UNIQUE,             -- Email (unique for each user)
    Password VARCHAR(255) NOT NULL,            -- Hashed password
    CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,  -- Timestamp when the user was created
    UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP  -- Timestamp for last update
);

CREATE TABLE roles (
    RoleID INT AUTO_INCREMENT PRIMARY KEY,         -- Unique ID for each role
    RoleName VARCHAR(255) NOT NULL UNIQUE,          -- Name of the role (e.g., Admin, User)
    Description TEXT,                               -- Description of the role
    CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,  -- Timestamp when the user was created
    UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP  -- Timestamp for last update
);

CREATE TABLE permissions (
    PermissionID INT AUTO_INCREMENT PRIMARY KEY,   -- Unique ID for each permission
    PermissionName VARCHAR(255) NOT NULL UNIQUE,    -- Name of the permission (e.g., "Create", "Delete")
    Description TEXT,                               -- Description of the permission
    CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,  -- Timestamp when the user was created
    UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP  -- Timestamp for last update
);

CREATE TABLE role_permissions (
    RoleID INT,                                     -- Foreign key to the Roles table
    PermissionID INT,                               -- Foreign key to the Permissions table
    CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,  -- Timestamp when the user was created
    UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP  -- Timestamp for last update
);

CREATE TABLE user_roles (
    UserID INT,                                     -- Foreign key to the Users table
    RoleID INT,                                     -- Foreign key to the Roles table
    AssignedAt DATETIME DEFAULT CURRENT_TIMESTAMP  -- Timestamp when the role was assigned to the user
);
