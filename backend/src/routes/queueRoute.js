import express from 'express';
import {
    getTodayQueue,
    updateQueueStatus,
    bulkUpdateQueueStatus,
    callNextInQueue,
    reorderQueue,
    getQueueStats,
} from '../controllers/queueController.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Queue
 *   description: Appointment queue management and display screen
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     QueueStatus:
 *       type: string
 *       enum: [Waiting, Called, InConsultation, Done, Skipped, Cancelled]
 *       description: |
 *         - `Waiting` – Patient registered, waiting to be called
 *         - `Called` – Token called, patient should proceed to room
 *         - `InConsultation` – Patient is currently with the doctor
 *         - `Done` – Consultation complete
 *         - `Skipped` – Patient did not respond when called (can be re-queued)
 *         - `Cancelled` – Appointment cancelled
 *
 *     QueueTransitions:
 *       description: |
 *         **Allowed status transitions:**
 *         | From           | Can move to                              |
 *         |----------------|------------------------------------------|
 *         | Waiting        | Called, Skipped, Cancelled               |
 *         | Called         | InConsultation, Waiting, Skipped, Cancelled |
 *         | InConsultation | Done, Cancelled                          |
 *         | Skipped        | Waiting, Cancelled                       |
 *         | Done           | *(terminal)*                             |
 *         | Cancelled      | *(terminal)*                             |
 *
 *     QueueEntry:
 *       type: object
 *       properties:
 *         AppointmentID:
 *           type: integer
 *           example: 101
 *         QueueNumber:
 *           type: integer
 *           example: 3
 *         QueueStatus:
 *           $ref: '#/components/schemas/QueueStatus'
 *         IsEmergency:
 *           type: boolean
 *           example: false
 *         AppointmentDate:
 *           type: string
 *           format: date-time
 *         PatientName:
 *           type: string
 *           example: "Ramesh Kumar"
 *         PatientCode:
 *           type: string
 *           example: "NRM-00123"
 *         Gender:
 *           type: string
 *           example: "Male"
 *         Age:
 *           type: integer
 *           example: 45
 *         Mobile:
 *           type: string
 *           example: "9876543210"
 *         ReasonForVisit:
 *           type: string
 *           nullable: true
 *         StatusAtDoctor:
 *           type: string
 *         StatusAtLab:
 *           type: string
 *         StatusAtChemist:
 *           type: string
 *           nullable: true
 *
 *     DoctorQueue:
 *       type: object
 *       properties:
 *         DoctorID:
 *           type: integer
 *         DoctorName:
 *           type: string
 *           example: "Dr. Anjali Mehta"
 *         RoomNo:
 *           type: string
 *           example: "OPD-2"
 *         DepartmentName:
 *           type: string
 *           example: "Cardiology"
 *         Queue:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/QueueEntry'
 *
 *     QueueStatsRow:
 *       type: object
 *       properties:
 *         DoctorID:
 *           type: integer
 *         DoctorName:
 *           type: string
 *         RoomNo:
 *           type: string
 *         DepartmentName:
 *           type: string
 *         Waiting:
 *           type: integer
 *         Called:
 *           type: integer
 *         InConsultation:
 *           type: integer
 *         Done:
 *           type: integer
 *         Skipped:
 *           type: integer
 *         Cancelled:
 *           type: integer
 *         Emergency:
 *           type: integer
 *         Total:
 *           type: integer
 */

/**
 * @swagger
 * /api/Queue/Today:
 *   post:
 *     summary: Get today's appointment queue (display screen)
 *     description: >
 *       Primary endpoint for the queue display screen. Returns all appointments for today
 *       grouped by doctor, ordered by QueueNumber (emergency patients always first).
 *       Poll this endpoint every few seconds to keep the display screen live.
 *     tags: [Queue]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               DoctorID:
 *                 type: integer
 *                 description: Filter to a specific doctor
 *                 example: 3
 *               DepartmentID:
 *                 type: integer
 *                 description: Filter to a specific department
 *                 example: 2
 *               QueueStatus:
 *                 $ref: '#/components/schemas/QueueStatus'
 *                 description: Filter by status (e.g. only show Waiting)
 *               Date:
 *                 type: string
 *                 format: date
 *                 description: Defaults to today if omitted
 *                 example: "2026-06-01"
 *           examples:
 *             todayAll:
 *               summary: Full queue for today
 *               value: {}
 *             byDoctor:
 *               summary: One doctor's queue
 *               value: { "DoctorID": 3 }
 *             waitingOnly:
 *               summary: Only waiting patients
 *               value: { "QueueStatus": "Waiting" }
 *     responses:
 *       200:
 *         description: Queue grouped by doctor
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 Date:
 *                   type: string
 *                   format: date
 *                 TotalAppointments:
 *                   type: integer
 *                 Doctors:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/DoctorQueue'
 */
router.post('/Queue/Today', getTodayQueue);

