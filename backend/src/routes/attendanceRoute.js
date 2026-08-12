import express from 'express';
import {
    getAttendanceSheet,
    recordAttendance,
    bulkRecordAttendance,
    updateAttendance,
    deleteAttendanceByID,
    searchAttendance,
    getAttendanceByID,
    getAttendanceSummary,
} from '../controllers/attendanceController.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Attendance
 *   description: Daily attendance management for doctors and staff
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     AttendanceType:
 *       type: string
 *       enum: [Present, Absent, HalfDayFirst, HalfDaySecond, Leave, Overtime, Holiday, WeekOff]
 *       description: |
 *         - `Present` – Full day present
 *         - `Absent` – Absent without leave
 *         - `HalfDayFirst` – Present for first half only
 *         - `HalfDaySecond` – Present for second half only
 *         - `Leave` – On approved leave (use LeaveType for sub-type)
 *         - `Overtime` – Worked overtime (use OvertimeHours for duration)
 *         - `Holiday` – Public/declared holiday
 *         - `WeekOff` – Weekly off day
 *
 *     PersonType:
 *       type: string
 *       enum: [Doctor, Staff]
 *
 *     AttendanceRecord:
 *       type: object
 *       properties:
 *         AttendanceID:
 *           type: integer
 *           example: 1
 *         PersonType:
 *           $ref: '#/components/schemas/PersonType'
 *         DoctorID:
 *           type: integer
 *           nullable: true
 *           example: 5
 *         StaffID:
 *           type: integer
 *           nullable: true
 *           example: null
 *         AttendanceDate:
 *           type: string
 *           format: date
 *           example: "2026-06-01"
 *         AttendanceType:
 *           $ref: '#/components/schemas/AttendanceType'
 *         CheckIn:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: "2026-06-01T09:00:00"
 *         CheckOut:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           example: "2026-06-01T17:00:00"
 *         OvertimeHours:
 *           type: number
 *           format: float
 *           nullable: true
 *           example: 2.5
 *         LeaveType:
 *           type: string
 *           nullable: true
 *           example: "Sick"
 *         Remarks:
 *           type: string
 *           nullable: true
 *           example: "Came in late"
 *         CreatedOn:
 *           type: string
 *           format: date-time
 *         LastUpdatedOn:
 *           type: string
 *           format: date-time
 *
 *     AttendanceSheetRow:
 *       type: object
 *       properties:
 *         PersonType:
 *           $ref: '#/components/schemas/PersonType'
 *         PersonID:
 *           type: integer
 *           example: 3
 *         PersonName:
 *           type: string
 *           example: "Dr. Anjali Mehta"
 *         Speciality:
 *           type: string
 *           nullable: true
 *           example: "Cardiology"
 *         DepartmentName:
 *           type: string
 *           nullable: true
 *           example: "Cardiology"
 *         AttendanceID:
 *           type: integer
 *           nullable: true
 *           description: null if attendance not yet recorded for this date
 *         AttendanceDate:
 *           type: string
 *           format: date
 *           nullable: true
 *         AttendanceType:
 *           nullable: true
 *           allOf:
 *             - $ref: '#/components/schemas/AttendanceType'
 *           description: null if attendance not yet recorded
 *
 *     SummaryRow:
 *       type: object
 *       properties:
 *         PersonType:
 *           $ref: '#/components/schemas/PersonType'
 *         PersonID:
 *           type: integer
 *         PersonName:
 *           type: string
 *         DepartmentName:
 *           type: string
 *           nullable: true
 *         Present:
 *           type: integer
 *         Absent:
 *           type: integer
 *         HalfDayFirst:
 *           type: integer
 *         HalfDaySecond:
 *           type: integer
 *         Leave:
 *           type: integer
 *         Overtime:
 *           type: integer
 *         Holiday:
 *           type: integer
 *         WeekOff:
 *           type: integer
 *         TotalOvertimeHours:
 *           type: number
 *           format: float
 *         TotalRecorded:
 *           type: integer
 *
 *     SuccessResponse:
 *       type: object
 *       properties:
 *         IsSuccess:
 *           type: boolean
 *           example: true
 *         Message:
 *           type: string
 *           example: "Operation successful"
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         IsSuccess:
 *           type: boolean
 *           example: false
 *         Message:
 *           type: string
 *           example: "Error description"
 */

