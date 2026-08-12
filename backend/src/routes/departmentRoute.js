// routes/userRoutes.js
import express from 'express';
import {
    getDepartmentAll,
    createNewDepartment,
    deleteDepartmentByDepartmentID,
    updateDepartmentByDepartmentID
} from '../controllers/departmentController.js';

const router = express.Router();

router.get('/Departments/search/all', getDepartmentAll);

router.post('/Departments/Insert', createNewDepartment);

router.post('/Department/DeleteByID', deleteDepartmentByDepartmentID);

router.post('/Department/Update', updateDepartmentByDepartmentID);

export default router;
