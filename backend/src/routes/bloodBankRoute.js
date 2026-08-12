import express from 'express';
import {
    getBloodAvailability,
    addBloodStock,
    updateBloodStock,
    deleteBloodStock,
    assignBloodToPatient,
    updateAssignment,
    deleteAssignment,
    searchBloodStock,
    searchAssignments,
    getStockSummary,
    getAssignmentSummary,
    getPatientBloodHistory,
} from '../controllers/bloodBankController.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Blood Bank
 *   description: Blood bank inventory, assignments, and reporting
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     BloodGroup:
 *       type: string
 *       enum: [A+, A-, B+, B-, AB+, AB-, O+, O-]
 *
 *     BloodAvailabilityRow:
 *       type: object
 *       properties:
 *         BloodGroup:
 *           $ref: '#/components/schemas/BloodGroup'
 *         TotalStocked:
 *           type: integer
 *           description: Total units ever added to the bank
 *           example: 40
 *         TotalAssigned:
 *           type: integer
 *           description: Total units assigned to patients
 *           example: 12
 *         Available:
 *           type: integer
 *           description: Units currently available (TotalStocked - TotalAssigned)
 *           example: 28
 *
 *     StockEntry:
 *       type: object
 *       properties:
 *         StockID:
 *           type: integer
 *         BloodGroup:
 *           $ref: '#/components/schemas/BloodGroup'
 *         Units:
 *           type: integer
 *         Source:
 *           type: string
 *           nullable: true
 *           example: "Donor"
 *         DonorName:
 *           type: string
 *           nullable: true
 *         DonorMobile:
 *           type: string
 *           nullable: true
 *         CollectedOn:
 *           type: string
 *           format: date
 *         ExpiryDate:
 *           type: string
 *           format: date
 *           nullable: true
 *         BagNo:
 *           type: string
 *           nullable: true
 *         Remarks:
 *           type: string
 *           nullable: true
 *         CreatedOn:
 *           type: string
 *           format: date-time
 *
 *     AssignmentEntry:
 *       type: object
 *       properties:
 *         AssignmentID:
 *           type: integer
 *         BloodGroup:
 *           $ref: '#/components/schemas/BloodGroup'
 *         Units:
 *           type: integer
 *         PatientID:
 *           type: integer
 *           nullable: true
 *         PatientName:
 *           type: string
 *           nullable: true
 *         PatientMobile:
 *           type: string
 *           nullable: true
 *         AppointmentID:
 *           type: integer
 *           nullable: true
 *         IPDRegNo:
 *           type: integer
 *           nullable: true
 *         AssignedOn:
 *           type: string
 *           format: date-time
 *         Purpose:
 *           type: string
 *           nullable: true
 *           example: "Surgery"
 *         Remarks:
 *           type: string
 *           nullable: true
 *         PatientCode:
 *           type: string
 *           nullable: true
 *           description: PatientID from patients table (e.g. NRM-00123)
 *         PatientBloodGroup:
 *           type: string
 *           nullable: true
 *           description: Blood group on the patient record
 */

/**
 * @swagger
 * /api/BloodBank/Availability:
 *   post:
 *     summary: Get available blood units per blood group
 *     description: >
 *       Returns available units for all 8 blood groups (or one specific group).
 *       Available = TotalStocked − TotalAssigned. Groups with no stock show 0.
 *     tags: [Blood Bank]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               BloodGroup:
 *                 $ref: '#/components/schemas/BloodGroup'
 *                 description: Omit to get all blood groups
 *           examples:
 *             allGroups:
 *               summary: All blood groups
 *               value: {}
 *             specificGroup:
 *               summary: One blood group
 *               value: { "BloodGroup": "O+" }
 *     responses:
 *       200:
 *         description: Availability per blood group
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
 *                     $ref: '#/components/schemas/BloodAvailabilityRow'
 *             example:
 *               Count: 8
 *               Data:
 *                 - { BloodGroup: "A+",  TotalStocked: 20, TotalAssigned: 5,  Available: 15 }
 *                 - { BloodGroup: "A-",  TotalStocked: 8,  TotalAssigned: 2,  Available: 6  }
 *                 - { BloodGroup: "B+",  TotalStocked: 30, TotalAssigned: 10, Available: 20 }
 *                 - { BloodGroup: "O+",  TotalStocked: 40, TotalAssigned: 12, Available: 28 }
 */
