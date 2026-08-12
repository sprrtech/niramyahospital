
import express from 'express';
import multer from 'multer';

import { downloadDocument, uploadPhoto } from '../controllers/fileController.js';

const router = express.Router();

const upload = multer({ dest: "uploads/", });


router.post("/File/upload", upload.single("file"), uploadPhoto);

router.get("/File/download/:filename", downloadDocument);

export default router;
