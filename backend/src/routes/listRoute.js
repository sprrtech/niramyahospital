// routes/userRoutes.js
import express from 'express';
import {
   insertListItem,
   insertListEntryItem,
   getAllList,
   getListEntryByListID
} from '../controllers/listController.js';

const router = express.Router();

router.get('/List/All/:testType', getAllList);

router.get('/ListEntry/By/ListID/:listID', getListEntryByListID);

router.post('/List/Insert', insertListItem);

router.post('/ListEntry/Insert', insertListEntryItem);


export default router;