/**
 * @swagger
 * /api/Attendance/GetAttendanceSheet:
 *   post:
 *     summary: Get daily attendance sheet
 *     description: >
 *       Returns all active doctors and staff with their attendance status for a given date or month.
 *       People with no attendance record yet appear with `AttendanceType: null` — ideal for rendering
 *       a full attendance grid on the frontend.
 *     tags: [Attendance]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               AttendanceDate:
 *                 type: string
 *                 format: date
 *                 description: Specific date (use this OR Month+Year)
 *                 example: "2026-06-01"
 *               Month:
 *                 type: integer
 *                 description: Month number 1–12 (use with Year)
 *                 example: 6
 *               Year:
 *                 type: integer
 *                 example: 2026
 *               PersonType:
 *                 $ref: '#/components/schemas/PersonType'
 *                 description: Filter to only Doctors or only Staff. Omit for both.
 *           examples:
 *             byDate:
 *               summary: Single date
 *               value: { "AttendanceDate": "2026-06-01" }
 *             byMonth:
 *               summary: Full month
 *               value: { "Month": 6, "Year": 2026 }
 *             doctorsOnly:
 *               summary: Doctors only for a date
 *               value: { "AttendanceDate": "2026-06-01", "PersonType": "Doctor" }
 *     responses:
 *       200:
 *         description: Attendance sheet rows
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 Count:
 *                   type: integer
 *                 Data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/AttendanceSheetRow'
 *       400:
 *         description: Missing date parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/Attendance/GetAttendanceSheet', getAttendanceSheet);

/**
 * @swagger
 * /api/Attendance/Insert:
 *   post:
 *     summary: Record attendance for a single person
 *     description: >
 *       Records attendance for one doctor or staff member on a given date.
 *       Returns 409 if attendance for that person on that date already exists — use Update instead.
 *     tags: [Attendance]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [PersonType, PersonID, AttendanceDate, AttendanceType]
 *             properties:
 *               PersonType:
 *                 $ref: '#/components/schemas/PersonType'
 *               PersonID:
 *                 type: integer
 *                 description: DoctorID or StaffID depending on PersonType
 *                 example: 3
 *               AttendanceDate:
 *                 type: string
 *                 format: date
 *                 example: "2026-06-01"
 *               AttendanceType:
 *                 $ref: '#/components/schemas/AttendanceType'
 *               CheckIn:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *                 example: "2026-06-01T09:00:00"
 *               CheckOut:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *                 example: "2026-06-01T17:00:00"
 *               OvertimeHours:
 *                 type: number
 *                 format: float
 *                 nullable: true
 *                 description: Required when AttendanceType is Overtime
 *                 example: 2.5
 *               LeaveType:
 *                 type: string
 *                 nullable: true
 *                 description: e.g. Sick, Casual, Earned — applicable when AttendanceType is Leave
 *                 example: "Sick"
 *               Remarks:
 *                 type: string
 *                 nullable: true
 *                 example: "Doctor on emergency duty"
 *               CreatedBy:
 *                 type: integer
 *                 nullable: true
 *                 description: UserID of the person recording attendance
 *                 example: 1
 *           examples:
 *             present:
 *               summary: Mark present
 *               value: { "PersonType": "Doctor", "PersonID": 3, "AttendanceDate": "2026-06-01", "AttendanceType": "Present", "CheckIn": "2026-06-01T09:00:00", "CheckOut": "2026-06-01T17:00:00" }
 *             halfDay:
 *               summary: Half day (first half)
 *               value: { "PersonType": "Staff", "PersonID": 7, "AttendanceDate": "2026-06-01", "AttendanceType": "HalfDayFirst" }
 *             leave:
 *               summary: Sick leave
 *               value: { "PersonType": "Staff", "PersonID": 7, "AttendanceDate": "2026-06-01", "AttendanceType": "Leave", "LeaveType": "Sick" }
 *             overtime:
 *               summary: Overtime
 *               value: { "PersonType": "Doctor", "PersonID": 3, "AttendanceDate": "2026-06-01", "AttendanceType": "Overtime", "OvertimeHours": 3 }
 *     responses:
 *       200:
 *         description: Attendance recorded
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 IsSuccess:
 *                   type: boolean
 *                 Message:
 *                   type: string
 *                 AttendanceID:
 *                   type: integer
 *                   example: 42
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Attendance already recorded for this person on this date
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/Attendance/Insert', recordAttendance);

/**
 * @swagger
 * /api/Attendance/BulkInsert:
 *   post:
 *     summary: Record attendance for multiple people at once
 *     description: >
 *       Inserts attendance for a list of doctors/staff in a single call.
 *       Duplicate entries (same person + date) are silently skipped — existing records are not overwritten.
 *       Useful for marking all staff present at the start of a day.
 *     tags: [Attendance]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [Records]
 *             properties:
 *               Records:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [PersonType, PersonID, AttendanceDate, AttendanceType]
 *                   properties:
 *                     PersonType:
 *                       $ref: '#/components/schemas/PersonType'
 *                     PersonID:
 *                       type: integer
 *                     AttendanceDate:
 *                       type: string
 *                       format: date
 *                     AttendanceType:
 *                       $ref: '#/components/schemas/AttendanceType'
 *                     CheckIn:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                     CheckOut:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                     OvertimeHours:
 *                       type: number
 *                       nullable: true
 *                     LeaveType:
 *                       type: string
 *                       nullable: true
 *                     Remarks:
 *                       type: string
 *                       nullable: true
 *               CreatedBy:
 *                 type: integer
 *                 nullable: true
 *           example:
 *             CreatedBy: 1
 *             Records:
 *               - { PersonType: "Doctor", PersonID: 1, AttendanceDate: "2026-06-01", AttendanceType: "Present" }
 *               - { PersonType: "Doctor", PersonID: 2, AttendanceDate: "2026-06-01", AttendanceType: "Leave", LeaveType: "Casual" }
 *               - { PersonType: "Staff",  PersonID: 5, AttendanceDate: "2026-06-01", AttendanceType: "Present" }
 *     responses:
 *       200:
 *         description: Bulk insert result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 IsSuccess:
 *                   type: boolean
 *                 Message:
 *                   type: string
 *                 Inserted:
 *                   type: integer
 *                   description: Number of new records inserted
 *                 Skipped:
 *                   type: integer
 *                   description: Number of records skipped due to duplicates
 *       400:
 *         description: Validation error in one of the records
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/Attendance/BulkInsert', bulkRecordAttendance);

/**
 * @swagger
 * /api/Attendance/Update:
 *   post:
 *     summary: Update an existing attendance record
 *     description: Update any field of an attendance record by AttendanceID. Only provided fields are updated.
 *     tags: [Attendance]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [AttendanceID]
 *             properties:
 *               AttendanceID:
 *                 type: integer
 *                 example: 42
 *               AttendanceType:
 *                 $ref: '#/components/schemas/AttendanceType'
 *               CheckIn:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *               CheckOut:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *               OvertimeHours:
 *                 type: number
 *                 format: float
 *                 nullable: true
 *               LeaveType:
 *                 type: string
 *                 nullable: true
 *               Remarks:
 *                 type: string
 *                 nullable: true
 *               LastUpdatedBy:
 *                 type: integer
 *                 nullable: true
 *           example:
 *             AttendanceID: 42
 *             AttendanceType: "HalfDayFirst"
 *             Remarks: "Left early due to emergency"
 *             LastUpdatedBy: 1
 *     responses:
 *       200:
 *         description: Updated successfully or record not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/Attendance/Update', updateAttendance);

/**
 * @swagger
 * /api/Attendance/DeleteByID:
 *   post:
 *     summary: Delete an attendance record
 *     tags: [Attendance]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [AttendanceID]
 *             properties:
 *               AttendanceID:
 *                 type: integer
 *                 example: 42
 *     responses:
 *       200:
 *         description: Deleted or not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: AttendanceID missing
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/Attendance/DeleteByID', deleteAttendanceByID);

/**
 * @swagger
 * /api/Attendance/Search:
 *   post:
 *     summary: Search and filter attendance records
 *     description: >
 *       Flexible search across attendance records. All filters are optional and combinable.
 *       Use `FromDate` + `ToDate` for a date range, or `Month` + `Year` for a full month.
 *     tags: [Attendance]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               PersonType:
 *                 $ref: '#/components/schemas/PersonType'
 *               PersonID:
 *                 type: integer
 *                 description: DoctorID or StaffID (use together with PersonType)
 *                 example: 3
 *               AttendanceDate:
 *                 type: string
 *                 format: date
 *                 description: Exact date filter
 *                 example: "2026-06-01"
 *               FromDate:
 *                 type: string
 *                 format: date
 *                 example: "2026-06-01"
 *               ToDate:
 *                 type: string
 *                 format: date
 *                 example: "2026-06-30"
 *               Month:
 *                 type: integer
 *                 example: 6
 *               Year:
 *                 type: integer
 *                 example: 2026
 *               AttendanceType:
 *                 $ref: '#/components/schemas/AttendanceType'
 *               DepartmentID:
 *                 type: integer
 *                 example: 2
 *           examples:
 *             allAbsentsThisMonth:
 *               summary: All absents in June 2026
 *               value: { "Month": 6, "Year": 2026, "AttendanceType": "Absent" }
 *             doctorHistory:
 *               summary: One doctor's attendance for June
 *               value: { "PersonType": "Doctor", "PersonID": 3, "Month": 6, "Year": 2026 }
 *             dateRange:
 *               summary: All staff in a date range
 *               value: { "PersonType": "Staff", "FromDate": "2026-06-01", "ToDate": "2026-06-15" }
 *     responses:
 *       200:
 *         description: Matching attendance records
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 Count:
 *                   type: integer
 *                 Data:
 *                   type: array
 *                   items:
 *                     allOf:
 *                       - $ref: '#/components/schemas/AttendanceRecord'
 *                       - type: object
 *                         properties:
 *                           PersonName:
 *                             type: string
 *                           Role:
 *                             type: string
 *                           DepartmentName:
 *                             type: string
 */
