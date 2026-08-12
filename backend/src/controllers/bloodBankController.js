import { format, parseISO } from 'date-fns';
import pool from '../config/db.js';

const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// ---------------------------------------------------------------------------
// Helper — compute available units for a blood group (or all groups)
// Available = total stocked - total assigned
// ---------------------------------------------------------------------------
async function getAvailableUnits(bloodGroup = null) {
    let stockQuery = `SELECT BloodGroup, COALESCE(SUM(Units), 0) AS TotalStocked FROM blood_bank_stock`;
    let assignQuery = `SELECT BloodGroup, COALESCE(SUM(Units), 0) AS TotalAssigned FROM blood_bank_assignments`;
    const params = [];

    if (bloodGroup) {
        stockQuery  += ' WHERE BloodGroup = ?';
        assignQuery += ' WHERE BloodGroup = ?';
        params.push(bloodGroup);
    }

    stockQuery  += ' GROUP BY BloodGroup';
    assignQuery += ' GROUP BY BloodGroup';

    const [[stockRows], [assignRows]] = await Promise.all([
        pool.query(stockQuery, params),
        pool.query(assignQuery, params),
    ]);

    // Build a map of assigned units per blood group
    const assignedMap = {};
    for (const row of assignRows) {
        assignedMap[row.BloodGroup] = Number(row.TotalAssigned);
    }

    // Merge: available = stocked - assigned
    return stockRows.map(row => ({
        BloodGroup:     row.BloodGroup,
        TotalStocked:   Number(row.TotalStocked),
        TotalAssigned:  assignedMap[row.BloodGroup] ?? 0,
        Available:      Number(row.TotalStocked) - (assignedMap[row.BloodGroup] ?? 0),
    }));
}

