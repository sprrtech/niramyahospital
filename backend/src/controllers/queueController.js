import pool from '../config/db.js';
import { format, parseISO } from 'date-fns';

// Valid queue statuses and allowed transitions
const QUEUE_STATUSES = ['Waiting', 'Called', 'InConsultation', 'Done', 'Skipped', 'Cancelled'];

const ALLOWED_TRANSITIONS = {
    Waiting:        ['Called', 'Skipped', 'Cancelled'],
    Called:         ['InConsultation', 'Waiting', 'Skipped', 'Cancelled'],
    InConsultation: ['Done', 'Cancelled'],
    Done:           [],        // terminal
    Skipped:        ['Waiting', 'Cancelled'],
    Cancelled:      [],        // terminal
};

/**
 * GET /Queue/Today
 * The main display-screen endpoint.
 * Returns today's full queue grouped by doctor, ordered by QueueNumber.
 * Optionally filter by DoctorID or DepartmentID.
 */
export const getTodayQueue = async (req, res) => {
    const { DoctorID, DepartmentID, QueueStatus, Date: dateParam } = req.body;

    const targetDate = dateParam ? format(parseISO(dateParam), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd');

    try {
        let conditions = [`DATE(a.AppointmentDate) = ?`];
        let params = [targetDate];

        if (DoctorID) {
            conditions.push('a.PrefferedDoctorID = ?');
            params.push(DoctorID);
        }
        if (DepartmentID) {
            conditions.push('a.DepartmentID = ?');
            params.push(DepartmentID);
        }
        if (QueueStatus) {
            conditions.push('a.QueueStatus = ?');
            params.push(QueueStatus);
        }

        const whereClause = `WHERE ${conditions.join(' AND ')}`;

        const [rows] = await pool.query(
            `SELECT
                a.AppointmentID,
                a.QueueNumber,
                a.QueueStatus,
                a.AppointmentDate,
                a.IsEmergency,
                a.ReasonForVisit,
                a.StatusAtDoctor,
                a.StatusAtLab,
                a.StatusAtChemist,
                p.Name        AS PatientName,
                p.PatientID   AS PatientCode,
                p.Gender,
                p.Age,
                p.Mobile,
                d.DoctorID,
                d.Name        AS DoctorName,
                d.RoomNo,
                dept.DepartmentID,
                dept.DepartmentName
             FROM appointments a
             LEFT JOIN patients p    ON a.PatientID = p.ID
             LEFT JOIN doctors d     ON a.PrefferedDoctorID = d.DoctorID
             LEFT JOIN departments dept ON a.DepartmentID = dept.DepartmentID
             ${whereClause}
             ORDER BY a.PrefferedDoctorID, a.IsEmergency DESC, a.QueueNumber ASC`,
            params
        );

        // Group by doctor for the display screen
        const grouped = {};
        for (const row of rows) {
            const key = row.DoctorID ?? 'unassigned';
            if (!grouped[key]) {
                grouped[key] = {
                    DoctorID: row.DoctorID,
                    DoctorName: row.DoctorName,
                    RoomNo: row.RoomNo,
                    DepartmentName: row.DepartmentName,
                    Queue: [],
                };
            }
            grouped[key].Queue.push({
                AppointmentID:  row.AppointmentID,
                QueueNumber:    row.QueueNumber,
                QueueStatus:    row.QueueStatus,
                IsEmergency:    row.IsEmergency,
                AppointmentDate: row.AppointmentDate,
                PatientName:    row.PatientName,
                PatientCode:    row.PatientCode,
                Gender:         row.Gender,
                Age:            row.Age,
                Mobile:         row.Mobile,
                ReasonForVisit: row.ReasonForVisit,
                StatusAtDoctor: row.StatusAtDoctor,
                StatusAtLab:    row.StatusAtLab,
                StatusAtChemist: row.StatusAtChemist,
            });
        }

        return res.json({
            Date: targetDate,
            TotalAppointments: rows.length,
            Doctors: Object.values(grouped),
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

/**
 * POST /Queue/UpdateStatus
 * Move a single appointment to a new QueueStatus.
 * Validates allowed transitions to prevent invalid state changes.
 */
export const updateQueueStatus = async (req, res) => {
    const { AppointmentID, QueueStatus: newStatus } = req.body;

    if (!AppointmentID) {
        return res.status(400).json({ IsSuccess: false, Message: 'AppointmentID is required' });
    }
    if (!newStatus || !QUEUE_STATUSES.includes(newStatus)) {
        return res.status(400).json({
            IsSuccess: false,
            Message: `QueueStatus must be one of: ${QUEUE_STATUSES.join(', ')}`,
        });
    }

    try {
        const [rows] = await pool.query(
            'SELECT AppointmentID, QueueStatus, QueueNumber, PrefferedDoctorID FROM appointments WHERE AppointmentID = ?',
            [AppointmentID]
        );

        if (!rows.length) {
            return res.json({ IsSuccess: false, Message: `No appointment found for AppointmentID ${AppointmentID}` });
        }

        const current = rows[0];
        const allowed = ALLOWED_TRANSITIONS[current.QueueStatus] ?? [];

        if (!allowed.includes(newStatus)) {
            return res.status(400).json({
                IsSuccess: false,
                Message: `Cannot transition from '${current.QueueStatus}' to '${newStatus}'. Allowed: ${allowed.join(', ') || 'none (terminal state)'}`,
            });
        }

        await pool.query(
            'UPDATE appointments SET QueueStatus = ?, LastUpdatedOn = NOW() WHERE AppointmentID = ?',
            [newStatus, AppointmentID]
        );

        return res.json({
            IsSuccess: true,
            Message: `Queue status updated to '${newStatus}'`,
            AppointmentID,
            PreviousStatus: current.QueueStatus,
            NewStatus: newStatus,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

/**
 * POST /Queue/BulkUpdateStatus
 * Update QueueStatus for multiple appointments at once.
 * Useful for end-of-day bulk cancellation or marking all done.
 */
export const bulkUpdateQueueStatus = async (req, res) => {
    const { AppointmentIDs, QueueStatus: newStatus } = req.body;

    if (!Array.isArray(AppointmentIDs) || AppointmentIDs.length === 0) {
        return res.status(400).json({ IsSuccess: false, Message: 'AppointmentIDs array is required' });
    }
    if (!newStatus || !QUEUE_STATUSES.includes(newStatus)) {
        return res.status(400).json({
            IsSuccess: false,
            Message: `QueueStatus must be one of: ${QUEUE_STATUSES.join(', ')}`,
        });
    }

    try {
        const placeholders = AppointmentIDs.map(() => '?').join(', ');
        const [result] = await pool.query(
            `UPDATE appointments SET QueueStatus = ?, LastUpdatedOn = NOW()
             WHERE AppointmentID IN (${placeholders})`,
            [newStatus, ...AppointmentIDs]
        );

        return res.json({
            IsSuccess: true,
            Message: `Updated ${result.affectedRows} appointment(s) to '${newStatus}'`,
            AffectedRows: result.affectedRows,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

/**
 * POST /Queue/CallNext
 * Automatically calls the next Waiting patient for a given doctor.
 * Sets the current InConsultation patient to Done first (if any), then calls the next Waiting one.
 */
export const callNextInQueue = async (req, res) => {
    const { DoctorID, Date: dateParam } = req.body;

    if (!DoctorID) {
        return res.status(400).json({ IsSuccess: false, Message: 'DoctorID is required' });
    }

    const targetDate = dateParam ? format(parseISO(dateParam), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd');
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Mark current InConsultation as Done
        await connection.query(
            `UPDATE appointments SET QueueStatus = 'Done', LastUpdatedOn = NOW()
             WHERE PrefferedDoctorID = ? AND DATE(AppointmentDate) = ? AND QueueStatus = 'InConsultation'`,
            [DoctorID, targetDate]
        );

        // Find next Waiting patient (emergency first, then by queue number)
        const [waiting] = await connection.query(
            `SELECT AppointmentID, QueueNumber, IsEmergency
             FROM appointments
             WHERE PrefferedDoctorID = ?
               AND DATE(AppointmentDate) = ?
               AND QueueStatus = 'Waiting'
             ORDER BY IsEmergency DESC, QueueNumber ASC
             LIMIT 1`,
            [DoctorID, targetDate]
        );

        if (!waiting.length) {
            await connection.commit();
            return res.json({
                IsSuccess: true,
                Message: 'No more patients waiting in queue',
                NextPatient: null,
            });
        }

        const next = waiting[0];

        // Set to Called
        await connection.query(
            `UPDATE appointments SET QueueStatus = 'Called', LastUpdatedOn = NOW()
             WHERE AppointmentID = ?`,
            [next.AppointmentID]
        );

        // Fetch full details for the response
        const [details] = await connection.query(
            `SELECT a.AppointmentID, a.QueueNumber, a.QueueStatus, a.IsEmergency,
                    p.Name AS PatientName, p.PatientID AS PatientCode, p.Age, p.Gender,
                    d.RoomNo
             FROM appointments a
             LEFT JOIN patients p ON a.PatientID = p.ID
             LEFT JOIN doctors d ON a.PrefferedDoctorID = d.DoctorID
             WHERE a.AppointmentID = ?`,
            [next.AppointmentID]
        );

        await connection.commit();

        return res.json({
            IsSuccess: true,
            Message: `Token ${next.QueueNumber} called`,
            NextPatient: details[0] ?? null,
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
 * POST /Queue/ReorderQueue
 * Manually reorder the queue by providing a new ordered list of AppointmentIDs.
 * Reassigns QueueNumber 1..N in the given order.
 */
export const reorderQueue = async (req, res) => {
    const { AppointmentIDs } = req.body; // ordered array

    if (!Array.isArray(AppointmentIDs) || AppointmentIDs.length === 0) {
        return res.status(400).json({ IsSuccess: false, Message: 'AppointmentIDs array is required' });
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        for (let i = 0; i < AppointmentIDs.length; i++) {
            await connection.query(
                'UPDATE appointments SET QueueNumber = ?, LastUpdatedOn = NOW() WHERE AppointmentID = ?',
                [i + 1, AppointmentIDs[i]]
            );
        }

        await connection.commit();
        return res.json({
            IsSuccess: true,
            Message: `Queue reordered for ${AppointmentIDs.length} appointments`,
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
 * POST /Queue/Stats
 * Returns a summary count of each QueueStatus for a doctor/date.
 * Useful for the display screen header/counter widget.
 */
export const getQueueStats = async (req, res) => {
    const { DoctorID, DepartmentID, Date: dateParam } = req.body;

    const targetDate = dateParam ? format(parseISO(dateParam), 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd');

    try {
        let conditions = [`DATE(a.AppointmentDate) = ?`];
        let params = [targetDate];

        if (DoctorID) {
            conditions.push('a.PrefferedDoctorID = ?');
            params.push(DoctorID);
        }
        if (DepartmentID) {
            conditions.push('a.DepartmentID = ?');
            params.push(DepartmentID);
        }

        const whereClause = `WHERE ${conditions.join(' AND ')}`;

        const [rows] = await pool.query(
            `SELECT
                d.DoctorID,
                d.Name        AS DoctorName,
                d.RoomNo,
                dept.DepartmentName,
                SUM(CASE WHEN a.QueueStatus = 'Waiting'        THEN 1 ELSE 0 END) AS Waiting,
                SUM(CASE WHEN a.QueueStatus = 'Called'         THEN 1 ELSE 0 END) AS Called,
                SUM(CASE WHEN a.QueueStatus = 'InConsultation' THEN 1 ELSE 0 END) AS InConsultation,
                SUM(CASE WHEN a.QueueStatus = 'Done'           THEN 1 ELSE 0 END) AS Done,
                SUM(CASE WHEN a.QueueStatus = 'Skipped'        THEN 1 ELSE 0 END) AS Skipped,
                SUM(CASE WHEN a.QueueStatus = 'Cancelled'      THEN 1 ELSE 0 END) AS Cancelled,
                SUM(CASE WHEN a.IsEmergency = 1                THEN 1 ELSE 0 END) AS Emergency,
                COUNT(a.AppointmentID) AS Total
             FROM appointments a
             LEFT JOIN doctors d     ON a.PrefferedDoctorID = d.DoctorID
             LEFT JOIN departments dept ON a.DepartmentID = dept.DepartmentID
             ${whereClause}
             GROUP BY d.DoctorID, d.Name, d.RoomNo, dept.DepartmentName
             ORDER BY d.Name`,
            params
        );

        return res.json({
            Date: targetDate,
            Count: rows.length,
            Data: rows,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};
