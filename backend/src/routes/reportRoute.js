
import express from 'express';
import multer from 'multer';

import { getReportsByAppointmentID, getReportSearch, uploadDocument } from '../controllers/reportController.js';

const router = express.Router();

const upload = multer({ dest: "uploads/", }); // Temporarily store files locally

router.get('/Report/GetReports/:appointmentID', getReportsByAppointmentID);

router.post('/Report/Search/By', getReportSearch);

router.post("/Report/upload", upload.single("file"), uploadDocument);

export default router;
