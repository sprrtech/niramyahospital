import { format, parseISO } from 'date-fns';
import pool from '../config/db.js';

export const getLabPatients = async (req, res) => {
    const { PatientID, PatientName, Mobile, PatientType = 'Internal', CreatedOnFrom, CreatedOnTo, currentPage = 1, pageSize = 20 } = req.body;
    const params = [PatientID, PatientName, Mobile, PatientType, CreatedOnFrom, CreatedOnTo, currentPage, pageSize].map(param =>
        !param ? null : param
    );
    try {
        const [rows]  = await pool.query('CALL SP_GetTestBookedForLab(?, ?, ?,?,?,?,?,?)', params);
        if (rows) {
            return res.json({
                Count: rows[0][0].RowCount,
                Data: rows?.[1]
            });
        }
        return res.json({});
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const GetRadiologyPatients = async (req, res) => {
    const { PatientID, PatientName, Mobile, PatientType = 'Internal', CreatedOnFrom, CreatedOnTo, currentPage = 1, pageSize = 20 } = req.body;
    const params = [PatientID, PatientName, Mobile, PatientType, CreatedOnFrom, CreatedOnTo, currentPage, pageSize].map(param =>
        !param ? null : param
    );
    try {
        const [rows]  = await pool.query('CALL SP_GetTestBookedForRadiology(?, ?, ?,?,?,?,?,?)', params);
        if (rows) {
            return res.json({
                Count: rows[0][0].RowCount,
                Data: rows?.[1]
            });
        }
        return res.json({});
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const createNewLabPatient = async (req, res) => {
    const { PatientIDText, PatientName, Mobile, Age, Sex, ReferredBy, 
        IdentificationDocType, IdentificationDocNumber, SampleCollectedOn, 
        TestDetails, PaymentAmount, PatientType, PatientIdentifier, TestType
     } = req.body;
    const _sampleCollectedOn = format(parseISO(SampleCollectedOn), 'yyyy-MM-dd HH:mm:ss') ?? null;
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // Insert into test_only_patients
        const [resp] = await connection.query(`
            INSERT INTO test_only_patients
            (PatientIDText, PatientName, Mobile, Age, Sex, ReferredBy, IdentificationDocType, 
            IdentificationDocNumber, SampleCollectedOn, TestDetails, PatientType, PatientIdentifier, TestType
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [PatientIDText, PatientName, Mobile, Age, Sex, ReferredBy, IdentificationDocType, 
            IdentificationDocNumber, _sampleCollectedOn, TestDetails, PatientType, PatientIdentifier, TestType
        ]);

        if (!resp) {
            throw new Error('Failed to insert into test_only_patients');
        }

        // Call addPrePayment only if the first insert is successful
        try {
            await pool.query(`INSERT INTO patient_payments(AppointmentID, PatientID, PaymentAmount, PaymentFor, 
                PaymentMethod, PaymentReference, PatientIdentifier, PaymentStatus) VALUES(?, ?, ?, ?, ?, ?, ?, ?)`,
                [0, 0, PaymentAmount, 'Lab Test', '', '', PatientIdentifier, 'Pending']);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
        }

        await connection.commit();

        return res.json({
            IsSuccess: true,
            Message: 'Record created successfully',
            TestPatientID: resp.insertId,
        });
    } catch (err) {
        await connection.rollback();
        console.error(err);
        res.status(500).json({ error: err.message || 'Database query failed' });
    } finally {
        connection.release();
    }
};

export const createInternalLabPatient = async (req, res) => {
    const { PatientIDText,
        PatientName,
        AppointmentID,
        DepartmentID,
        DoctorID,
        PatientType,
        TestDetails,
        PaymentAmount } = req.body;

    try {
        const resp = await pool.query(`
            INSERT INTO test_only_patients
            (PatientIDText, PatientName, AppointmentID, DepartmentID, DoctorID, PatientType, TestDetails, PaymentAmount)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [PatientIDText,
            PatientName,
            AppointmentID,
            DepartmentID,
            DoctorID,
            PatientType,
            TestDetails,
            PaymentAmount]);

        if (resp) {
            res.json({
                IsSuccess: true,
                Message: '',
                TestPatientID: resp.insertId,
            });
        }
        return;
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const getInternalLabPatient = async (req, res) => {
    const { PatientIDText } = req.body;

    try {
        const resp = await pool.query('SELECT * FROM test_only_patients WHERE PatientIDText = ? AND PatientType = ?', [PatientIDText, 'Internal']);

        if (resp[0].length > 0) {
            res.json(resp[0][0] // Return the first staff member found
            );
        } else {
            res.json({
                IsSuccess: false,
                Message: `No staff member found with ${PatientIDText}`
            });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const getExternalLabPatient = async (req, res) => {
    const { Mobile } = req.body;

    try {
        const resp = await pool.query('SELECT * FROM test_only_patients WHERE Mobile = ? AND PatientType = ?', [Mobile, 'External']);

        if (resp[0].length > 0) {
            res.json(resp[0][0] // Return the first staff member found
            );
        } else {
            res.json({
                IsSuccess: false,
                Message: `No staff member found with ${Mobile}`
            });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const createExternalLabPatient = async (req, res) => {
    const {
        PatientName,
        Mobile,
        Age,
        Sex,
        ReferredBy,
        IdentificationDocType,
        IdentificationDocNumber,
        PatientType,
        TestDetails,
        PaymentAmount } = req.body;

    try {
        const resp = await pool.query(`
            INSERT INTO test_only_patients
            (PatientName, Mobile, Age, Sex, ReferredBy, IdentificationDocType, IdentificationDocNumber, PatientType, TestDetails, PaymentAmount)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [PatientName,
            Mobile,
            Age,
            Sex,
            ReferredBy,
            IdentificationDocType,
            IdentificationDocNumber,
            PatientType,
            TestDetails,
            PaymentAmount]);

        if (resp) {
            res.json({
                IsSuccess: true,
                Message: '',
                TestPatientID: resp.insertId,
            });
        }
        return;
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};
