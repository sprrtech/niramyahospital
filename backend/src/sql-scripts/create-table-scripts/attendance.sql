-- Attendance table for tracking daily attendance of doctors and staff
-- AttendanceType values: 'Present', 'Absent', 'HalfDayFirst', 'HalfDaySecond', 'Leave', 'Overtime', 'Holiday', 'WeekOff'
-- PersonType values: 'Doctor', 'Staff'

CREATE TABLE attendance (
    AttendanceID INT AUTO_INCREMENT PRIMARY KEY,
    PersonType VARCHAR(10) NOT NULL,            -- 'Doctor' or 'Staff'
    DoctorID INT NULL,                          -- FK to doctors.DoctorID (set when PersonType = 'Doctor')
    StaffID INT NULL,                           -- FK to staff.StaffID (set when PersonType = 'Staff')
    AttendanceDate DATE NOT NULL,               -- The date of attendance
    AttendanceType VARCHAR(20) NOT NULL,        -- 'Present', 'Absent', 'HalfDayFirst', 'HalfDaySecond', 'Leave', 'Overtime', 'Holiday', 'WeekOff'
    CheckIn DATETIME NULL,                      -- Optional check-in time
    CheckOut DATETIME NULL,                     -- Optional check-out time
    OvertimeHours DECIMAL(4,2) NULL,            -- Overtime hours (applicable when AttendanceType = 'Overtime')
    LeaveType VARCHAR(50) NULL,                 -- e.g. 'Sick', 'Casual', 'Earned' (applicable when AttendanceType = 'Leave')
    Remarks VARCHAR(250) NULL,
    Field1 VARCHAR(200) NULL,
    Field2 VARCHAR(200) NULL,
    CreatedOn DATETIME DEFAULT CURRENT_TIMESTAMP,
    CreatedBy INT NULL,
    LastUpdatedOn DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    LastUpdatedBy INT NULL,

    -- Prevent duplicate attendance record for same person on same date
    UNIQUE KEY uq_attendance (PersonType, DoctorID, StaffID, AttendanceDate)
);

ALTER TABLE appointments
    ADD COLUMN QueueNumber INT NULL,
    ADD COLUMN QueueStatus VARCHAR(20) NOT NULL DEFAULT 'Waiting';