router.post('/BloodBank/Availability', getBloodAvailability);

/**
 * @swagger
 * /api/BloodBank/Stock/Add:
 *   post:
 *     summary: Add blood units to the bank
 *     description: Record a new stock entry — from a donor, purchased, or transferred.
 *     tags: [Blood Bank]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [BloodGroup, Units, CollectedOn]
 *             properties:
 *               BloodGroup:
 *                 $ref: '#/components/schemas/BloodGroup'
 *               Units:
 *                 type: integer
 *                 example: 5
 *               Source:
 *                 type: string
 *                 example: "Donor"
 *                 description: "Donor | Purchase | Transfer"
 *               DonorName:
 *                 type: string
 *                 nullable: true
 *                 example: "Ramesh Kumar"
 *               DonorMobile:
 *                 type: string
 *                 nullable: true
 *                 example: "9876543210"
 *               CollectedOn:
 *                 type: string
 *                 format: date
 *                 example: "2026-06-01"
 *               ExpiryDate:
 *                 type: string
 *                 format: date
 *                 nullable: true
 *                 example: "2026-09-01"
 *               BagNo:
 *                 type: string
 *                 nullable: true
 *                 example: "BAG-2026-001"
 *               Remarks:
 *                 type: string
 *                 nullable: true
 *               CreatedBy:
 *                 type: integer
 *                 nullable: true
 *           example:
 *             BloodGroup: "O+"
 *             Units: 5
 *             Source: "Donor"
 *             DonorName: "Ramesh Kumar"
 *             DonorMobile: "9876543210"
 *             CollectedOn: "2026-06-01"
 *             ExpiryDate: "2026-09-01"
 *             BagNo: "BAG-2026-001"
 *             CreatedBy: 1
 *     responses:
 *       200:
 *         description: Stock added
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 IsSuccess: { type: boolean }
 *                 Message:   { type: string }
 *                 StockID:   { type: integer }
 */
router.post('/BloodBank/Stock/Add', addBloodStock);

/**
 * @swagger
 * /api/BloodBank/Stock/Update:
 *   post:
 *     summary: Update a stock entry
 *     description: Correct data entry errors on an existing stock record.
 *     tags: [Blood Bank]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [StockID]
 *             properties:
 *               StockID:    { type: integer, example: 3 }
 *               BloodGroup: { $ref: '#/components/schemas/BloodGroup' }
 *               Units:      { type: integer, example: 6 }
 *               Source:     { type: string }
 *               DonorName:  { type: string, nullable: true }
 *               DonorMobile:
*                 type: string
*                 nullable: true
*               CollectedOn:
*                 type: string
*                 format: date
*                 example: "2026-06-01"
*               ExpiryDate:
*                 type: string
*                 format: date
*                 nullable: true
*                 example: "2026-09-01"
*               BagNo:
*                 type: string
*                 nullable: true
*                 example: "BAG-2026-001"
 *               Remarks:    { type: string, nullable: true }
 *               LastUpdatedBy: { type: integer, nullable: true }
 *     responses:
 *       200:
 *         description: Updated or not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 IsSuccess: { type: boolean }
 *                 Message:   { type: string }
 */
router.post('/BloodBank/Stock/Update', updateBloodStock);

/**
 * @swagger
 * /api/BloodBank/Stock/Delete:
 *   post:
 *     summary: Delete a stock entry
 *     tags: [Blood Bank]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [StockID]
 *             properties:
 *               StockID: { type: integer, example: 3 }
 *     responses:
 *       200:
 *         description: Deleted or not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 IsSuccess: { type: boolean }
 *                 Message:   { type: string }
 */
router.post('/BloodBank/Stock/Delete', deleteBloodStock);

