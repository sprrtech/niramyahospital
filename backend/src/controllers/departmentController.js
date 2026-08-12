import pool from '../config/db.js';

export const getDepartmentAll = async (req, res) => {
    try {
        const response = await pool.query('SELECT * FROM departments');
        res.json({
            Count: response[0].length ?? 0,
            Data: response[0] ?? []
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const createNewDepartment = async (req, res) => {
    const { DepartmentName, ShortName, Description } = req.body;
    try {
        const resp = await pool.query('INSERT INTO departments(DepartmentName, ShortName, Description) VALUES(?, ? , ?)', [DepartmentName, ShortName, Description]);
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

export const deleteDepartmentByDepartmentID = async (req, res) => {
    const { DepartmentID } = req.body;
    try {
        const response = await pool.query('DELETE FROM departments WHERE DepartmentID=?', [DepartmentID]);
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

export const updateDepartmentByDepartmentID = async (req, res) => {
    const { DepartmentID, DepartmentName, Active, ShortName, Description } = req.body;
    try {
        const [rows] = await pool.query('SELECT * FROM departments WHERE DepartmentID=?', [DepartmentID]);
        const foundDepartment = rows[0];

        if (foundDepartment) {
            foundDepartment.Name = DepartmentName ?? foundDepartment.DepartmentName;
            foundDepartment.About = Description ?? foundDepartment.Description;
            foundDepartment.ShortName = ShortName ?? foundDepartment.ShortName;
            foundDepartment.Active = Active !== undefined ? Active : foundDepartment.Active;

            const query = `
    UPDATE departments
    SET
      DepartmentName = ?,
      Description = ?,
      ShortName = ?,
      Active = ?
    WHERE DepartmentID = ?;
  `;

            // Values to update
            const values = [
                DepartmentName,
                Description,
                ShortName,
                Active,
                DepartmentID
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
                Message: `No matching record found for DoctorID ${DepartmentID}`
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

