import express from 'express';
import {
    exportAppointments,
    exportPayments,
    exportPathologyAppointments,
    exportRadiologyAppointments,
} from '../controllers/exportController.js';

const router = express.Router();

// All appointments with date range + optional doctor/department filters
router.post('/export/appointments', exportAppointments);

// All payments with date range + optional paymentFor filter
router.post('/export/payments', exportPayments);

// Pathology appointments with date range
router.post('/export/pathology', exportPathologyAppointments);

// Radiology appointments with date range
router.post('/export/radiology', exportRadiologyAppointments);

export default router;