/**
 * @swagger
 * /api/BloodBank/Stock/Search:
 *   post:
 *     summary: Search blood stock entries
 *     tags: [Blood Bank]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               BloodGroup:  { $ref: '#/components/schemas/BloodGroup' }
 *               Source:      { type: string, example: "Donor" }
 *               FromDate:    { type: string, format: date, example: "2026-06-01" }
 *               ToDate:      { type: string, format: date, example: "2026-06-30" }
 *               currentPage: { type: integer, default: 1 }
 *               pageSize:    { type: integer, default: 50 }
 *     responses:
 *       200:
 *         description: Paginated stock entries
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 Count: { type: integer }
 *                 Data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/StockEntry'
 */
router.post('/BloodBank/Stock/Search', searchBloodStock);

/**
 * @swagger
 * /api/BloodBank/Assign:
 *   post:
 *     summary: Assign blood units to a patient
 *     description: >
 *       Issues blood units to a patient. Validates that sufficient stock is available
 *       before creating the assignment. Returns 409 if stock is insufficient.
 *       Either `PatientID` (internal patient) or `PatientName` (walk-in) must be provided.
 *     tags: [Blood Bank]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [BloodGroup, Units]
 *             properties:
 *               BloodGroup:
 *                 $ref: '#/components/schemas/BloodGroup'
 *               Units:
 *                 type: integer
 *                 example: 2
 *               PatientID:
 *                 type: integer
 *                 nullable: true
 *                 description: Internal patient (patients.ID) — auto-fills name and mobile
 *                 example: 5
 *               PatientName:
 *                 type: string
 *                 nullable: true
 *                 description: Required if PatientID is not provided
 *               PatientMobile:
 *                 type: string
 *                 nullable: true
 *               AppointmentID:
 *                 type: integer
 *                 nullable: true
 *                 description: Link to OPD appointment
 *               IPDRegNo:
 *                 type: integer
 *                 nullable: true
 *                 description: Link to IPD admission
 *               AssignedOn:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *                 description: Defaults to now
 *               Purpose:
 *                 type: string
 *                 nullable: true
 *                 example: "Surgery"
 *               AssignedBy:
 *                 type: integer
 *                 nullable: true
 *               Remarks:
 *                 type: string
 *                 nullable: true
 *               CreatedBy:
 *                 type: integer
 *                 nullable: true
 *           examples:
 *             internalPatient:
 *               summary: Assign to registered patient
 *               value:
 *                 BloodGroup: "O+"
 *                 Units: 2
 *                 PatientID: 5
 *                 IPDRegNo: 12
 *                 Purpose: "Surgery"
 *                 CreatedBy: 1
 *             walkIn:
 *               summary: Assign to walk-in patient
 *               value:
 *                 BloodGroup: "B+"
 *                 Units: 1
 *                 PatientName: "Geeta Devi"
 *                 PatientMobile: "9876543210"
 *                 Purpose: "Emergency Transfusion"
 *     responses:
 *       200:
 *         description: Blood assigned successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 IsSuccess:           { type: boolean }
 *                 Message:             { type: string }
 *                 AssignmentID:        { type: integer }
 *                 RemainingAvailable:  { type: integer }
 *       409:
 *         description: Insufficient stock
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 IsSuccess:  { type: boolean, example: false }
 *                 Message:    { type: string, example: "Insufficient stock. Requested: 3, Available: 1" }
 *                 Available:  { type: integer }
 *                 Requested:  { type: integer }
 */
router.post('/BloodBank/Assign', assignBloodToPatient);

/**
 * @swagger
 * /api/BloodBank/Assignment/Update:
 *   post:
 *     summary: Update an assignment record
 *     tags: [Blood Bank]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [AssignmentID]
 *             properties:
 *               AssignmentID:  { type: integer, example: 7 }
 *               Units:         { type: integer, example: 3 }
 *               Purpose:       { type: string, nullable: true }
 *               AssignedOn:    { type: string, format: date-time, nullable: true }
 *               Remarks:       { type: string, nullable: true }
 *               LastUpdatedBy: { type: integer, nullable: true }
 *     responses:
 *       200:
 *         description: Updated or not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 IsSuccess: { type: boolean }
 *                 Message:   { type: string }
 */
router.post('/BloodBank/Assignment/Update', updateAssignment);