/**
 * @swagger
 * /api/Queue/UpdateStatus:
 *   post:
 *     summary: Update queue status for a single appointment
 *     description: >
 *       Moves an appointment to a new QueueStatus. Only valid transitions are allowed —
 *       see the QueueTransitions schema for the full state machine.
 *     tags: [Queue]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [AppointmentID, QueueStatus]
 *             properties:
 *               AppointmentID:
 *                 type: integer
 *                 example: 101
 *               QueueStatus:
 *                 $ref: '#/components/schemas/QueueStatus'
 *           examples:
 *             callPatient:
 *               summary: Call a waiting patient
 *               value: { "AppointmentID": 101, "QueueStatus": "Called" }
 *             startConsultation:
 *               summary: Patient entered the room
 *               value: { "AppointmentID": 101, "QueueStatus": "InConsultation" }
 *             markDone:
 *               summary: Consultation complete
 *               value: { "AppointmentID": 101, "QueueStatus": "Done" }
 *             skipPatient:
 *               summary: Patient did not respond
 *               value: { "AppointmentID": 101, "QueueStatus": "Skipped" }
 *     responses:
 *       200:
 *         description: Status updated or not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 IsSuccess:
 *                   type: boolean
 *                 Message:
 *                   type: string
 *                 AppointmentID:
 *                   type: integer
 *                 PreviousStatus:
 *                   $ref: '#/components/schemas/QueueStatus'
 *                 NewStatus:
 *                   $ref: '#/components/schemas/QueueStatus'
 *       400:
 *         description: Invalid transition or missing fields
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 IsSuccess:
 *                   type: boolean
 *                   example: false
 *                 Message:
 *                   type: string
 *                   example: "Cannot transition from 'Done' to 'Waiting'. Allowed: none (terminal state)"
 */
router.post('/Queue/UpdateStatus', updateQueueStatus);

/**
 * @swagger
 * /api/Queue/BulkUpdateStatus:
 *   post:
 *     summary: Update queue status for multiple appointments at once
 *     description: >
 *       Useful for end-of-day operations like cancelling all remaining Waiting appointments,
 *       or marking a batch as Done. Note: this bypasses transition validation for bulk efficiency.
 *     tags: [Queue]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [AppointmentIDs, QueueStatus]
 *             properties:
 *               AppointmentIDs:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 example: [101, 102, 103]
 *               QueueStatus:
 *                 $ref: '#/components/schemas/QueueStatus'
 *           example:
 *             AppointmentIDs: [101, 102, 103]
 *             QueueStatus: "Cancelled"
 *     responses:
 *       200:
 *         description: Bulk update result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 IsSuccess:
 *                   type: boolean
 *                 Message:
 *                   type: string
 *                 AffectedRows:
 *                   type: integer
 */
router.post('/Queue/BulkUpdateStatus', bulkUpdateQueueStatus);

/**
 * @swagger
 * /api/Queue/CallNext:
 *   post:
 *     summary: Call the next patient in queue for a doctor
 *     description: >
 *       Convenience endpoint for the doctor's room panel. Automatically:
 *       1. Marks the current `InConsultation` patient as `Done`
 *       2. Finds the next `Waiting` patient (emergency first, then by QueueNumber)
 *       3. Sets them to `Called` and returns their details
 *     tags: [Queue]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [DoctorID]
 *             properties:
 *               DoctorID:
 *                 type: integer
 *                 example: 3
 *               Date:
 *                 type: string
 *                 format: date
 *                 description: Defaults to today
 *                 example: "2026-06-01"
 *           example:
 *             DoctorID: 3
 *     responses:
 *       200:
 *         description: Next patient called, or no more patients waiting
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 IsSuccess:
 *                   type: boolean
 *                 Message:
 *                   type: string
 *                   example: "Token 4 called"
 *                 NextPatient:
 *                   nullable: true
 *                   type: object
 *                   properties:
 *                     AppointmentID:
 *                       type: integer
 *                     QueueNumber:
 *                       type: integer
 *                     QueueStatus:
 *                       type: string
 *                     IsEmergency:
 *                       type: boolean
 *                     PatientName:
 *                       type: string
 *                     PatientCode:
 *                       type: string
 *                     Age:
 *                       type: integer
 *                     Gender:
 *                       type: string
 *                     RoomNo:
 *                       type: string
 */
router.post('/Queue/CallNext', callNextInQueue);

/**
 * @swagger
 * /api/Queue/Reorder:
 *   post:
 *     summary: Manually reorder the queue
 *     description: >
 *       Reassigns QueueNumber 1..N based on the order of AppointmentIDs provided.
 *       Use this when a receptionist needs to manually adjust the queue order.
 *     tags: [Queue]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [AppointmentIDs]
 *             properties:
 *               AppointmentIDs:
 *                 type: array
 *                 description: Ordered list — first ID gets QueueNumber 1, second gets 2, etc.
 *                 items:
 *                   type: integer
 *                 example: [105, 101, 103, 102, 104]
 *     responses:
 *       200:
 *         description: Queue reordered
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 IsSuccess:
 *                   type: boolean
 *                 Message:
 *                   type: string
 */
router.post('/Queue/Reorder', reorderQueue);

/**
 * @swagger
 * /api/Queue/Stats:
 *   post:
 *     summary: Queue statistics per doctor
 *     description: >
 *       Returns a count of each QueueStatus per doctor for a given date.
 *       Ideal for the header/counter widget on the display screen or admin dashboard.
 *     tags: [Queue]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               DoctorID:
 *                 type: integer
 *                 description: Filter to a specific doctor
 *               DepartmentID:
 *                 type: integer
 *                 description: Filter to a specific department
 *               Date:
 *                 type: string
 *                 format: date
 *                 description: Defaults to today
 *                 example: "2026-06-01"
 *           examples:
 *             today:
 *               summary: Stats for all doctors today
 *               value: {}
 *             specificDoctor:
 *               summary: Stats for one doctor
 *               value: { "DoctorID": 3 }
 *     responses:
 *       200:
 *         description: Queue stats per doctor
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 Date:
 *                   type: string
 *                   format: date
 *                 Count:
 *                   type: integer
 *                 Data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/QueueStatsRow'
 */
router.post('/Queue/Stats', getQueueStats);

export default router;
