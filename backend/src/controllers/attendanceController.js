import { format, parseISO } from 'date-fns';
import pool from '../config/db.js';

// Valid attendance types
const VALID_ATTENDANCE_TYPES = [
    'Present',
    'Absent',
    'HalfDayFirst',   // First half present
    'HalfDaySecond',  // Second half present
    'Leave',
    'Overtime',
    'Holiday',
    'WeekOff',
];

const VALID_PERSON_TYPES = ['Doctor', 'Staff'];

/**
 * GET /Attendance/GetAttendanceSheet
 * Fetches all doctors and staff with their attendance status for a given month/date range.
 * If no attendance record exists for a person on a date, they appear with AttendanceType = null.
 */
export const getAttendanceSheet = async (req, res) => {
    const { Month, Year, AttendanceDate, PersonType } = req.body;

    // Require either a specific date or a month+year
    if (!AttendanceDate && !(Month && Year)) {
        return res.status(400).json({
            IsSuccess: false,
            Message: 'Provide either AttendanceDate or both Month and Year',
        });
    }

    try {
        let dateFilter = '';
        let dateParams = [];

        if (AttendanceDate) {
            dateFilter = 'AND a.AttendanceDate = ?';
            dateParams = [AttendanceDate];
        } else {
            dateFilter = 'AND MONTH(a.AttendanceDate) = ? AND YEAR(a.AttendanceDate) = ?';
            dateParams = [Month, Year];
        }

        const results = [];

        // Fetch doctor attendance (unless PersonType is explicitly 'Staff')
        if (!PersonType || PersonType === 'Doctor') {
            const [doctorRows] = await pool.query(
                `SELECT
                    'Doctor' AS PersonType,
                    d.DoctorID AS PersonID,
                    d.Name AS PersonName,
                    d.Speciality,
                    dept.DepartmentName,
                    a.AttendanceID,
                    a.AttendanceDate,
                    a.AttendanceType,
                    a.CheckIn,
                    a.CheckOut,
                    a.OvertimeHours,
                    a.LeaveType,
                    a.Remarks
                FROM doctors d
                LEFT JOIN departments dept ON d.Departments = dept.DepartmentID
                LEFT JOIN attendance a
                    ON a.DoctorID = d.DoctorID
                    AND a.PersonType = 'Doctor'
                    ${dateFilter}
                ORDER BY d.Name, a.AttendanceDate`,
                dateParams
            );
            results.push(...doctorRows);
        }

        // Fetch staff attendance (unless PersonType is explicitly 'Doctor')
        if (!PersonType || PersonType === 'Staff') {
            const [staffRows] = await pool.query(
                `SELECT
                    'Staff' AS PersonType,
                    s.StaffID AS PersonID,
                    s.Name AS PersonName,
                    s.JobTitle AS Speciality,
                    dept.DepartmentName,
                    a.AttendanceID,
                    a.AttendanceDate,
                    a.AttendanceType,
                    a.CheckIn,
                    a.CheckOut,
                    a.OvertimeHours,
                    a.LeaveType,
                    a.Remarks
                FROM staff s
                LEFT JOIN departments dept ON s.Department = dept.DepartmentID
                LEFT JOIN attendance a
                    ON a.StaffID = s.StaffID
                    AND a.PersonType = 'Staff'
                    ${dateFilter}
                ORDER BY s.Name, a.AttendanceDate`,
                dateParams
            );
            results.push(...staffRows);
        }

        return res.json({
            Count: results.length,
            Data: results,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

/**
 * POST /Attendance/Insert
 * Record attendance for a single doctor or staff member.
 */
export const recordAttendance = async (req, res) => {
    const {
        PersonType,
        PersonID,
        AttendanceDate,
        AttendanceType,
        CheckIn,
        CheckOut,
        OvertimeHours,
        LeaveType,
        Remarks,
        CreatedBy,
    } = req.body;

    // Validation
    if (!PersonType || !VALID_PERSON_TYPES.includes(PersonType)) {
        return res.status(400).json({
            IsSuccess: false,
            Message: `PersonType is required and must be one of: ${VALID_PERSON_TYPES.join(', ')}`,
        });
    }
    if (!PersonID) {
        return res.status(400).json({ IsSuccess: false, Message: 'PersonID is required' });
    }
    if (!AttendanceDate) {
        return res.status(400).json({ IsSuccess: false, Message: 'AttendanceDate is required' });
    }
    if (!AttendanceType || !VALID_ATTENDANCE_TYPES.includes(AttendanceType)) {
        return res.status(400).json({
            IsSuccess: false,
            Message: `AttendanceType is required and must be one of: ${VALID_ATTENDANCE_TYPES.join(', ')}`,
        });
    }

    const DoctorID = PersonType === 'Doctor' ? PersonID : null;
    const StaffID = PersonType === 'Staff' ? PersonID : null;
    const _checkIn = CheckIn ? format(parseISO(CheckIn), 'yyyy-MM-dd HH:mm:ss') : null;
    const _checkOut = CheckOut ? format(parseISO(CheckOut), 'yyyy-MM-dd HH:mm:ss') : null;

    try {
        const [existing] = await pool.query(
            `SELECT AttendanceID FROM attendance
             WHERE PersonType = ? AND DoctorID <=> ? AND StaffID <=> ? AND AttendanceDate = ?`,
            [PersonType, DoctorID, StaffID, AttendanceDate]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                IsSuccess: false,
                Message: `Attendance already recorded for this ${PersonType} on ${AttendanceDate}. Use Update to modify.`,
            });
        }

        const [result] = await pool.query(
            `INSERT INTO attendance
                (PersonType, DoctorID, StaffID, AttendanceDate, AttendanceType, CheckIn, CheckOut, OvertimeHours, LeaveType, Remarks, CreatedBy)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [PersonType, DoctorID, StaffID, AttendanceDate, AttendanceType, _checkIn, _checkOut, OvertimeHours ?? null, LeaveType ?? null, Remarks ?? null, CreatedBy ?? null]
        );

        return res.json({
            IsSuccess: true,
            Message: 'Attendance recorded successfully',
            AttendanceID: result.insertId,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

/**
 * POST /Attendance/BulkInsert
 * Record attendance for multiple doctors/staff in one call (e.g., mark all present for a day).
 * Body: { Records: [{ PersonType, PersonID, AttendanceDate, AttendanceType, ... }] }
 */
export const bulkRecordAttendance = async (req, res) => {
    const { Records, CreatedBy } = req.body;

    if (!Array.isArray(Records) || Records.length === 0) {
        return res.status(400).json({ IsSuccess: false, Message: 'Records array is required and cannot be empty' });
    }

    // Validate each record
    for (let i = 0; i < Records.length; i++) {
        const r = Records[i];
        if (!VALID_PERSON_TYPES.includes(r.PersonType)) {
            return res.status(400).json({ IsSuccess: false, Message: `Record[${i}]: Invalid PersonType '${r.PersonType}'` });
        }
        if (!r.PersonID) {
            return res.status(400).json({ IsSuccess: false, Message: `Record[${i}]: PersonID is required` });
        }
        if (!r.AttendanceDate) {
            return res.status(400).json({ IsSuccess: false, Message: `Record[${i}]: AttendanceDate is required` });
        }
        if (!VALID_ATTENDANCE_TYPES.includes(r.AttendanceType)) {
            return res.status(400).json({ IsSuccess: false, Message: `Record[${i}]: Invalid AttendanceType '${r.AttendanceType}'` });
        }
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        let inserted = 0;
        let skipped = 0;

        for (const r of Records) {
            const DoctorID = r.PersonType === 'Doctor' ? r.PersonID : null;
            const StaffID = r.PersonType === 'Staff' ? r.PersonID : null;
            const _checkIn = r.CheckIn ? format(parseISO(r.CheckIn), 'yyyy-MM-dd HH:mm:ss') : null;
            const _checkOut = r.CheckOut ? format(parseISO(r.CheckOut), 'yyyy-MM-dd HH:mm:ss') : null;

            // Use INSERT IGNORE to skip duplicates silently
            const [result] = await connection.query(
                `INSERT IGNORE INTO attendance
                    (PersonType, DoctorID, StaffID, AttendanceDate, AttendanceType, CheckIn, CheckOut, OvertimeHours, LeaveType, Remarks, CreatedBy)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [r.PersonType, DoctorID, StaffID, r.AttendanceDate, r.AttendanceType, _checkIn, _checkOut, r.OvertimeHours ?? null, r.LeaveType ?? null, r.Remarks ?? null, CreatedBy ?? null]
            );

            if (result.affectedRows > 0) inserted++;
            else skipped++;
        }

        await connection.commit();
        return res.json({
            IsSuccess: true,
            Message: `Bulk attendance recorded. Inserted: ${inserted}, Skipped (duplicates): ${skipped}`,
            Inserted: inserted,
            Skipped: skipped,
        });
    } catch (err) {
        await connection.rollback();
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    } finally {
        connection.release();
    }
};

/**
 * POST /Attendance/Update
 * Update an existing attendance record by AttendanceID.
 */
export const updateAttendance = async (req, res) => {
    const {
        AttendanceID,
        AttendanceType,
        CheckIn,
        CheckOut,
        OvertimeHours,
        LeaveType,
        Remarks,
        LastUpdatedBy,
    } = req.body;

    if (!AttendanceID) {
        return res.status(400).json({ IsSuccess: false, Message: 'AttendanceID is required' });
    }
    if (AttendanceType && !VALID_ATTENDANCE_TYPES.includes(AttendanceType)) {
        return res.status(400).json({
            IsSuccess: false,
            Message: `AttendanceType must be one of: ${VALID_ATTENDANCE_TYPES.join(', ')}`,
        });
    }

    try {
        const [rows] = await pool.query('SELECT * FROM attendance WHERE AttendanceID = ?', [AttendanceID]);
        const record = rows[0];

        if (!record) {
            return res.json({
                IsSuccess: false,
                Message: `No attendance record found for AttendanceID ${AttendanceID}`,
            });
        }

        const _checkIn = CheckIn ? format(parseISO(CheckIn), 'yyyy-MM-dd HH:mm:ss') : record.CheckIn;
        const _checkOut = CheckOut ? format(parseISO(CheckOut), 'yyyy-MM-dd HH:mm:ss') : record.CheckOut;

        await pool.query(
            `UPDATE attendance SET
                AttendanceType = ?,
                CheckIn = ?,
                CheckOut = ?,
                OvertimeHours = ?,
                LeaveType = ?,
                Remarks = ?,
                LastUpdatedBy = ?
             WHERE AttendanceID = ?`,
            [
                AttendanceType ?? record.AttendanceType,
                _checkIn,
                _checkOut,
                OvertimeHours !== undefined ? OvertimeHours : record.OvertimeHours,
                LeaveType !== undefined ? LeaveType : record.LeaveType,
                Remarks !== undefined ? Remarks : record.Remarks,
                LastUpdatedBy ?? null,
                AttendanceID,
            ]
        );

        return res.json({ IsSuccess: true, Message: 'Attendance updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

/**
 * POST /Attendance/DeleteByID
 * Delete an attendance record by AttendanceID.
 */
export const deleteAttendanceByID = async (req, res) => {
    const { AttendanceID } = req.body;

    if (!AttendanceID) {
        return res.status(400).json({ IsSuccess: false, Message: 'AttendanceID is required' });
    }

    try {
        const [result] = await pool.query('DELETE FROM attendance WHERE AttendanceID = ?', [AttendanceID]);
        if (result.affectedRows > 0) {
            return res.json({ IsSuccess: true, Message: 'Attendance record deleted successfully' });
        }
        return res.json({ IsSuccess: false, Message: `No record found for AttendanceID ${AttendanceID}` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

/**
 * POST /Attendance/Search
 * Search/filter attendance records with various filters.
 */
export const searchAttendance = async (req, res) => {
    const {
        PersonType,
        PersonID,
        AttendanceDate,
        FromDate,
        ToDate,
        Month,
        Year,
        AttendanceType,
        DepartmentID,
    } = req.body;

    try {
        let conditions = [];
        let params = [];

        if (PersonType) {
            conditions.push('a.PersonType = ?');
            params.push(PersonType);
        }
        if (PersonID && PersonType === 'Doctor') {
            conditions.push('a.DoctorID = ?');
            params.push(PersonID);
        }
        if (PersonID && PersonType === 'Staff') {
            conditions.push('a.StaffID = ?');
            params.push(PersonID);
        }
        if (AttendanceDate) {
            conditions.push('a.AttendanceDate = ?');
            params.push(AttendanceDate);
        }
        if (FromDate) {
            conditions.push('a.AttendanceDate >= ?');
            params.push(FromDate);
        }
        if (ToDate) {
            conditions.push('a.AttendanceDate <= ?');
            params.push(ToDate);
        }
        if (Month) {
            conditions.push('MONTH(a.AttendanceDate) = ?');
            params.push(Month);
        }
        if (Year) {
            conditions.push('YEAR(a.AttendanceDate) = ?');
            params.push(Year);
        }
        if (AttendanceType) {
            conditions.push('a.AttendanceType = ?');
            params.push(AttendanceType);
        }
        if (DepartmentID) {
            conditions.push('(d.Departments = ? OR s.Department = ?)');
            params.push(DepartmentID, DepartmentID);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

        const query = `
            SELECT
                a.*,
                CASE
                    WHEN a.PersonType = 'Doctor' THEN d.Name
                    WHEN a.PersonType = 'Staff'  THEN s.Name
                END AS PersonName,
                CASE
                    WHEN a.PersonType = 'Doctor' THEN d.Speciality
                    WHEN a.PersonType = 'Staff'  THEN s.JobTitle
                END AS Role,
                CASE
                    WHEN a.PersonType = 'Doctor' THEN dept_d.DepartmentName
                    WHEN a.PersonType = 'Staff'  THEN dept_s.DepartmentName
                END AS DepartmentName
            FROM attendance a
            LEFT JOIN doctors d ON a.DoctorID = d.DoctorID
            LEFT JOIN staff s ON a.StaffID = s.StaffID
            LEFT JOIN departments dept_d ON d.Departments = dept_d.DepartmentID
            LEFT JOIN departments dept_s ON s.Department = dept_s.DepartmentID
            ${whereClause}
            ORDER BY a.AttendanceDate DESC, PersonName ASC
        `;

        const [rows] = await pool.query(query, params);

        return res.json({
            Count: rows.length,
            Data: rows,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

/**
 * POST /Attendance/GetByID/:attendanceID
 * Get a single attendance record by AttendanceID.
 */
export const getAttendanceByID = async (req, res) => {
    const { attendanceID } = req.params;

    try {
        const [rows] = await pool.query(
            `SELECT
                a.*,
                CASE WHEN a.PersonType = 'Doctor' THEN d.Name ELSE s.Name END AS PersonName
             FROM attendance a
             LEFT JOIN doctors d ON a.DoctorID = d.DoctorID
             LEFT JOIN staff s ON a.StaffID = s.StaffID
             WHERE a.AttendanceID = ?`,
            [attendanceID]
        );

        if (rows.length > 0) {
            return res.json(rows[0]);
        }
        return res.json({
            IsSuccess: false,
            Message: `No attendance record found for AttendanceID ${attendanceID}`,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

/**
 * POST /Attendance/Summary
 * Monthly attendance summary per person — count of each AttendanceType for a given month/year.
 */
export const getAttendanceSummary = async (req, res) => {
    const { Month, Year, PersonType } = req.body;

    if (!Month || !Year) {
        return res.status(400).json({ IsSuccess: false, Message: 'Month and Year are required' });
    }

    try {
        let personFilter = '';
        let params = [Month, Year];

        if (PersonType) {
            personFilter = 'AND a.PersonType = ?';
            params.push(PersonType);
        }

        const [rows] = await pool.query(
            `SELECT
                a.PersonType,
                CASE WHEN a.PersonType = 'Doctor' THEN a.DoctorID ELSE a.StaffID END AS PersonID,
                CASE WHEN a.PersonType = 'Doctor' THEN d.Name ELSE s.Name END AS PersonName,
                CASE WHEN a.PersonType = 'Doctor' THEN dept_d.DepartmentName ELSE dept_s.DepartmentName END AS DepartmentName,
                SUM(CASE WHEN a.AttendanceType = 'Present'      THEN 1 ELSE 0 END) AS Present,
                SUM(CASE WHEN a.AttendanceType = 'Absent'       THEN 1 ELSE 0 END) AS Absent,
                SUM(CASE WHEN a.AttendanceType = 'HalfDayFirst' THEN 1 ELSE 0 END) AS HalfDayFirst,
                SUM(CASE WHEN a.AttendanceType = 'HalfDaySecond'THEN 1 ELSE 0 END) AS HalfDaySecond,
                SUM(CASE WHEN a.AttendanceType = 'Leave'        THEN 1 ELSE 0 END) AS Leave,
                SUM(CASE WHEN a.AttendanceType = 'Overtime'     THEN 1 ELSE 0 END) AS Overtime,
                SUM(CASE WHEN a.AttendanceType = 'Holiday'      THEN 1 ELSE 0 END) AS Holiday,
                SUM(CASE WHEN a.AttendanceType = 'WeekOff'      THEN 1 ELSE 0 END) AS WeekOff,
                COALESCE(SUM(a.OvertimeHours), 0) AS TotalOvertimeHours,
                COUNT(a.AttendanceID) AS TotalRecorded
             FROM attendance a
             LEFT JOIN doctors d ON a.DoctorID = d.DoctorID
             LEFT JOIN staff s ON a.StaffID = s.StaffID
             LEFT JOIN departments dept_d ON d.Departments = dept_d.DepartmentID
             LEFT JOIN departments dept_s ON s.Department = dept_s.DepartmentID
             WHERE MONTH(a.AttendanceDate) = ? AND YEAR(a.AttendanceDate) = ?
             ${personFilter}
             GROUP BY a.PersonType, PersonID, PersonName, DepartmentName
             ORDER BY a.PersonType, PersonName`,
            params
        );

        return res.json({
            Count: rows.length,
            Month,
            Year,
            Data: rows,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};