router.post('/Attendance/Search', searchAttendance);

/**
 * @swagger
 * /api/Attendance/GetByID/{attendanceID}:
 *   post:
 *     summary: Get a single attendance record by ID
 *     tags: [Attendance]
 *     parameters:
 *       - in: path
 *         name: attendanceID
 *         required: true
 *         schema:
 *           type: integer
 *         description: The AttendanceID to fetch
 *         example: 42
 *     responses:
 *       200:
 *         description: Attendance record or not-found message
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - allOf:
 *                     - $ref: '#/components/schemas/AttendanceRecord'
 *                     - type: object
 *                       properties:
 *                         PersonName:
 *                           type: string
 *                 - $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/Attendance/GetByID/:attendanceID', getAttendanceByID);

/**
 * @swagger
 * /api/Attendance/Summary:
 *   post:
 *     summary: Monthly attendance summary per person
 *     description: >
 *       Returns a per-person breakdown of attendance counts for a given month and year.
 *       Each row shows how many days each type was recorded, plus total overtime hours.
 *       Useful for payroll, HR reports, and monthly review dashboards.
 *     tags: [Attendance]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [Month, Year]
 *             properties:
 *               Month:
 *                 type: integer
 *                 example: 6
 *               Year:
 *                 type: integer
 *                 example: 2026
 *               PersonType:
 *                 $ref: '#/components/schemas/PersonType'
 *                 description: Filter to only Doctors or only Staff. Omit for both.
 *           examples:
 *             allPersons:
 *               summary: Summary for all in June 2026
 *               value: { "Month": 6, "Year": 2026 }
 *             staffOnly:
 *               summary: Staff only
 *               value: { "Month": 6, "Year": 2026, "PersonType": "Staff" }
 *     responses:
 *       200:
 *         description: Monthly summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 Count:
 *                   type: integer
 *                 Month:
 *                   type: integer
 *                 Year:
 *                   type: integer
 *                 Data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/SummaryRow'
 *       400:
 *         description: Month and Year are required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/Attendance/Summary', getAttendanceSummary);

export default router;
