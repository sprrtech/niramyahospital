// routes/userRoutes.js
import express from 'express';
import {
    dischargePatient,
    patientRegistration,
    searchPatientsByMobileNumberOrPatientID,
    searchPatientsSearchAll,
    updatePatientDetails,
    addTreatment
} from '../controllers/patientController.js';

const router = express.Router();

router.post('/patients/registration', patientRegistration);

router.post('/patients/update', updatePatientDetails);

router.get('/patients/search/:searchTerm', searchPatientsByMobileNumberOrPatientID);

router.post('/Patients/All', searchPatientsSearchAll);

router.post('/Patients/Discharge', dischargePatient);

router.post('/Patients/AddTreatment', addTreatment);

export default router;
