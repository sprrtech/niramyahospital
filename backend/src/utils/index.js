// Pattern NH-{YY}{QTR}A{Numeric ID}
const getQtrChar = (month) => {
    if (month <= 3) return 'A';
    if (month <= 6) return 'B';
    if (month <= 9) return 'C';
    return 'D';
};

export const getPatientUniqueID = (_patientNumericID) => {
    const dt = new Date();
    const yy = dt.getFullYear().toString().slice(2);
    const qtrChar = getQtrChar(dt.getUTCMonth() + 1);
    const _paddedNumericID = _patientNumericID.toString().padStart(3, '0');
    return `NH${yy}${qtrChar}A${_paddedNumericID}`;
};

// Returns the next sequential number for the current quarter, derived from existing patients
export const getNextPatientSequence = async (pool) => {
    const dt = new Date();
    const yy = dt.getFullYear().toString().slice(2);
    const qtrChar = getQtrChar(dt.getUTCMonth() + 1);
    const prefix = `NH${yy}${qtrChar}A`;

    const [rows] = await pool.query(
        `SELECT PatientID FROM patients WHERE PatientID LIKE ? ORDER BY ID DESC LIMIT 1`,
        [`${prefix}%`]
    );

    if (rows.length === 0) return 1;

    const lastID = rows[0].PatientID; // e.g. NH26AA001
    const numericPart = parseInt(lastID.replace(prefix, ''), 10);
    return isNaN(numericPart) ? 1 : numericPart + 1;
};


export const getAgeFromDateOfBirth = (dateString) => {
    const today = new Date();
    const birthDate = new Date(dateString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
}

export const generateDateOfBirth = (age) => {
    // Get the current date
    const currentDate = new Date();

    // Calculate the birth year by subtracting the age from the current year
    const birthYear = currentDate.getFullYear() - age;

    // Create a Date object for the generated date of birth (January 1st of the birth year)
    const dateOfBirth = new Date(birthYear, 0, 1); // Month 0 is January, and Day 1 is January 1st

    return dateOfBirth;
}