// ---------------------------------------------------------------------------
// GET /api/BloodBank/Availability
// Lists available units for all blood groups (or one specific group)
// Body: { BloodGroup? }
// ---------------------------------------------------------------------------
export const getBloodAvailability = async (req, res) => {
    const { BloodGroup } = req.body ?? {};

    if (BloodGroup && !VALID_BLOOD_GROUPS.includes(BloodGroup)) {
        return res.status(400).json({
            IsSuccess: false,
            Message: `Invalid BloodGroup. Must be one of: ${VALID_BLOOD_GROUPS.join(', ')}`,
        });
    }

    try {
        const rows = await getAvailableUnits(BloodGroup ?? null);

        // If a specific blood group was requested but has no stock records, return 0
        if (BloodGroup && rows.length === 0) {
            return res.json({
                Count: 1,
                Data: [{ BloodGroup, TotalStocked: 0, TotalAssigned: 0, Available: 0 }],
            });
        }

        // For "all groups" view, fill in missing groups with zero
        if (!BloodGroup) {
            const existingGroups = new Set(rows.map(r => r.BloodGroup));
            for (const bg of VALID_BLOOD_GROUPS) {
                if (!existingGroups.has(bg)) {
                    rows.push({ BloodGroup: bg, TotalStocked: 0, TotalAssigned: 0, Available: 0 });
                }
            }
            // Sort in canonical order
            rows.sort((a, b) =>
                VALID_BLOOD_GROUPS.indexOf(a.BloodGroup) - VALID_BLOOD_GROUPS.indexOf(b.BloodGroup)
            );
        }

        return res.json({ Count: rows.length, Data: rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

// ---------------------------------------------------------------------------
// POST /api/BloodBank/Stock/Add
// Add blood units to the bank (donation / procurement)
// ---------------------------------------------------------------------------
export const addBloodStock = async (req, res) => {
    const {
        BloodGroup,
        Units,
        Source,
        DonorName,
        DonorMobile,
        CollectedOn,
        ExpiryDate,
        BagNo,
        Remarks,
        CreatedBy,
    } = req.body;

    if (!BloodGroup || !VALID_BLOOD_GROUPS.includes(BloodGroup)) {
        return res.status(400).json({
            IsSuccess: false,
            Message: `BloodGroup is required and must be one of: ${VALID_BLOOD_GROUPS.join(', ')}`,
        });
    }
    if (!Units || Units <= 0) {
        return res.status(400).json({ IsSuccess: false, Message: 'Units must be a positive number' });
    }
    if (!CollectedOn) {
        return res.status(400).json({ IsSuccess: false, Message: 'CollectedOn date is required' });
    }

    const _collectedOn = format(parseISO(CollectedOn), 'yyyy-MM-dd');
    const _expiryDate  = ExpiryDate ? format(parseISO(ExpiryDate), 'yyyy-MM-dd') : null;

    try {
        const [result] = await pool.query(
            `INSERT INTO blood_bank_stock
                (BloodGroup, Units, Source, DonorName, DonorMobile, CollectedOn, ExpiryDate, BagNo, Remarks, CreatedBy)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [BloodGroup, Units, Source ?? null, DonorName ?? null, DonorMobile ?? null,
             _collectedOn, _expiryDate, BagNo ?? null, Remarks ?? null, CreatedBy ?? null]
        );

        return res.json({
            IsSuccess: true,
            Message: `${Units} unit(s) of ${BloodGroup} added to blood bank`,
            StockID: result.insertId,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

// ---------------------------------------------------------------------------
// POST /api/BloodBank/Stock/Update
// Update an existing stock entry (correct data entry errors)
// ---------------------------------------------------------------------------
export const updateBloodStock = async (req, res) => {
    const { StockID, BloodGroup, Units, Source, DonorName, DonorMobile,
            CollectedOn, ExpiryDate, BagNo, Remarks, LastUpdatedBy } = req.body;

    if (!StockID) {
        return res.status(400).json({ IsSuccess: false, Message: 'StockID is required' });
    }
    if (BloodGroup && !VALID_BLOOD_GROUPS.includes(BloodGroup)) {
        return res.status(400).json({ IsSuccess: false, Message: `Invalid BloodGroup` });
    }

    try {
        const [rows] = await pool.query('SELECT * FROM blood_bank_stock WHERE StockID = ?', [StockID]);
        if (!rows.length) {
            return res.json({ IsSuccess: false, Message: `No stock entry found for StockID ${StockID}` });
        }

        const existing = rows[0];
        const _collectedOn = CollectedOn ? format(parseISO(CollectedOn), 'yyyy-MM-dd') : existing.CollectedOn;
        const _expiryDate  = ExpiryDate  ? format(parseISO(ExpiryDate),  'yyyy-MM-dd') : existing.ExpiryDate;

        await pool.query(
            `UPDATE blood_bank_stock SET
                BloodGroup = ?, Units = ?, Source = ?, DonorName = ?, DonorMobile = ?,
                CollectedOn = ?, ExpiryDate = ?, BagNo = ?, Remarks = ?, LastUpdatedBy = ?
             WHERE StockID = ?`,
            [
                BloodGroup    ?? existing.BloodGroup,
                Units         ?? existing.Units,
                Source        ?? existing.Source,
                DonorName     ?? existing.DonorName,
                DonorMobile   ?? existing.DonorMobile,
                _collectedOn,
                _expiryDate,
                BagNo         ?? existing.BagNo,
                Remarks       ?? existing.Remarks,
                LastUpdatedBy ?? null,
                StockID,
            ]
        );

        return res.json({ IsSuccess: true, Message: 'Stock entry updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

// ---------------------------------------------------------------------------
// POST /api/BloodBank/Stock/Delete
// Delete a stock entry
// ---------------------------------------------------------------------------
export const deleteBloodStock = async (req, res) => {
    const { StockID } = req.body;
    if (!StockID) return res.status(400).json({ IsSuccess: false, Message: 'StockID is required' });

    try {
        const [result] = await pool.query('DELETE FROM blood_bank_stock WHERE StockID = ?', [StockID]);
        if (result.affectedRows > 0) {
            return res.json({ IsSuccess: true, Message: 'Stock entry deleted' });
        }
        return res.json({ IsSuccess: false, Message: `No stock entry found for StockID ${StockID}` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

// ---------------------------------------------------------------------------
// POST /api/BloodBank/Assign
// Assign blood units to a patient — validates sufficient stock first
// ---------------------------------------------------------------------------
export const assignBloodToPatient = async (req, res) => {
    const {
        BloodGroup,
        Units,
        PatientID,
        PatientName,
        PatientMobile,
        AppointmentID,
        IPDRegNo,
        AssignedOn,
        Purpose,
        AssignedBy,
        Remarks,
        CreatedBy,
    } = req.body;

    if (!BloodGroup || !VALID_BLOOD_GROUPS.includes(BloodGroup)) {
        return res.status(400).json({
            IsSuccess: false,
            Message: `BloodGroup is required and must be one of: ${VALID_BLOOD_GROUPS.join(', ')}`,
        });
    }
    if (!Units || Units <= 0) {
        return res.status(400).json({ IsSuccess: false, Message: 'Units must be a positive number' });
    }
    if (!PatientID && !PatientName) {
        return res.status(400).json({ IsSuccess: false, Message: 'Either PatientID or PatientName is required' });
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // Check available stock
        const available = await getAvailableUnits(BloodGroup);
        const availableUnits = available[0]?.Available ?? 0;

        if (availableUnits < Units) {
            await connection.rollback();
            return res.status(409).json({
                IsSuccess: false,
                Message: `Insufficient stock. Requested: ${Units} unit(s), Available: ${availableUnits} unit(s) of ${BloodGroup}`,
                Available: availableUnits,
                Requested: Units,
            });
        }

        // Resolve patient info from DB if PatientID provided
        let resolvedPatientName = PatientName ?? null;
        let resolvedPatientMobile = PatientMobile ?? null;

        if (PatientID) {
            const [patientRows] = await connection.query(
                'SELECT Name, Mobile FROM patients WHERE ID = ?', [PatientID]
            );
            if (patientRows.length) {
                resolvedPatientName   = resolvedPatientName   ?? patientRows[0].Name;
                resolvedPatientMobile = resolvedPatientMobile ?? patientRows[0].Mobile;
            }
        }

        const _assignedOn = AssignedOn
            ? format(parseISO(AssignedOn), 'yyyy-MM-dd HH:mm:ss')
            : format(new Date(), 'yyyy-MM-dd HH:mm:ss');

        const [result] = await connection.query(
            `INSERT INTO blood_bank_assignments
                (BloodGroup, Units, PatientID, PatientName, PatientMobile, AppointmentID, IPDRegNo,
                 AssignedOn, Purpose, AssignedBy, Remarks, CreatedBy)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [BloodGroup, Units, PatientID ?? null, resolvedPatientName, resolvedPatientMobile,
             AppointmentID ?? null, IPDRegNo ?? null, _assignedOn,
             Purpose ?? null, AssignedBy ?? null, Remarks ?? null, CreatedBy ?? null]
        );

        await connection.commit();

        return res.json({
            IsSuccess: true,
            Message: `${Units} unit(s) of ${BloodGroup} assigned successfully`,
            AssignmentID: result.insertId,
            RemainingAvailable: availableUnits - Units,
        });
    } catch (err) {
        await connection.rollback();
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    } finally {
        connection.release();
    }
};

// ---------------------------------------------------------------------------
// POST /api/BloodBank/Assignment/Update
// Correct an assignment record
// ---------------------------------------------------------------------------
export const updateAssignment = async (req, res) => {
    const { AssignmentID, Units, Purpose, AssignedOn, Remarks, LastUpdatedBy } = req.body;

    if (!AssignmentID) {
        return res.status(400).json({ IsSuccess: false, Message: 'AssignmentID is required' });
    }

    try {
        const [rows] = await pool.query('SELECT * FROM blood_bank_assignments WHERE AssignmentID = ?', [AssignmentID]);
        if (!rows.length) {
            return res.json({ IsSuccess: false, Message: `No assignment found for AssignmentID ${AssignmentID}` });
        }

        const existing = rows[0];
        const _assignedOn = AssignedOn
            ? format(parseISO(AssignedOn), 'yyyy-MM-dd HH:mm:ss')
            : existing.AssignedOn;

        await pool.query(
            `UPDATE blood_bank_assignments SET
                Units = ?, Purpose = ?, AssignedOn = ?, Remarks = ?, LastUpdatedBy = ?
             WHERE AssignmentID = ?`,
            [
                Units         ?? existing.Units,
                Purpose       ?? existing.Purpose,
                _assignedOn,
                Remarks       ?? existing.Remarks,
                LastUpdatedBy ?? null,
                AssignmentID,
            ]
        );

        return res.json({ IsSuccess: true, Message: 'Assignment updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

// ---------------------------------------------------------------------------
// POST /api/BloodBank/Assignment/Delete
// Delete / reverse an assignment
// ---------------------------------------------------------------------------
export const deleteAssignment = async (req, res) => {
    const { AssignmentID } = req.body;
    if (!AssignmentID) return res.status(400).json({ IsSuccess: false, Message: 'AssignmentID is required' });

    try {
        const [result] = await pool.query('DELETE FROM blood_bank_assignments WHERE AssignmentID = ?', [AssignmentID]);
        if (result.affectedRows > 0) {
            return res.json({ IsSuccess: true, Message: 'Assignment deleted (units returned to available stock)' });
        }
        return res.json({ IsSuccess: false, Message: `No assignment found for AssignmentID ${AssignmentID}` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

// ---------------------------------------------------------------------------
// POST /api/BloodBank/Stock/Search
// Search / filter stock entries
// ---------------------------------------------------------------------------
export const searchBloodStock = async (req, res) => {
    const { BloodGroup, Source, FromDate, ToDate, currentPage = 1, pageSize = 50 } = req.body;

    try {
        let conditions = [];
        let params = [];

        if (BloodGroup) { conditions.push('BloodGroup = ?');      params.push(BloodGroup); }
        if (Source)     { conditions.push('Source = ?');           params.push(Source); }
        if (FromDate)   { conditions.push('CollectedOn >= ?');     params.push(FromDate); }
        if (ToDate)     { conditions.push('CollectedOn <= ?');     params.push(ToDate); }

        const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

        const [[{ total }]] = await pool.query(
            `SELECT COUNT(*) AS total FROM blood_bank_stock ${where}`, params
        );

        const offset = (currentPage - 1) * pageSize;
        const [rows] = await pool.query(
            `SELECT * FROM blood_bank_stock ${where}
             ORDER BY CollectedOn DESC, StockID DESC
             LIMIT ? OFFSET ?`,
            [...params, Number(pageSize), Number(offset)]
        );

        return res.json({ Count: total, Data: rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

// ---------------------------------------------------------------------------
// POST /api/BloodBank/Assignment/Search
// Search / filter assignment records
// ---------------------------------------------------------------------------
export const searchAssignments = async (req, res) => {
    const {
        BloodGroup, PatientID, PatientName, AppointmentID, IPDRegNo,
        FromDate, ToDate, currentPage = 1, pageSize = 50,
    } = req.body;

    try {
        let conditions = [];
        let params = [];

        if (BloodGroup)    { conditions.push('a.BloodGroup = ?');      params.push(BloodGroup); }
        if (PatientID)     { conditions.push('a.PatientID = ?');        params.push(PatientID); }
        if (PatientName)   { conditions.push('a.PatientName LIKE ?');   params.push(`%${PatientName}%`); }
        if (AppointmentID) { conditions.push('a.AppointmentID = ?');    params.push(AppointmentID); }
        if (IPDRegNo)      { conditions.push('a.IPDRegNo = ?');         params.push(IPDRegNo); }
        if (FromDate)      { conditions.push('DATE(a.AssignedOn) >= ?');params.push(FromDate); }
        if (ToDate)        { conditions.push('DATE(a.AssignedOn) <= ?');params.push(ToDate); }

        const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

        const [[{ total }]] = await pool.query(
            `SELECT COUNT(*) AS total FROM blood_bank_assignments a ${where}`, params
        );

        const offset = (currentPage - 1) * pageSize;
        const [rows] = await pool.query(
            `SELECT
                a.*,
                p.PatientID AS PatientCode,
                p.Name      AS PatientNameFromDB,
                p.BloodGroup AS PatientBloodGroup
             FROM blood_bank_assignments a
             LEFT JOIN patients p ON a.PatientID = p.ID
             ${where}
             ORDER BY a.AssignedOn DESC
             LIMIT ? OFFSET ?`,
            [...params, Number(pageSize), Number(offset)]
        );

        return res.json({ Count: total, Data: rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

// ---------------------------------------------------------------------------
// POST /api/BloodBank/Summary/Stock
// Stock summary — total added per blood group, optionally filtered by date range
// ---------------------------------------------------------------------------
export const getStockSummary = async (req, res) => {
    const { FromDate, ToDate } = req.body ?? {};

    try {
        let conditions = [];
        let params = [];

        if (FromDate) { conditions.push('CollectedOn >= ?'); params.push(FromDate); }
        if (ToDate)   { conditions.push('CollectedOn <= ?'); params.push(ToDate); }

        const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

        const [rows] = await pool.query(
            `SELECT
                BloodGroup,
                COUNT(StockID)     AS TotalEntries,
                SUM(Units)         AS TotalUnits,
                MIN(CollectedOn)   AS EarliestCollection,
                MAX(CollectedOn)   AS LatestCollection
             FROM blood_bank_stock
             ${where}
             GROUP BY BloodGroup
             ORDER BY FIELD(BloodGroup, 'A+','A-','B+','B-','AB+','AB-','O+','O-')`,
            params
        );

        // Fill in groups with no stock entries
        const existingGroups = new Set(rows.map(r => r.BloodGroup));
        for (const bg of VALID_BLOOD_GROUPS) {
            if (!existingGroups.has(bg)) {
                rows.push({ BloodGroup: bg, TotalEntries: 0, TotalUnits: 0,
                            EarliestCollection: null, LatestCollection: null });
            }
        }

        rows.sort((a, b) =>
            VALID_BLOOD_GROUPS.indexOf(a.BloodGroup) - VALID_BLOOD_GROUPS.indexOf(b.BloodGroup)
        );

        return res.json({ Count: rows.length, Data: rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

// ---------------------------------------------------------------------------
// POST /api/BloodBank/Summary/Assignments
// Assignment summary — total units assigned per blood group
// ---------------------------------------------------------------------------
export const getAssignmentSummary = async (req, res) => {
    const { FromDate, ToDate } = req.body ?? {};

    try {
        let conditions = [];
        let params = [];

        if (FromDate) { conditions.push('DATE(AssignedOn) >= ?'); params.push(FromDate); }
        if (ToDate)   { conditions.push('DATE(AssignedOn) <= ?'); params.push(ToDate); }

        const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

        const [rows] = await pool.query(
            `SELECT
                BloodGroup,
                COUNT(AssignmentID)  AS TotalAssignments,
                SUM(Units)           AS TotalUnitsAssigned,
                MIN(AssignedOn)      AS EarliestAssignment,
                MAX(AssignedOn)      AS LatestAssignment
             FROM blood_bank_assignments
             ${where}
             GROUP BY BloodGroup
             ORDER BY FIELD(BloodGroup, 'A+','A-','B+','B-','AB+','AB-','O+','O-')`,
            params
        );

        // Fill in groups with no assignment entries
        const existingGroups = new Set(rows.map(r => r.BloodGroup));
        for (const bg of VALID_BLOOD_GROUPS) {
            if (!existingGroups.has(bg)) {
                rows.push({ BloodGroup: bg, TotalAssignments: 0, TotalUnitsAssigned: 0,
                            EarliestAssignment: null, LatestAssignment: null });
            }
        }

        rows.sort((a, b) =>
            VALID_BLOOD_GROUPS.indexOf(a.BloodGroup) - VALID_BLOOD_GROUPS.indexOf(b.BloodGroup)
        );

        return res.json({ Count: rows.length, Data: rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

// ---------------------------------------------------------------------------
// POST /api/BloodBank/Summary/Patient
// All blood assignments for a specific patient
// ---------------------------------------------------------------------------
export const getPatientBloodHistory = async (req, res) => {
    const { PatientID } = req.body;
    if (!PatientID) {
        return res.status(400).json({ IsSuccess: false, Message: 'PatientID is required' });
    }

    try {
        const [rows] = await pool.query(
            `SELECT
                a.*,
                p.PatientID  AS PatientCode,
                p.Name       AS PatientNameFromDB,
                p.BloodGroup AS PatientBloodGroup
             FROM blood_bank_assignments a
             LEFT JOIN patients p ON a.PatientID = p.ID
             WHERE a.PatientID = ?
             ORDER BY a.AssignedOn DESC`,
            [PatientID]
        );

        const totalUnits = rows.reduce((sum, r) => sum + r.Units, 0);

        return res.json({
            Count: rows.length,
            TotalUnitsAssigned: totalUnits,
            Data: rows,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};
