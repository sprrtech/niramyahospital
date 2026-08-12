import { format } from "date-fns";
import pool from "../config/db.js";

export const getPaginatedMasterDataForDoctors = async (req, res) => {
  const { Name, currentPage, pageSize } = req.query;
  try {
    const [rows,] = await pool.query('CALL SP_GetDoctorsForAutoComplete(?, ?, ?)', [Name ?? '', currentPage, pageSize]);
    console.log('rows', rows);
    res.json({
      Count: rows[0][0].Count ?? 0,
      Data: rows[1] ?? []
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
  }
};


export const getPaginatedMasterDataForDepartments = async (req, res) => {
  const { Name, currentPage = 1, pageSize = 20 } = req.query;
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

export const getDashboardData = async (req, res) => {
  const dataMap = {
    0: 'TotalPatients',
    1: 'TotalOPDPatents',
    2: 'TotalIPDPatents',
    3: 'TotalEarnings',
    4: 'TotalAppointments',
    5: 'TotalDoctorCount',
    6: 'TotalStaffCount',
    7: 'TotalOperations',
    8: 'TotalAdmittedCount',
    9: 'TotalDischargedCount'
  }
  try {
    const [rows] = await pool.query('CALL SP_GetDashboardData');
    if (rows && rows[0]) {
      const result = rows[0].reduce((acc, curr, index) => {
        acc[dataMap[index]] = parseFloat(curr.TotalPatientCount) ?? 0;
        return acc;
      }, {});

      return res.json(result);
    }
    return {};

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
  }
};

export const getLinkTableData = async (req, res) => {
  const { Source, SourceID, Target } = req.body;
  const [rows] = await pool.query('SELECT Source, SourceID, Target, TargetID, TargetValue FROM link_table WHERE Source = ? AND SourceID = ? AND Target = ?', [Source, SourceID, Target]);

  return res.json(rows[0]);
};

export const getAllMasterData = async (req, res) => {
  try {
    const { MDType } = req.body;

    let query = 'SELECT * FROM master_data';
    const params = [];

    if (MDType) {
      query += ' WHERE MDType = ?';
      params.push(MDType);
    }

    const [rows] = await pool.query(query, params);

    res.json({
      Count: rows?.length,
      Data: rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
  }
};

export const insertMasterData = async (req, res) => {
  const { MDName, MDType, MDDescription } = req.body;
  try {
    const resp = await pool.query('INSERT INTO master_data(MDName, MDType, MDDescription) VALUES(?, ? , ?)', [MDName, MDType, MDDescription]);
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

export const updateMasterData = async (req, res) => {
  const { ID, MDName, MDType, MDDescription } = req.body;

  if (!ID) {
    return res.status(400).json({ error: 'ID is required for update' });
  }

  try {
    const query = `
        UPDATE master_data
        SET MDName = ?, MDType = ?, MDDescription = ?
        WHERE ID = ?
      `;

    const values = [MDName, MDType, MDDescription, ID];

    const [result] = await pool.query(query, values);

    res.json({
      IsSuccess: result.affectedRows > 0,
      Message: result.affectedRows > 0 ? 'Master data updated' : 'No record updated',
    });
  } catch (err) {
    console.error('DB Update Error:', err);
    res.status(500).json({ error: err.message ?? 'Database update failed' });
  }
};

export const insertMasterDataItem = async (req, res) => {
  const {
    MDID,
    MDItemName,
    MDItemDescription,
    Active,
    StoreValue,
    MinValue,
    Field1,
  } = req.body;

  try {
    const query = `
        INSERT INTO master_data_item (
          MDID,
          MDItemName,
          MDItemDescription,
          Active,
          StoreValue,
          MinValue,
          Field1,
          RunningQuantity
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;

    const values = [
      MDID,
      MDItemName,
      MDItemDescription,
      Active ?? true,        // Default to true if undefined
      StoreValue ?? 0,       // Default to 0
      MinValue ?? 5,         // Default to 0
      Field1 ?? null,
      0
    ];

    const [result] = await pool.query(query, values);

    await createStockAuditEntry(pool, result.insertId ?? 0, 'StockItemAdded', 'Item has been added', MDItemName, StoreValue);

    res.json({
      IsSuccess: true,
      Message: 'Master data item inserted successfully',
      InsertedID: result.insertId
    });
  } catch (err) {
    console.error('DB Insert Error:', err);
    res.status(500).json({ error: err.message ?? 'Database insert failed' });
  }
};

async function createStockAuditEntry(conPool, recordID, auditType, details, itemName, itemQuantity) {
  const createdOn = format(new Date(), 'yyyy-MM-dd HH:mm:ss');
  try {
    const [rows] = await conPool.query(
      'INSERT INTO stock_audit (RecordID, AuditType, CreatedOn, Details, ItemName, ItemQuantity) VALUES (?, ?, ?, ?, ?, ?)',
      [recordID, auditType, createdOn, details, itemName, itemQuantity]
    );
    return rows.insertId;
  } catch (error) {
    console.error('Error creating stock audit entry:', error);
    throw error;
  }
}

export const updateMasterDataItem = async (req, res) => {
  const {
    MDItemID,        // Assuming you have this as primary key
    MDID,
    MDItemName,
    MDItemDescription,
    Active,
    StoreValue,
    MinValue,
    Field1,
    Field2
  } = req.body;

  if (!MDItemID) {
    return res.status(400).json({ error: 'MDItemID is required for update' });
  }

  try {
    const query = `
        UPDATE master_data_item
        SET 
          MDID = ?,
          MDItemName = ?,
          MDItemDescription = ?,
          Active = ?,
          StoreValue = ?,
          MinValue = ?,
          Field1 = ?,
          RunningQuantity = ?
        WHERE ItemID = ?
      `;

    const values = [
      MDID,
      MDItemName,
      MDItemDescription,
      Active ?? true,
      StoreValue ?? 0,
      MinValue ?? 0,
      Field1 ?? null,
      Field2 ?? 0,
    ];

    const [result] = await pool.query(query, values);

    res.json({
      IsSuccess: result.affectedRows > 0,
      Message: result.affectedRows > 0 ? 'Item updated successfully' : 'No item updated',
    });
  } catch (err) {
    console.error('DB Update Error:', err);
    res.status(500).json({ error: err.message ?? 'Database update failed' });
  }
}; // 

export const addMoreQuantityToMasterDataItem = async (req, res) => {
  const {
    MDItemID,        // Assuming you have this as primary key
    StoreValue,
    ItemName,
    NewQuantity,
  } = req.body;

  if (!MDItemID) {
    return res.status(400).json({ error: 'MDItemID is required for update' });
  }

  try {
    const query = `
        UPDATE master_data_item
        SET 
          StoreValue = ?
        WHERE MDItemID = ?
      `;

    const values = [
      StoreValue ?? 0,
      MDItemID
    ];

    const [result] = await pool.query(query, values);

    await createStockAuditEntry(pool, MDItemID, 'StockQuantityAdded', 'More Quantity Added', ItemName, NewQuantity);

    res.json({
      IsSuccess: result.affectedRows > 0,
      Message: result.affectedRows > 0 ? 'Item updated successfully' : 'No item updated',
    });
  } catch (err) {
    console.error('DB Update Error:', err);
    res.status(500).json({ error: err.message ?? 'Database update failed' });
  }
};

export const addReturnEntryForMasterDataItem = async (req, res) => {
  const {
    MDItemID,        // Assuming you have this as primary key
    RunningQuantity,
    NewQuantity,
    ItemName,
    Details
  } = req.body;

  if (!MDItemID) {
    return res.status(400).json({ error: 'MDItemID is required for update' });
  }

  try {
    const query = `
        UPDATE master_data_item
        SET 
          RunningQuantity = ?
        WHERE MDItemID = ?
      `;

    const values = [
      RunningQuantity ?? 0,
      MDItemID
    ];

    const [result] = await pool.query(query, values);
    await createStockAuditEntry(pool, MDItemID, 'StockItemReturn', Details ?? 'Item has been added back', ItemName, NewQuantity);

    res.json({
      IsSuccess: result.affectedRows > 0,
      Message: result.affectedRows > 0 ? 'Item updated successfully' : 'No item updated',
    });
  } catch (err) {
    console.error('DB Update Error:', err);
    res.status(500).json({ error: err.message ?? 'Database update failed' });
  }
};

export const addOutEntryForMasterDataItem = async (req, res) => {
  const {
    MDItemID,        // Assuming you have this as primary key
    RunningQuantity,
    NewQuantity,
    ItemName,
    Details
  } = req.body;

  if (!MDItemID) {
    return res.status(400).json({ error: 'MDItemID is required for update' });
  }

  try {
    const query = `
        UPDATE master_data_item
        SET 
          RunningQuantity = ?
        WHERE MDItemID = ?
      `;

    const values = [
      RunningQuantity ?? 0,
      MDItemID
    ];

    const [result] = await pool.query(query, values);

    await createStockAuditEntry(pool, MDItemID, 'StockItemOut', Details ?? 'Item has been added back', ItemName, NewQuantity);

    res.json({
      IsSuccess: result.affectedRows > 0,
      Message: result.affectedRows > 0 ? 'Item updated successfully' : 'No item updated',
    });
  } catch (err) {
    console.error('DB Update Error:', err);
    res.status(500).json({ error: err.message ?? 'Database update failed' });
  }
};

export const getMasterDataItemByMDID = async (req, res) => {
  const { MDID } = req.body; // Assuming ItemID is passed as a URL parameter

  if (!MDID) {
    return res.status(400).json({ error: 'ItemID is required' });
  }

  try {
    const query = `
        SELECT
          mdi.*, md.MDName
        FROM master_data_item mdi
        LEFT JOIN master_data md ON md.MDID = mdi.MDID
        WHERE mdi.MDID = ?
      `;

    const [result] = await pool.query(query, [MDID]);

    if (result.length === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json({
      IsSuccess: true,
      Data: result,
      Message: 'Item retrieved successfully'
    });
  } catch (err) {
    console.error('DB Query Error:', err);
    res.status(500).json({ error: err.message || 'Database query failed' });
  }
};

export const getAuditRecordByRecordID = async(req, res) => {
  const { RecordID } = req.body;
  try {
      const [rows] = await pool.query('SELECT * FROM stock_audit WHERE RecordID=? ORDER BY CreatedOn DESC', [RecordID]);
      res.json({
          Count: rows?.length,
          Data: rows
      });
  } catch (err) {
      console.error(err);
      res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
  }
}

export const getAnyaliticalDataForAppointments = async(req, res) => {
  try {
    const [rows] = await pool.query(`
        SELECT
    DATE_FORMAT(AppointmentDate, '%Y-%m') AS Month,
    COUNT(*) AS RecordCount
FROM
    appointments
GROUP BY
    DATE_FORMAT(AppointmentDate, '%Y-%m')
ORDER BY
    Month;
      `)

    console.log('dsdsd', rows);
      res.json({
        Data: rows,
        Count: rows?.length,
      });
  } catch (err) {
    console.log('Error',err);
  }
}

export const getAnyaliticalDataForIPD = async(req, res) => {
  try {
    const [rows] = await pool.query(`
        SELECT
    DATE_FORMAT(AdmissionDate, '%Y-%m') AS Month,
    COUNT(*) AS RecordCount
FROM
    ipd_patients
GROUP BY
    DATE_FORMAT(AdmissionDate, '%Y-%m')
ORDER BY
    Month;
      `)

      res.json({
        Data: rows,
        Count: rows?.length,
      });
  } catch (err) {
    console.log('Error',err);
  }
}