import pool from "../config/db";

export const searchPatientsByMobileNumberOrPatientID = async (searchTerm) => {
    try {
        const [rows] = await pool.query('SELECT * FROM patients WHERE Mobile = ? OR PatientID = ?', [searchTerm, searchTerm]);
        if (rows && rows.length) {
            return {
                data: rows[0],
                error: false,
                message: ''
            };
        }
        return {
            data: null,
            error: false,
            message: 'no user found'
        }
    } catch (err) {
        console.error(err);
        return {
            data: null,
            error: true,
            message: new Error(err).message
        }
    }
}