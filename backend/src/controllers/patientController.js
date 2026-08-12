import { format, parseISO } from 'date-fns';
import pool from '../config/db.js';
import { generateDateOfBirth, getPatientUniqueID, getNextPatientSequence } from '../utils/index.js';

export const searchPatientsByMobileNumberOrPatientID = async (req, res) => {
    const { searchTerm } = req.params;
    try {
        const [rows] = await pool.query('SELECT * FROM patients WHERE Mobile = ? OR PatientID = ?', [searchTerm, searchTerm]);
        let appointmentList = [];
        if (rows[0]?.ID) {
            const _appointmentList = await pool.query('SELECT * FROM appointments WHERE PatientID = ?', [rows[0]?.ID]);
            if (_appointmentList && _appointmentList.length) {
                appointmentList = _appointmentList[0];
            }
        }
        if (rows && rows.length) {
            return res.json({ ...rows[0], AppointmentList: appointmentList });
        }
        return res.json({});
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const searchPatientsSearchAll = async (req, res) => {
    const { PatientID = null, Name = null, Mobile = null, currentPage = 1, pageSize = 20 } = req.body;

    try {
        const [rows] = await pool.query('CALL SP_GetPatientSearchAll(?, ?, ?, ?, ?)', [Name, PatientID, Mobile, currentPage, pageSize]);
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

export const patientRegistration = async (req, res) => {
    // const { Mobile } = req.body;
    // try {
    //     const [rows] = await pool.query('SELECT * FROM patients WHERE Mobile = ? OR PatientID = ?', [Mobile, Mobile]);
    //     if (rows && rows[0]) {
    //         res.
    //     }
    // } catch (err) {
    //     console.log('Error', err);
    // }
    let _formattedDOB = null;
    if (!req.body.DateOfBirth) {
        _formattedDOB = format(generateDateOfBirth(req.body.Age), 'yyyy-MM-dd HH:mm:ss');
    } else {
        _formattedDOB = format(parseISO(req.body.DateOfBirth), 'yyyy-MM-dd HH:mm:ss');
    }

    const _prevHospitalization = format(parseISO(req.body.PreviousHospitalizationDate ?? new Date().toISOString()), 'yyyy-MM-dd HH:mm:ss');

    try {
        const [rows] = await pool.query(
            'CALL SP_RegisterPatient(?, @new_patient_id)',
            [JSON.stringify({ ...req.body, DateOfBirth: _formattedDOB, PreviousHospitalizationDate: _prevHospitalization })]
        );
        const ID = rows[0][0].new_patient_id;
        const sequence = await getNextPatientSequence(pool);
        const newPatientID = getPatientUniqueID(sequence);

        await pool.query(
            'CALL SP_UpdatePatientID(?, ?)',
            [ID, newPatientID]
        );
        // Send a success response with the inserted patient ID
        return res.status(201).json({
            Message: 'Patient data added successfully',
            PatientID: newPatientID,
            ID: ID
        });
        // res.json('hello');
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const patientRegistrationForIPD = async (req, res) => {
    // const { Mobile } = req.body;
    // try {
    //     const [rows] = await pool.query('SELECT * FROM patients WHERE Mobile = ? OR PatientID = ?', [Mobile, Mobile]);
    //     if (rows && rows[0]) {
    //         res.
    //     }
    // } catch (err) {
    //     console.log('Error', err);
    // }
    const _formattedDOB = format(parseISO(req.body.DateOfBirth), 'yyyy-MM-dd HH:mm:ss');
    const _prevHospitalization = format(parseISO(req.body.PreviousHospitalizationDate ?? new Date().toISOString()), 'yyyy-MM-dd HH:mm:ss');

    try {
        const [rows] = await pool.query(
            'CALL SP_RegisterPatient(?, @new_patient_id)',
            [JSON.stringify({ ...req.body, DateOfBirth: _formattedDOB, PreviousHospitalizationDate: _prevHospitalization })]
        );
        const ID = rows[0][0].new_patient_id;
        const sequence = await getNextPatientSequence(pool);
        const newPatientID = getPatientUniqueID(sequence);

        await pool.query(
            'CALL SP_UpdatePatientID(?, ?)',
            [ID, newPatientID]
        );
        // Send a success response with the inserted patient ID
        return res.status(201).json({
            Message: 'Patient data added successfully',
            PatientID: newPatientID,
            ID: ID
        });
        // res.json('hello');
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const dischargePatient = async (req, res) => {
    const {
        PatientID,
        DischargeSummary,
        DischargeDateTime
    } = req.body;
    const _dischargeDateTime = format(parseISO(DischargeDateTime ?? new Date().toISOString()), 'yyyy-MM-dd HH:mm:ss');

    try {
        const [rows] = await pool.query(
            'UPDATE ipd_patients SET DischargeSummary = ?, DischargeDateTime =? WHERE IPDRegistrationNumber = ?',
            [DischargeSummary, _dischargeDateTime, PatientID]
        );

        if (rows) {
            return res.status(200).json({
                Message: 'Patient data updated successfully',
                PatientID: PatientID,
            });
        }
    } catch (err) {
        console.log('Error', err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const addTreatment = async (req, res) => {
    const {
        IPDRegistrationNumber,
        PrescriptionDate,
        PrescriptionDetails,
        AdditionalComments
    } = req.body;
    const _treatmentDateTime = format(parseISO(PrescriptionDate ?? new Date().toISOString()), 'yyyy-MM-dd HH:mm:ss');

    try {
        const [rows] = await pool.query(
            'INSERT INTO ipd_patient_summary(IPDRegistrationNumber, PrescriptionDate, PrescriptionDetails, AdditionalComments) values(?, ?, ?, ?)',
            [IPDRegistrationNumber,
                _treatmentDateTime,
                PrescriptionDetails,
                AdditionalComments]
        );

        if (rows) {
            return res.status(200).json({
                Message: 'Patient treatment data updated successfully',
                PatiIPDRegistrationNumberentID: IPDRegistrationNumber,
            });
        }
    } catch (err) {
        console.log('Error', err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const updatePatientDetails = async (req, res) => {
    const {
        PatientID,
        Name,
        Age,
        CareOf,
        Email,
        Gender,
        Occupation,
        AltContact,
        MaritalStatus,
        CurrentAddress,
        PermanentAddress,
        BloodGroup,
        KnownAllergies,
        Mobile,
    } = req.body;
    try {
        const [rows] = await pool.query('SELECT * FROM patients WHERE PatientID=?', [PatientID]);
        const foundPatient = rows[0];

        if (foundPatient) {
            foundPatient.Name = Name ?? foundPatient.Name;
            foundPatient.Age = Age ?? foundPatient.Age;
            foundPatient.CareOf = CareOf ?? foundPatient.CareOf;
            foundPatient.Email = Email ?? foundPatient.Email;
            foundPatient.Gender = Gender !== undefined ? Gender : foundPatient.Gender;
            foundPatient.Occupation = Occupation ?? foundPatient.Occupation;
            foundPatient.AltContact = AltContact ?? foundPatient.AltContact;
            foundPatient.MaritalStatus = MaritalStatus ?? foundPatient?.MaritalStatus
            foundPatient.CurrentAddress = CurrentAddress !== undefined ? CurrentAddress : foundPatient.CurrentAddress;
            foundPatient.PermanentAddress = PermanentAddress ?? foundPatient.PermanentAddress;
            foundPatient.BloodGroup = BloodGroup ?? foundPatient.BloodGroup;
            foundPatient.KnownAllergies = KnownAllergies ?? foundPatient.KnownAllergies;
            foundPatient.Mobile = Mobile ?? foundPatient?.Mobile

            const query = `
    UPDATE patients
    SET
      Name = ?,
      Age = ?,
      CareOf = ?,
      Email = ?,
      Gender = ?,
      Occupation = ?,
      AltContact = ?,
      MaritalStatus = ?,
      CurrentAddress = ?,
      PermanentAddress = ?,
      BloodGroup = ?,
      KnownAllergies = ?,
      Mobile = ?
    WHERE PatientID = ?;
  `;

            // Values to update
            const values = [
                Name,
                Age,
                CareOf,
                Email,
                Gender,
                Occupation,
                AltContact,
                MaritalStatus,
                CurrentAddress,
                PermanentAddress,
                BloodGroup,
                KnownAllergies,
                Mobile,
                PatientID
            ];
            const [results] = await pool.query(query, values);
            if (results) {
                return res.json({
                    IsSuccess: true,
                    Message: 'Record updated successfully'
                });
            }
        } else {
            return res.json({
                IsSuccess: false,
                Message: `No matching record found for PatientID ${PatientID}`
            });
        }

        if (rows) {
            return res.json({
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
