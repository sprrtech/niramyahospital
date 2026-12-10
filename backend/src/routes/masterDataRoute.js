import express from 'express';
import { 
    getPaginatedMasterDataForDepartments,
     getPaginatedMasterDataForDoctors, 
     getDashboardData, 
     getLinkTableData,
     getAllMasterData,
     insertMasterData,
     insertMasterDataItem,
     updateMasterData,
     updateMasterDataItem,
     addMoreQuantityToMasterDataItem,
     addReturnEntryForMasterDataItem,
     addOutEntryForMasterDataItem,
     getMasterDataItemByMDID,
     getAuditRecordByRecordID,
     getAnyaliticalDataForIPD,
     getAnyaliticalDataForAppointments
    } from '../controllers/masterDataController.js';
import { getDashboardCharts } from '../controllers/dashboardChartsController.js';

const router = express.Router();

router.get('/masterdata/doctors/autocomplete', getPaginatedMasterDataForDoctors);

router.get('/masterdata/Departments/autocomplete', getPaginatedMasterDataForDepartments);

router.get('/masterdata/dashboard', getDashboardData);

// Read-only aggregates for the dashboard charts (?year=YYYY optional).
router.get('/masterdata/dashboard/charts', getDashboardCharts);

router.post('/masterdata/GetLinkTableData', getLinkTableData);

router.post('/masterdata/getAllMasterData', getAllMasterData);

router.post('/masterdata/InsertMasterData', insertMasterData);

router.post('/masterdata/InsertMasterDataItem', insertMasterDataItem);

router.post('/masterdata/AddReturnEntryForMasterDataItem', addReturnEntryForMasterDataItem);

router.post('/masterdata/AddOutEntryForMasterDataItem', addOutEntryForMasterDataItem);

router.post('/masterdata/AddMoreQuantityToMasterDataItem', addMoreQuantityToMasterDataItem);

router.post('/masterdata/GetMasterDataItemByMDID', getMasterDataItemByMDID);

router.post('/masterdata/UpdateMasterData', updateMasterData);

router.post('/masterdata/GetAuditRecordByRecordID', getAuditRecordByRecordID);

router.post('/masterdata/UpdateMasterDataItem', updateMasterDataItem);

router.get('/masterdata/getAnyaliticalDataForAppointments', getAnyaliticalDataForAppointments);

router.get('/masterdata/getAnyaliticalDataForIPD', getAnyaliticalDataForIPD);

export default router;