/**
 * @swagger
 * /api/BloodBank/Assignment/Delete:
 *   post:
 *     summary: Delete / reverse an assignment
 *     description: Removes the assignment record, effectively returning the units to available stock.
 *     tags: [Blood Bank]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [AssignmentID]
 *             properties:
 *               AssignmentID: { type: integer, example: 7 }
 *     responses:
 *       200:
 *         description: Deleted or not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 IsSuccess: { type: boolean }
 *                 Message:   { type: string }
 */
router.post('/BloodBank/Assignment/Delete', deleteAssignment);

/**
 * @swagger
 * /api/BloodBank/Assignment/Search:
 *   post:
 *     summary: Search assignment records
 *     tags: [Blood Bank]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               BloodGroup:    { $ref: '#/components/schemas/BloodGroup' }
 *               PatientID:     { type: integer, description: "patients.ID" }
 *               PatientName:   { type: string }
 *               AppointmentID: { type: integer }
 *               IPDRegNo:      { type: integer }
 *               FromDate:      { type: string, format: date, example: "2026-06-01" }
 *               ToDate:        { type: string, format: date, example: "2026-06-30" }
 *               currentPage:   { type: integer, default: 1 }
 *               pageSize:      { type: integer, default: 50 }
 *           examples:
 *             byPatient:
 *               summary: All assignments for a patient
 *               value: { "PatientID": 5 }
 *             byBloodGroup:
 *               summary: All O+ assignments this month
 *               value: { "BloodGroup": "O+", "FromDate": "2026-06-01", "ToDate": "2026-06-30" }
 *     responses:
 *       200:
 *         description: Paginated assignment records
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 Count: { type: integer }
 *                 Data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/AssignmentEntry'
 */
router.post('/BloodBank/Assignment/Search', searchAssignments);

/**
 * @swagger
 * /api/BloodBank/Summary/Stock:
 *   post:
 *     summary: Stock summary by blood group
 *     description: Total units added per blood group, with optional date filter.
 *     tags: [Blood Bank]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               FromDate: { type: string, format: date, example: "2026-06-01" }
 *               ToDate:   { type: string, format: date, example: "2026-06-30" }
 *     responses:
 *       200:
 *         description: Stock summary per blood group
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 Count: { type: integer }
 *                 Data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       BloodGroup:         { type: string }
 *                       TotalEntries:       { type: integer }
 *                       TotalUnits:         { type: integer }
 *                       EarliestCollection: { type: string, format: date, nullable: true }
 *                       LatestCollection:   { type: string, format: date, nullable: true }
 */
router.post('/BloodBank/Summary/Stock', getStockSummary);

/**
 * @swagger
 * /api/BloodBank/Summary/Assignments:
 *   post:
 *     summary: Assignment summary by blood group
 *     description: Total units assigned per blood group, with optional date filter.
 *     tags: [Blood Bank]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               FromDate: { type: string, format: date, example: "2026-06-01" }
 *               ToDate:   { type: string, format: date, example: "2026-06-30" }
 *     responses:
 *       200:
 *         description: Assignment summary per blood group
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 Count: { type: integer }
 *                 Data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       BloodGroup:          { type: string }
 *                       TotalAssignments:    { type: integer }
 *                       TotalUnitsAssigned:  { type: integer }
 *                       EarliestAssignment:  { type: string, format: date-time, nullable: true }
 *                       LatestAssignment:    { type: string, format: date-time, nullable: true }
 */
router.post('/BloodBank/Summary/Assignments', getAssignmentSummary);

/**
 * @swagger
 * /api/BloodBank/Summary/Patient:
 *   post:
 *     summary: Blood assignment history for a specific patient
 *     description: Returns all blood units ever assigned to a patient, with a total count.
 *     tags: [Blood Bank]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [PatientID]
 *             properties:
 *               PatientID:
 *                 type: integer
 *                 description: patients.ID (internal numeric ID)
 *                 example: 5
 *     responses:
 *       200:
 *         description: Patient blood history
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 Count:               { type: integer }
 *                 TotalUnitsAssigned:  { type: integer }
 *                 Data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/AssignmentEntry'
 */
router.post('/BloodBank/Summary/Patient', getPatientBloodHistory);

export default router;
