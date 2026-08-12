// routes/userRoutes.js
import express from 'express';
import {
    addNewPayment,
    addNewPaymentForTest,
    getAllPaymentSearch,
    searchPatientPaymentByPatientID,
    searchPatientPaymentByAppointmentID
} from '../controllers/paymentController.js';

const router = express.Router();

router.post('/payment/add', addNewPayment);

router.post('/payment/addForTest', addNewPaymentForTest);

router.post('/patients/search/by/PatientID', searchPatientPaymentByPatientID);

router.post('/Payment/search', getAllPaymentSearch);

router.post('/patients/search/by/AppointmentID', searchPatientPaymentByAppointmentID);

export default router;
