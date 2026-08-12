import pool from '../config/db.js';
import { format, parseISO } from 'date-fns';

/**
 * GET /api/export/appointments
 * Body: { DateFrom, DateTo, DoctorID?, DepartmentID?, currentPage?, pageSize? }
 */
export const exportAppointments = async (req, res) => {
    const {
        DateFrom,
        DateTo,
        DoctorID = null,
        DepartmentID = null,
        currentPage = 1,
        pageSize = 1000,
    } = req.body;

    const _fromDate = DateFrom ? format(parseISO(DateFrom), 'yyyy-MM-dd HH:mm:ss') : null;
    const _toDate = DateTo ? format(parseISO(DateTo), 'yyyy-MM-dd HH:mm:ss') : null;

    try {
        let query = `
            SELECT
                a.AppointmentID,
                a.AppointmentDate,
                p.PatientID,
                p.Name        AS PatientName,
                p.Mobile,
                p.Age,
                p.Gender,
                d.Name        AS DoctorName,
                dep.DepartmentName,
                a.ReasonForVisit,
                a.Remarks
            FROM appointments a
            LEFT JOIN patients    p   ON p.ID           = a.PatientID
            LEFT JOIN doctors     d   ON d.DoctorID     = a.PrefferedDoctorID
            LEFT JOIN departments dep ON dep.DepartmentID = a.DepartmentID
            WHERE 1 = 1
        `;
        const params = [];

        if (_fromDate) { query += ' AND a.AppointmentDate >= ?'; params.push(_fromDate); }
        if (_toDate)   { query += ' AND a.AppointmentDate <= ?'; params.push(_toDate); }
        if (DoctorID)  { query += ' AND a.PrefferedDoctorID = ?'; params.push(DoctorID); }
        if (DepartmentID) { query += ' AND a.DepartmentID = ?'; params.push(DepartmentID); }

        query += ' ORDER BY a.AppointmentDate DESC';

        const offset = (currentPage - 1) * pageSize;
        query += ' LIMIT ? OFFSET ?';
        params.push(Number(pageSize), Number(offset));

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
 * POST /api/export/payments
 * Body: { DateFrom, DateTo, PaymentFor?, currentPage?, pageSize? }
 */
export const exportPayments = async (req, res) => {
    const {
        DateFrom,
        DateTo,
        PaymentFor = null,
        currentPage = 1,
        pageSize = 1000,
    } = req.body;

    const _fromDate = DateFrom ? format(parseISO(DateFrom), 'yyyy-MM-dd HH:mm:ss') : null;
    const _toDate = DateTo ? format(parseISO(DateTo), 'yyyy-MM-dd HH:mm:ss') : null;

    try {
        let query = `
            SELECT
                pp.PaymentID,
                pp.AppointmentID,
                pp.PaymentDate,
                pp.PaymentAmount,
                pp.PaymentFor,
                pp.PaymentMethod,
                pp.PaymentReference,
                pp.PaymentStatus,
                p.PatientID,
                p.Name  AS PatientName,
                p.Mobile
            FROM patient_payments pp
            LEFT JOIN patients p ON p.ID = pp.PatientID
            WHERE 1 = 1
        `;
        const params = [];

        if (_fromDate)  { query += ' AND pp.PaymentDate >= ?'; params.push(_fromDate); }
        if (_toDate)    { query += ' AND pp.PaymentDate <= ?'; params.push(_toDate); }
        if (PaymentFor) { query += ' AND pp.PaymentFor = ?';   params.push(PaymentFor); }

        query += ' ORDER BY pp.PaymentDate DESC';

        const offset = (currentPage - 1) * pageSize;
        query += ' LIMIT ? OFFSET ?';
        params.push(Number(pageSize), Number(offset));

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
 * POST /api/export/pathology
 * Body: { DateFrom, DateTo, currentPage?, pageSize? }
 * Matches appointments where DepartmentName = 'Pathology'
 */
export const exportPathologyAppointments = async (req, res) => {
    const {
        DateFrom,
        DateTo,
        currentPage = 1,
        pageSize = 1000,
    } = req.body;

    const _fromDate = DateFrom ? format(parseISO(DateFrom), 'yyyy-MM-dd HH:mm:ss') : null;
    const _toDate = DateTo ? format(parseISO(DateTo), 'yyyy-MM-dd HH:mm:ss') : null;

    try {
        let query = `
            SELECT
                a.AppointmentID,
                a.AppointmentDate,
                p.PatientID,
                p.Name   AS PatientName,
                p.Mobile,
                p.Age,
                p.Gender,
                dep.DepartmentName,
                a.ReasonForVisit,
                a.Remarks
            FROM appointments a
            LEFT JOIN patients    p   ON p.ID             = a.PatientID
            LEFT JOIN departments dep ON dep.DepartmentID = a.DepartmentID
            WHERE dep.DepartmentName = 'Pathology'
        `;
        const params = [];

        if (_fromDate) { query += ' AND a.AppointmentDate >= ?'; params.push(_fromDate); }
        if (_toDate)   { query += ' AND a.AppointmentDate <= ?'; params.push(_toDate); }

        query += ' ORDER BY a.AppointmentDate DESC';

        const offset = (currentPage - 1) * pageSize;
        query += ' LIMIT ? OFFSET ?';
        params.push(Number(pageSize), Number(offset));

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
 * POST /api/export/radiology
 * Body: { DateFrom, DateTo, currentPage?, pageSize? }
 * Matches appointments where DepartmentName = 'Radiology'
 */
export const exportRadiologyAppointments = async (req, res) => {
    const {
        DateFrom,
        DateTo,
        currentPage = 1,
        pageSize = 1000,
    } = req.body;

    const _fromDate = DateFrom ? format(parseISO(DateFrom), 'yyyy-MM-dd HH:mm:ss') : null;
    const _toDate = DateTo ? format(parseISO(DateTo), 'yyyy-MM-dd HH:mm:ss') : null;

    try {
        let query = `
            SELECT
                a.AppointmentID,
                a.AppointmentDate,
                p.PatientID,
                p.Name   AS PatientName,
                p.Mobile,
                p.Age,
                p.Gender,
                dep.DepartmentName,
                a.ReasonForVisit,
                a.Remarks
            FROM appointments a
            LEFT JOIN patients    p   ON p.ID             = a.PatientID
            LEFT JOIN departments dep ON dep.DepartmentID = a.DepartmentID
            WHERE dep.DepartmentName = 'Radiology'
        `;
        const params = [];

        if (_fromDate) { query += ' AND a.AppointmentDate >= ?'; params.push(_fromDate); }
        if (_toDate)   { query += ' AND a.AppointmentDate <= ?'; params.push(_toDate); }

        query += ' ORDER BY a.AppointmentDate DESC';

        const offset = (currentPage - 1) * pageSize;
        query += ' LIMIT ? OFFSET ?';
        params.push(Number(pageSize), Number(offset));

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
