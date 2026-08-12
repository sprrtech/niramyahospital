-- Queue system migration
-- Run this script once to add queue support to the existing appointments table.

-- Step 1: Add QueueNumber and QueueStatus columns to appointments
ALTER TABLE appointments
    ADD COLUMN QueueNumber INT NULL COMMENT 'Auto-assigned daily queue number per doctor',
    ADD COLUMN QueueStatus VARCHAR(20) NOT NULL DEFAULT 'Waiting'
        COMMENT 'Waiting | Called | InConsultation | Done | Skipped | Cancelled';

-- Step 2: Index for fast daily queue lookups
CREATE INDEX idx_appointments_queue
    ON appointments (PrefferedDoctorID, AppointmentDate, QueueStatus);

-- -----------------------------------------------------------------------
-- Step 3: Update SP_BookAppointment to auto-assign QueueNumber
-- Drop and recreate with queue number logic.
-- -----------------------------------------------------------------------
DROP PROCEDURE IF EXISTS SP_BookAppointment;

DELIMITER $$
CREATE PROCEDURE SP_BookAppointment(
    IN p_PatientID       INT,
    IN p_PrefferedDoctorID INT,
    IN p_DepartmentID    INT,
    IN p_AppointmentDateTime DATETIME,
    IN p_ReasonForVisit  VARCHAR(255),
    IN p_Remarks         TEXT,
    IN p_IsEmergency     BOOLEAN
)
BEGIN
    DECLARE v_QueueNumber INT DEFAULT 1;

    -- Calculate next queue number for this doctor on this date
    SELECT COALESCE(MAX(QueueNumber), 0) + 1
    INTO v_QueueNumber
    FROM appointments
    WHERE PrefferedDoctorID = p_PrefferedDoctorID
      AND DATE(AppointmentDate) = DATE(p_AppointmentDateTime);

    -- Emergency appointments jump to queue position 1 and shift others
    IF p_IsEmergency THEN
        UPDATE appointments
        SET QueueNumber = QueueNumber + 1
        WHERE PrefferedDoctorID = p_PrefferedDoctorID
          AND DATE(AppointmentDate) = DATE(p_AppointmentDateTime)
          AND QueueStatus IN ('Waiting', 'Called');

        SET v_QueueNumber = 1;
    END IF;

    INSERT INTO appointments (
        PatientID,
        DepartmentID,
        PrefferedDoctorID,
        AppointmentDate,
        ReasonForVisit,
        Remarks,
        StatusAtDoctor,
        StatusAtLab,
        IsEmergency,
        QueueNumber,
        QueueStatus
    )
    VALUES (
        p_PatientID,
        p_DepartmentID,
        p_PrefferedDoctorID,
        p_AppointmentDateTime,
        p_ReasonForVisit,
        p_Remarks,
        'New',
        'New',
        p_IsEmergency,
        v_QueueNumber,
        'Waiting'
    );

    SELECT LAST_INSERT_ID() AS AppointmentID, v_QueueNumber AS QueueNumber;
END $$
DELIMITER ;
