// routes/userRoutes.js
import express from 'express';
import {
    addNewStaff,
    deleteStaffByStaffID,
    getAllStaff,
    getStaffByStaffID,
    updateStaffByStaffID
} from '../controllers/staffController.js';

const router = express.Router();

router.post('/Staff/Insert', addNewStaff);

router.post('/Staff/DeleteByID', deleteStaffByStaffID);

router.post('/Staff/GetByID/:staffID', getStaffByStaffID);

router.post('/Staff/Update', updateStaffByStaffID);

router.post('/Staff/Search', getAllStaff);   

export default router;
