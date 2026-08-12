import { format, parseISO } from 'date-fns';
import pool from '../config/db.js';
// import { getPatientUniqueID } from '../utils/index.js';

export const getAllPaymentSearch = async (req, res) => {
    const { PatientID = '', AppointmentID, PaymentAmount, PaymentDateFrom, PaymentDateTo, PaymentReference, PaymentFor, PatientName, currentPage = 1, pageSize = 50  } = req.body;
    const _fromDate = PaymentDateFrom ? format(parseISO(PaymentDateFrom), 'yyyy-MM-dd HH:mm:ss'): null;
    const _toDate = PaymentDateTo ? format(parseISO(PaymentDateTo), 'yyyy-MM-dd HH:mm:ss'): null;
    console.log(_toDate, 'null');
    try {
        const [rows] = await pool.query('CALL SP_GetPatientPaymentSearch(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [PatientID?.length > 0 ? PatientID : null, AppointmentID, PaymentAmount, _fromDate, null, PaymentReference, PaymentFor, PatientName, currentPage, pageSize]);
        if (rows) {
            return res.json({
                Count: rows[0][0].RowCount,
                Data: rows?.[1]
            });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
}

export const searchPatientPaymentByPatientID = async (req, res) => {
    const { PatientID } = req.body;
    try {
        const [response] = await pool.query('SELECT * FROM patient_payments WHERE PatientID = ?', [PatientID]);
        return res.json({
            Count: response[0].length ?? 0,
            Data: response[0] ?? []
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
}

export const searchPatientPaymentByAppointmentID = async (req, res) => {
    const { AppointmentID } = req.body;
    try {
        const [response] = await pool.query('SELECT * FROM patient_payments WHERE AppointmentID = ?', [AppointmentID]);
        return res.json({
            Count: response[0].length ?? 0,
            Data: response[0] ?? []
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
}

export const addNewPaymentForTest = async (req, res) => {
    const { PaymentReference, PaymentFor, PaymentDate, PatientIdentifier } = req.body;
    const _paymentDate = format(parseISO(PaymentDate), 'yyyy-MM-dd HH:mm:ss') ?? null;
    try {
        const resp = await pool.query(`UPDATE patient_payments
            SET PaymentStatus = ?, PaymentReference = ?, PaymentDate = ?, PaymentFor = ?
            WHERE PatientIdentifier = ?
            `,
            ['Done', PaymentReference, _paymentDate, PaymentFor, PatientIdentifier]);
        if (resp) {
            res.json({
                IsSuccess: true,
                Message: ''
            });
        }
        return;
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const addNewPayment = async (req, res) => {
    const { AppointmentID, PatientID, PaymentAmount, PaymentFor, PaymentMethod, PaymentReference, PaymentDate, } = req.body;
    const _paymentDate = format(parseISO(PaymentDate), 'yyyy-MM-dd HH:mm:ss') ?? null;
    try {
        const resp = await pool.query(`INSERT INTO patient_payments
            (AppointmentID, PatientID, PaymentAmount, PaymentFor, PaymentMethod, PaymentReference, PaymentDate, PaymentStatus) VALUES(?, ? , ?, ?, ?, ?, ?, ?)`,
             [AppointmentID, PatientID, PaymentAmount, PaymentFor, PaymentMethod, PaymentReference, _paymentDate, 'Done']);
        if (resp) {
            res.json({
                IsSuccess: true,
                Message: ''
            });
        }
        return;
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};
