// routes/userRoutes.js
import express from 'express';
import {
    createExternalLabPatient,
    createInternalLabPatient,
    createNewLabPatient,
    getExternalLabPatient,
    getInternalLabPatient,
    getLabPatients,
    GetRadiologyPatients
} from '../controllers/labOnlyPatientController.js';

const router = express.Router();

router.post('/LabPatient/GetLabPatients', getLabPatients);

router.post('/LabPatient/GetRadiologyPatients', GetRadiologyPatients);

router.post('/LabPatient/Insert', createNewLabPatient);

router.post('/LabPatient/CreateInternal', createInternalLabPatient);

router.post('/LabPatient/GetInternalByPatientID', getInternalLabPatient);

router.post('/LabPatient/CreateInternal', createExternalLabPatient);

router.post('/LabPatient/GetInternalByPatientID', getExternalLabPatient);

export default router;
