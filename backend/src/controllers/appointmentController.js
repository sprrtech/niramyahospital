import pool from "../config/db.js";
import { getAgeFromDateOfBirth } from '../utils/index.js';
import { format, parseISO } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import sendSMS from '../services/smsService.js';

export const bookOPDAppointment = async (req, res) => {
    const payload = req.body;
    const {
        PreferredDoctorID: PrefferedDoctorID,
        PatientID,
        DepartmentID,
        AppointmentDateTime,
        ReasonForVisit,
        Remarks,
        PaymentRef,
        PaymentAmount,
        Emergency
    } = payload;

    // Begin transaction
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();  // Start transaction

        // Call stored procedure to book the appointment
        const [rows] = await connection.query('CALL SP_BookAppointment(?, ?, ?, ?, ?, ?, ?)', [
            PatientID,
            PrefferedDoctorID,
            DepartmentID,
            format(parseISO(AppointmentDateTime), 'yyyy-MM-dd HH:mm:ss'),
            ReasonForVisit,
            Remarks,
            Emergency
        ]);

        if (rows) {
            await connection.query('INSERT INTO patient_payments(AppointmentID, PatientID, PaymentFor, PaymentAmount, PaymentMethod, PaymentReference, PaymentStatus) VALUES(?, ?, ?, ?, ?, ?, ?)',
                [rows[0][0].AppointmentID, PatientID, 'OPD', PaymentAmount ?? 100, 'Cash', PaymentRef, 'Done']
            );
        }

        // Commit the transaction if everything is successful
        await connection.commit();

        const doctorInfoResp = await connection.query('SELECT Name from doctors WHERE DoctorID = ?', [PrefferedDoctorID]);
        const patientInfoResp = await connection.query('SELECT Name, Mobile from patients WHERE ID = ?', [PatientID]);

        const timeZone = 'Asia/Kolkata';

        const zonedDate = toZonedTime(AppointmentDateTime, timeZone);
        // const _date = new Date(parseISO(AppointmentDateTime)).getTimezoneOffset();
        const _smsDate = `${format(zonedDate, 'dd-MM-yyyy HH:mm', { timeZone })}`;

        if (doctorInfoResp && patientInfoResp) {
            await sendSMS(patientInfoResp[0][0].Mobile, _smsDate, doctorInfoResp[0][0].Name, patientInfoResp[0][0].Name, '')
        }

        // Respond to the client
        res.json({
            AppointmentID: rows[0][0].AppointmentID,
            PatientID: PatientID
        });
    } catch (err) {
        // If any error occurs, rollback the transaction
        await connection.rollback();
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    } finally {
        // Release the connection
        connection.release();
    }
};

export const registerIPDPatient = async (req, res) => {
    const payload = req.body;
    const {
        PatientID,
        DepartmentID,
        AdmittingDoctorID,
        AdmissionDateTime = new Date(),
        ReasonForAdmission,
        ReferredBy,
        ModeOfAdmission,
        TypeOfAdmission,
        RoomNo,
        PaymentRef,
        PaymentAmount
    } = payload;

    // Begin transaction
    const connection = await pool.getConnection();
    try {
        const _admissionDate = AdmissionDateTime ? format(parseISO(AdmissionDateTime), 'yyyy-MM-dd HH:mm:ss') : format(new Date(), 'yyyy-MM-dd HH:mm:ss');
        await connection.beginTransaction();  // Start transaction

        // Call stored procedure to book the appointment
        const [rows] = await connection.query('CALL SP_BookIPDAppointment(?, ?, ?, ?, ?, ?, ?, ?, ?)', [
            PatientID,
            DepartmentID,
            AdmittingDoctorID,
            _admissionDate,
            ReasonForAdmission,
            ReferredBy,
            ModeOfAdmission,
            TypeOfAdmission,
            RoomNo
        ]);

        if (rows) {
            await connection.query('INSERT INTO patient_payments(AppointmentID, PatientID, PaymentFor, PaymentAmount, PaymentMethod, PaymentReference, PaymentStatus) VALUES(?, ?, ?, ?, ?, ?, ?)',
                [rows[0][0].IPDRegistrationNumber, PatientID, 'IPD', PaymentAmount ?? 500, 'Cash', PaymentRef, 'Done']
            );
        }

        // Commit the transaction if everything is successful
        await connection.commit();

        const doctorInfoResp = await connection.query('SELECT Name from doctors WHERE DoctorID = ?', [AdmittingDoctorID]);
        const patientInfoResp = await connection.query('SELECT Name, Mobile from patients WHERE ID = ?', [PatientID]);

        const timeZone = 'Asia/Kolkata';

        const zonedDate = toZonedTime(AdmissionDateTime, timeZone);
        // const _date = new Date(parseISO(AppointmentDateTime)).getTimezoneOffset();
        const _smsDate = `${format(zonedDate, 'dd-MM-yyyy HH:mm', { timeZone })}`;

        if (doctorInfoResp && patientInfoResp) {
            await sendSMS(patientInfoResp[0][0].Mobile, _smsDate, doctorInfoResp[0][0].Name, patientInfoResp[0][0].Name, '')
        }

        // Respond to the client
        res.json({
            IPDRegistrationNumber: rows[0][0].IPDRegistrationNumber,
            PatientID: PatientID
        });
    } catch (err) {
        // If any error occurs, rollback the transaction
        await connection.rollback();
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    } finally {
        // Release the connection
        connection.release();
    }
};

