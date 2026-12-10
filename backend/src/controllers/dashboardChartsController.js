import pool from '../config/db.js';

// ─────────────────────────────────────────────────────────────────────────────
// GET /masterdata/dashboard/charts?year=2026
// Read-only aggregates for the admin dashboard charts.
//   year omitted → last 13 months (rolling)   year=YYYY → Jan..Dec of that year
// Each block runs on its own: if one query fails (e.g. a column is named
// differently on an older database) that block is null and the rest still load.
// ─────────────────────────────────────────────────────────────────────────────

const rangeFilter = (column, year) => (year
  ? { sql: `YEAR(${column}) = ?`, params: [year] }
  : { sql: `${column} >= DATE_FORMAT(CURDATE() - INTERVAL 12 MONTH, '%Y-%m-01') AND ${column} < CURDATE() + INTERVAL 1 DAY`, params: [] });

// Runs the first variant that succeeds (column names differ between schemas).
const firstWorking = async (variants) => {
  for (const run of variants) {
    try {
      return await run();
    } catch (err) {
      if (err?.code !== 'ER_BAD_FIELD_ERROR' && err?.code !== 'ER_NO_SUCH_TABLE') throw err;
    }
  }
  return null;
};

const safe = async (label, fn) => {
  try {
    return await fn();
  } catch (err) {
    console.error(`dashboard charts: ${label} failed`, err?.message);
    return null;
  }
};

const monthlyCount = async (table, column, year, extraWhere = '') => {
  const f = rangeFilter(column, year);
  const [rows] = await pool.query(
    `SELECT DATE_FORMAT(${column}, '%Y-%m') AS Month, COUNT(*) AS Count
       FROM ${table}
      WHERE ${f.sql} ${extraWhere}
      GROUP BY DATE_FORMAT(${column}, '%Y-%m')
      ORDER BY Month`,
    f.params
  );
  return rows.map((r) => ({ Month: r.Month, Count: Number(r.Count) || 0 }));
};

export const getDashboardCharts = async (req, res) => {
  const yearParam = parseInt(req.query.year, 10);
  const year = Number.isInteger(yearParam) && yearParam > 2000 && yearParam < 2100 ? yearParam : null;

  const [monthlyOPD, monthlyIPD, monthlyRevenue, gender, topDepartments, emergencyCount, years] = await Promise.all([
    safe('monthlyOPD', () => monthlyCount('appointments', 'AppointmentDate', year)),

    safe('monthlyIPD', () => firstWorking([
      () => monthlyCount('ipd_patients', 'AdmissionDateTime', year),
      () => monthlyCount('ipd_patients', 'AdmissionDate', year),
      () => monthlyCount('ipd_patients', 'CreatedOn', year),
    ])),

    safe('monthlyRevenue', () => firstWorking(['PaymentDate', 'CreatedOn'].map((col) => async () => {
      const f = rangeFilter(col, year);
      const [rows] = await pool.query(
        `SELECT DATE_FORMAT(${col}, '%Y-%m') AS Month, COALESCE(SUM(PaymentAmount), 0) AS Amount
           FROM patient_payments
          WHERE ${f.sql}
          GROUP BY DATE_FORMAT(${col}, '%Y-%m')
          ORDER BY Month`,
        f.params
      );
      return rows.map((r) => ({ Month: r.Month, Amount: Number(r.Amount) || 0 }));
    }))),

    safe('gender', async () => {
      const [rows] = await pool.query(
        `SELECT COALESCE(NULLIF(TRIM(Gender), ''), 'Unknown') AS Gender, COUNT(*) AS Count
           FROM patients
          GROUP BY COALESCE(NULLIF(TRIM(Gender), ''), 'Unknown')
          ORDER BY Count DESC`
      );
      return rows.map((r) => ({ Gender: r.Gender, Count: Number(r.Count) || 0 }));
    }),

    safe('topDepartments', async () => {
      const f = rangeFilter('a.AppointmentDate', year);
      const [rows] = await pool.query(
        `SELECT d.DepartmentName, COUNT(*) AS Count
           FROM appointments a
           JOIN departments d ON d.DepartmentID = a.DepartmentID
          WHERE ${f.sql}
          GROUP BY d.DepartmentID, d.DepartmentName
          ORDER BY Count DESC
          LIMIT 6`,
        f.params
      );
      return rows.map((r) => ({ DepartmentName: r.DepartmentName, Count: Number(r.Count) || 0 }));
    }),

    safe('emergencyCount', async () => {
      const [rows] = await pool.query('SELECT COUNT(*) AS Count FROM appointments WHERE IsEmergency = 1');
      return Number(rows?.[0]?.Count) || 0;
    }),

    safe('years', async () => {
      const [rows] = await pool.query(
        `SELECT DISTINCT YEAR(AppointmentDate) AS Year
           FROM appointments
          WHERE AppointmentDate IS NOT NULL
          ORDER BY Year DESC`
      );
      return rows.map((r) => Number(r.Year)).filter(Boolean);
    }),
  ]);

  res.json({
    Year: year,
    MonthlyOPD: monthlyOPD,
    MonthlyIPD: monthlyIPD,
    MonthlyRevenue: monthlyRevenue,
    Gender: gender,
    TopDepartments: topDepartments,
    EmergencyCount: emergencyCount,
    Years: years,
  });
};
