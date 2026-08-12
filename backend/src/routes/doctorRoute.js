// routes/userRoutes.js
import express from 'express';
import {
    addNewDoctor,
    getDoctorsAll,
    deleteDoctorByDoctorID,
    updateDoctorByDoctorID
} from '../controllers/doctorController.js';

const router = express.Router();

router.post('/Doctors/Insert', addNewDoctor);

router.post('/Doctor/DeleteByID', deleteDoctorByDoctorID);

router.post('/Doctor/Update', updateDoctorByDoctorID);

router.get('/Doctors/Search/All', getDoctorsAll);

export default router;
