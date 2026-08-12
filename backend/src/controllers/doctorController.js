import { format, parseISO } from 'date-fns';
import pool from '../config/db.js';
import { createUserInDb, hashPassword } from '../models/userModel.js';

export const getDoctorsAll = async (req, res) => {
    try {
        const response = await pool.query(`SELECT doctors.*, departments.DepartmentName from doctors doctors 
LEFT JOIN departments departments 
ON doctors.Departments = departments.DepartmentID`);
        res.json({
            Count: response[0].length ?? 0,
            Data: response[0] ?? []
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const addNewDoctor = async (req, res) => {
    const { FirstName,
        LastName,
        Mobile,
        Speciality,
        JoinedOn,
        TotalExpInYrs,
        Departments,
        RoomNo,
        OPDFee,
        Username,
        Password
    } = req.body;
    const _joinDate = JoinedOn ? format(parseISO(JoinedOn), 'yyyy-MM-dd HH:mm:ss') : null;
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await pool.query('CALL SP_InsertDoctor(?,?,?,?,?,?,?,?, @DoctorID)', [`${FirstName} ${LastName}`, Mobile, Speciality, _joinDate, TotalExpInYrs, Departments, OPDFee, RoomNo]);
        console.log(rows);
        const [output] = await pool.query('SELECT @DoctorID as DoctorID');
        if (output[0].DoctorID) {
            const insertedDoctorID = output[0].DoctorID;

            // Hash the password before saving to the database
            const hashedPassword = await hashPassword(Password);

            // Insert the user into the database
            const userId = await createUserInDb(Username, `${LastName}.${FirstName}@niramyahospital.com`, hashedPassword, Mobile, FirstName, LastName);
            await pool.query('INSERT INTO user_roles(UserID, RoleID)VALUES(?, ?)', [userId, 3]); // 3 => Doctor
            await pool.query('INSERT INTO link_table(Source, SourceID, Target, TargetID) VALUES(?, ?, ?, ?)', ['User', userId, 'Doctor', insertedDoctorID]);
        }

        await connection.commit();
        return res.json({
            IsSuccess: true,
            Message: ''
        });
    } catch (err) {
        await connection.rollback();
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const deleteDoctorByDoctorID = async (req, res) => {
    const { DoctorID } = req.body;
    try {
        const response = await pool.query('DELETE FROM doctors WHERE DoctorID=?', [DoctorID]);
        if (response) {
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

export const updateDoctorByDoctorID = async (req, res) => {
    const { DoctorID, Name, Active, About, Email, Mobile, RoomNo, OPDFee, Department } = req.body;
    try {
        const [rows] = await pool.query('SELECT * FROM doctors WHERE DoctorID=?', [DoctorID]);
        const foundDoctor = rows[0];

        if (foundDoctor) {
            foundDoctor.Name = Name ?? foundDoctor.Name;
            foundDoctor.About = About ?? foundDoctor.About;
            foundDoctor.Mobile = Mobile ?? foundDoctor.Mobile;
            foundDoctor.Email = Email ?? foundDoctor.Email;
            foundDoctor.Active = Active !== undefined ? Active : foundDoctor.Active;
            foundDoctor.OPDFee = OPDFee ?? foundDoctor.OPDFee;
            foundDoctor.RoomNo = RoomNo ?? foundDoctor.RoomNo;
            foundDoctor.Departments = Department ?? foundDoctor?.Departments

            const query = `
    UPDATE doctors
    SET
      Name = ?,
      About = ?,
      Mobile = ?,
      Email = ?,
      Active = ?,
      OPDFee = ?,
      RoomNo = ?,
      Departments = ?
    WHERE DoctorID = ?;
  `;

            // Values to update
            const values = [
                Name,
                About,
                Mobile,
                Email,
                Active,
                OPDFee,
                RoomNo,
                Department,
                DoctorID,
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
                Message: `No matching record found for DoctorID ${DoctorID}`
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
