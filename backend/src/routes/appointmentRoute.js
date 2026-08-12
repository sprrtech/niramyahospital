// routes/userRoutes.js
import express from 'express';
import {
    bookOPDAppointment, getAppointmentForPatient, getAppointments, getAppointmentsByDoctorID,
    getAppointmentsForLab, getAppointmentSlip, updateAppointmentByAppointmentID, registerIPDPatient, GetIPDPatients,
    updateAppointmentGeneralInfoByID, GetIPDPatientTreatmentSummaryByPatientID, getIPDSlip,
    checkValidAppointment
} from '../controllers/appointmentController.js';

const router = express.Router();

router.post('/appointment/BookOPD', bookOPDAppointment);

router.post('/appointment/RegisterIPD', registerIPDPatient);

router.get('/appointment/GetIPDPatients', GetIPDPatients);

router.post('/appointment/CheckValidAppointment', checkValidAppointment);

router.get('/appointment/GetIPDPatientTreatmentSummary/:patientID', GetIPDPatientTreatmentSummaryByPatientID);

router.post('/appointments/All', getAppointments);

router.post('/Appointments/By/Doctor', getAppointmentsByDoctorID);

router.get('/Appointments/By/Patient', getAppointmentForPatient);

router.post('/Appointments/For/Lab', getAppointmentsForLab);

router.get('/appointments/slip', getAppointmentSlip)

router.get('/ipd/slip', getIPDSlip)

router.post('/Appointments/Update', updateAppointmentByAppointmentID)

router.post('/Appointments/Info/Update', updateAppointmentGeneralInfoByID)

export default router;
