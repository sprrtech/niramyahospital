import { format, parseISO } from 'date-fns';
import pool from '../config/db.js';

export const getAllStaff = async (req, res) => {
    const { StaffID, StaffName, Department } = req.body; // Get search parameters from request body

    try {
        let query = `
            SELECT staff.*, departments.DepartmentName
            FROM staff staff
            LEFT JOIN departments departments
            ON staff.Department = departments.DepartmentID
        `;
        let queryParams = [];

        // Add WHERE clauses based on provided search parameters
        if (StaffID || StaffName || Department) {
            query += ' WHERE';
            let conditions = [];

            if (StaffID ) {
                conditions.push(` staff.StaffID = (${StaffID})`);
                queryParams.push(StaffID);
            }

            if (StaffName) {
                conditions.push(' staff.Name LIKE ?');
                queryParams.push(`%${StaffName}%`);
            }

            if (Department) {
                conditions.push(` departments.DepartmentName = (${Department})`);
                queryParams.push(StaffName);
            }

            query += conditions.join(' AND');
        }

        const response = await pool.query(query, queryParams);

        res.json({
            Count: response[0].length ?? 0,
            Data: response[0] ?? []
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const addNewStaff = async (req, res) => {
    const {
        Name,
        DateOfBirth,
        Gender,
        MaritalStatus,
        Nationality,
        Phone,
        Email,
        Address,
        JobTitle,
        Department,
        JoinDate,
        IsManager,
        ManagerID,
        EcName,
        EcRelationship,
        EcContact,
    } = req.body;

    const _joinDate = JoinDate ? format(parseISO(JoinDate), 'yyyy-MM-dd HH:mm:ss') : null;
    const _dateOfBirth = DateOfBirth ? format(parseISO(DateOfBirth), 'yyyy-MM-dd') : null;
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [rows] = await pool.query(`
            INSERT INTO staff (
                Name, DateOfBirth, Gender, MaritalStatus, Nationality, Phone, Email, Address,
                JobTitle, Department, JoinDate, IsManager, ManagerID, EcName, EcRelationship,
                EcContact
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            Name, _dateOfBirth, Gender, MaritalStatus, Nationality, Phone, Email, Address,
            JobTitle, Department, _joinDate, IsManager, ManagerID, EcName, EcRelationship,
            EcContact
        ]);

        let insertedStaffID

        if (rows.insertId) {
            insertedStaffID = rows.insertId;
        }

        await connection.commit();
        return res.json(insertedStaffID);
    } catch (err) {
        await connection.rollback();
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const deleteStaffByStaffID = async (req, res) => {
    const { StaffID } = req.body;
    try {
        const response = await pool.query('DELETE FROM staff WHERE StaffID=?', [StaffID]);
        if (response) {
            return res.json({
                IsSuccess: true,
                Message: 'Staff deleted successfully'
            });
        }
        return;
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const updateStaffByStaffID = async (req, res) => {
    const {
        StaffID, Name, DateOfBirth, Gender, MaritalStatus, Nationality, Phone, Email, Address,
        JobTitle, Department, JoinDate, IsManager, ManagerID, EcName, EcRelationship,
        EcContact, Field1, Field2, Field3
    } = req.body;

    const _joinDate = JoinDate ? format(parseISO(JoinDate), 'yyyy-MM-dd HH:mm:ss') : null;
    const _dateOfBirth = DateOfBirth ? format(parseISO(DateOfBirth), 'yyyy-MM-dd') : null;
    if (!StaffID) {
        return res.json({
            IsSuccess: false,
            Message: `StaffID is required`
        });
        
    }
    if (!Name) {
        return res.json({
            IsSuccess: false,
            Message: 'Name cannot be blank'
        });
        
    }

    try {
        const [rows] = await pool.query('SELECT * FROM staff WHERE StaffID=?', [StaffID]);
        const foundStaff = rows[0];

        if (foundStaff) {
            foundStaff.Name = Name ?? foundStaff.Name;
            foundStaff.DateOfBirth = _dateOfBirth ?? foundStaff.DateOfBirth;
            foundStaff.Gender = Gender ?? foundStaff.Gender;
            foundStaff.MaritalStatus = MaritalStatus ?? foundStaff.MaritalStatus;
            foundStaff.Nationality = Nationality ?? foundStaff.Nationality;
            foundStaff.Phone = Phone ?? foundStaff.Phone;
            foundStaff.Email = Email ?? foundStaff.Email;
            foundStaff.Address = Address ?? foundStaff.Address;
            foundStaff.JobTitle = JobTitle ?? foundStaff.JobTitle;
            foundStaff.Department = Department ?? foundStaff.Department;
            foundStaff.JoinDate = _joinDate ?? foundStaff.JoinDate;
            foundStaff.IsManager = IsManager ?? foundStaff.IsManager;
            foundStaff.ManagerID = ManagerID ?? foundStaff.ManagerID;
            foundStaff.EcName = EcName ?? foundStaff.EcName;
            foundStaff.EcRelationship = EcRelationship ?? foundStaff.EcRelationship;
            foundStaff.EcContact = EcContact ?? foundStaff.EcContact;
            foundStaff.Field1 = Field1 ?? foundStaff.Field1;
            foundStaff.Field2 = Field2 ?? foundStaff.Field2;
            foundStaff.Field3 = Field3 ?? foundStaff.Field3;

            const query = `
                UPDATE staff
                SET
                    Name = ?,
                    DateOfBirth = ?,
                    Gender = ?,
                    MaritalStatus = ?,
                    Nationality = ?,
                    Phone = ?,
                    Email = ?,
                    Address = ?,
                    JobTitle = ?,
                    Department = ?,
                    JoinDate = ?,
                    IsManager = ?,
                    ManagerID = ?,
                    EcName = ?,
                    EcRelationship = ?,
                    EcContact = ?,
                    Field1 = ?,
                    Field2 = ?,
                    Field3 = ?
                WHERE StaffID = ?;
            `;

            const values = [
                Name, _dateOfBirth, Gender, MaritalStatus, Nationality, Phone, Email, Address,
                JobTitle, Department, _joinDate, IsManager, ManagerID, EcName, EcRelationship,
                EcContact, Field1, Field2, Field3, StaffID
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
                Message: `No matching record found for StaffID ${StaffID}`
            });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const getStaffByStaffID = async (req, res) => {
    const { staffID } = req.params; // Assuming StaffID is passed as a URL parameter

    try {
        const response = await pool.query(`
            SELECT staff.*, departments.DepartmentName
            FROM staff staff
            LEFT JOIN departments departments
            ON staff.Department = departments.DepartmentID
            WHERE staff.StaffID = ?
        `, [staffID]);

        if (response[0].length > 0) {
            res.json(response[0][0] // Return the first staff member found
            );
        } else {
            res.json({
                IsSuccess: false,
                Message: `No staff member found with StaffID ${staffID}`
            });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};