export const getAppointmentsForLab = async (req, res) => {
    const { AppointmentDateFrom, AppointmentDateTo, PatientID, Name, currentPage = 1, pageSize = 50 } = req.body;
    const _fromDate = AppointmentDateFrom ? format(parseISO(AppointmentDateFrom), 'yyyy-MM-dd HH:mm:ss') : null;
    const _toDate = AppointmentDateTo ? format(parseISO(AppointmentDateTo), 'yyyy-MM-dd HH:mm:ss') : null;
    console.log(_toDate)

    try {
        const [rows,] = await pool.query('CALL SP_GetAppointmentForLab(?, ?, ?, ?, ?, ?)', [PatientID?.length > 0 ? PatientID : null, Name, _fromDate, null, currentPage, pageSize]);
        res.json({
            Count: rows[0][0].Count ?? 0,
            Data: rows[1] ?? []
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const getAppointments = async (req, res) => {
    const { Name, PatientID, AppointmentDateFrom, AppointmentDateTo, currentPage = 1, pageSize = 20, IsEmergency = null } = req.body;
    const _fromDate = AppointmentDateFrom ? format(parseISO(AppointmentDateFrom), 'yyyy-MM-dd HH:mm:ss') : null;
    const _toDate = AppointmentDateTo ? format(parseISO(AppointmentDateTo), 'yyyy-MM-dd HH:mm:ss') : null;
    try {
        const [rows] = IsEmergency
            ? await pool.query('CALL SP_GetAppointments(?, ?, ?, ?, ?, ?, ?)', [PatientID, Name, _fromDate, null, IsEmergency, currentPage, pageSize])
            : await pool.query('CALL SP_GetAppointments(?, ?, ?, ?, ?, ?, ?)', [PatientID, Name, _fromDate, _toDate, IsEmergency, currentPage, pageSize]);
        res.json({
            Count: rows[0][0].RowCount ?? 0,
            Data: rows[1] ?? []
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const checkValidAppointment = async (req, res) => {
    const { PatientID } = req.body;

    try {
        const [rows] = await pool.query(`SELECT
    MAX(apt.AppointmentDate) AS LatestAppointmentDate,
    CASE
        WHEN MAX(apt.AppointmentDate) >= DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 5 DAY) THEN 'Valid'
        ELSE 'Expired'
    END AS ValidityStatus
FROM
    appointments apt
LEFT JOIN
    patients pt ON apt.PatientID = pt.ID
LEFT JOIN
	patient_payments ppay ON ppay.PatientID = pt.ID
WHERE
    pt.PatientID = ? AND ppay.PaymentReference <> 'OPD Valid';`, [PatientID]);

        res.json(rows[0] ?? {});
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const GetIPDPatients = async (req, res) => {
    try {
        const [rows] = await pool.query('CALL SP_GetIPDPatientsSearch');
        res.json({
            Count: rows[0][0].RowCount ?? 0,
            Data: rows[1] ?? []
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const GetIPDPatientTreatmentSummaryByPatientID = async (req, res) => {
    const { patientID } = req.params;
    try {
        const [rows] = await pool.query('SELECT * FROM ipd_patient_summary WHERE IPDRegistrationNumber = ?', [patientID]);
        console.clear();
        console.log('rows', rows);
        if (rows?.length) {
            return res.json({
                Count: rows?.length ?? 0,
                Data: rows ?? []
            });
        }
        res.json({
            Count: 0,
            Data: []
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const getAppointmentForPatient = async (req, res) => {
    const { patientID } = req.query;
    try {
        const [rows,] = await pool.query('CALL SP_GetAppointments(?, ?, ?, ?, ?, ?, ?)', [patientID, null, null, null, null, 1, 20]);
        res.json({
            Count: rows[0][0].RowCount ?? 0,
            Data: rows[1] ?? []
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const getAppointmentSlip = async (req, res) => {
    const { appointmentID } = req.query;
    const [rows] = await pool.query('CALL SP_GetAppointmentSlipData(?)', [appointmentID]);
    let appointmentInfo = null;
    if (rows) {
        appointmentInfo = rows[0][0];
    }
    const patientInfoResult = await pool.query('SELECT * FROM patients WHERE PatientID=?', [appointmentInfo.PatientID]);
    const patientInfo = patientInfoResult[0][0];

    appointmentInfo = {
        ...appointmentInfo,
        CareOf: patientInfo?.CareOf,
        Age: patientInfo?.Age ?? getAgeFromDateOfBirth(appointmentInfo?.DateOfBirth),
        PatientContact: appointmentInfo.Mobile,
        PatientAddress: patientInfo.CurrentAddress ?? patientInfo.PermanentAddress,
    }
    return res.json(appointmentInfo);
};

export const getIPDSlip = async (req, res) => {
    const { ipdRegistrationNumber } = req.query;
    const [rows] = await pool.query('CALL SP_GetIPDSlipData(?)', [ipdRegistrationNumber]);
    let appointmentInfo = null;
    if (rows) {
        appointmentInfo = rows[0][0];
    }
    const patientInfoResult = await pool.query('SELECT * FROM patients WHERE PatientID=?', [appointmentInfo.PatientID]);
    const patientInfo = patientInfoResult[0][0];

    appointmentInfo = {
        ...appointmentInfo,
        CareOf: patientInfo?.CareOf,
        Age: patientInfo?.Age ?? getAgeFromDateOfBirth(appointmentInfo?.DateOfBirth),
        PatientContact: appointmentInfo.Mobile,
        PatientAddress: patientInfo.CurrentAddress ?? patientInfo.PermanentAddress,
    }
    return res.json(appointmentInfo);
};

export const getAppointmentsByPatientID = async (req, res) => {
    const { patientID, currentPage = 1, pageSize = 20 } = req.query;
    try {
        const [rows,] = await pool.query('CALL SP_GetAppointments(?, ?, ?, ?, ?)', [patientID, null, null, currentPage, pageSize]);
        res.json({
            Count: rows[0][0].Count ?? 0,
            Data: rows[1] ?? []
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const getAppointmentsByDoctorID = async (req, res) => {
    const { AppointmentDateFrom, AppointmentDateTo, PatientID, Name, DoctorID, currentPage = 1, pageSize = 50 } = req.body;
    const _fromDate = AppointmentDateFrom ? format(parseISO(AppointmentDateFrom), 'yyyy-MM-dd HH:mm:ss') : null;
    const _toDate = AppointmentDateTo ? format(parseISO(AppointmentDateTo), 'yyyy-MM-dd HH:mm:ss') : null;
    console.log(_toDate)
    try {
        const [rows] = await pool.query('CALL SP_GetAppointmentForDoctor(?, ?, ?, ?, ?, ?, ?)', [DoctorID, PatientID?.length > 0 ? PatientID : null, Name, _fromDate, null, currentPage, pageSize]);
        res.json({
            Count: rows[0][0].Count ?? 0,
            Data: rows[1] ?? []
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const getAppointmentsByDepartmentID = async (req, res) => {
    const { Name, currentPage, pageSize } = req.query;
    try {
        const [rows,] = await pool.query('CALL SP_GetDepartmentsForAutoComplete(?, ?, ?)', [Name ?? '', currentPage, pageSize]);
        res.json({
            Count: rows[0][0].Count ?? 0,
            Data: rows[1] ?? []
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const updateAppointmentByAppointmentID = async (req, res) => {
    //const user = req.user;
    const { AppointmentID, PrescriptionForChemist, PrescriptionForLab, LabTestDone } = req.body;
    const chemistStatus = PrescriptionForChemist ? 'New' : '';
    let labStatus = PrescriptionForLab ? 'New' : '';

    if (LabTestDone) {
        labStatus = 'Done';
    }

    try {
        const [rows,] = await pool.query('CALL SP_UpdateDoctorPrecsriptionByAppointmentID(?, ?, ?, ?, ?, ?)',
            [AppointmentID, PrescriptionForChemist, PrescriptionForLab, 2, chemistStatus, labStatus]
        );
        if (rows) {
            return res.json({
                IsSuccess: true,
                Message: ''
            });
        }
    } catch (err) {
        console.error(err);
        return res.status(500).json({ IsSuccess: false, Message: 'Database query failed' });
    }
};

export const updateAppointmentGeneralInfoByID = async (req, res) => {
    const { AppointmentID, DoctorID, DepartmentID, AppointmentDateTime } = req.body;

    try {
        const [rows,] = await pool.query('UPDATE appointments SET PrefferedDoctorID = ?, DepartmentID = ?, AppointmentDate = ? WHERE AppointmentID = ?',
            [DoctorID, DepartmentID, format(parseISO(AppointmentDateTime), 'yyyy-MM-dd HH:mm:ss'), AppointmentID]
        );
        if (rows) {
            res.json({
                IsSuccess: true,
                Message: ''
            });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};
