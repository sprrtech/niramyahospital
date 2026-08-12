import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Stack, TextField, Typography } from '@mui/material';
import React, { useCallback, useEffect, useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import { getListEntriesByListID, getListSearch } from '../../../services/api/ListApi';
import { createInternalLabPatient, getInternalLabPatientByPatientID } from '../../../services/api/LabPatientApi';
import toast from 'react-hot-toast';

const DoctorActionModal = ({ open, onClose, patientInfo }) => {
  const [medicines, setMedicines] = useState('');
  const [selectedTests, setSelectedTests] = useState([]);

  const updatePatientAction = async () => {
    const { PatientName, PatientID, AppointmentID, DepartmentID, PrefferedDoctorID } = patientInfo;
    const payload = {
      PatientIDText: PatientID,
      PatientName,
      AppointmentID,
      DepartmentID,
      DoctorID: PrefferedDoctorID,
      PatientType: 'Internal',
      TestDetails: JSON.stringify(selectedTests),
      PaymentAmount: selectedTests?.reduce((acc, curr) => acc + curr?.Cost, 0)
    };

    try {
      const response = await createInternalLabPatient(payload);
      if (response) {
        if (response.IsSuccess) {
          toast.success(`Lab test booked for Patient ${PatientName}`);
        }
        console.log('response', response);
      }
    } catch (err) {
      console.log('Error', err);
    }
  };

  const fetchInternalLabPatientByPatientID = useCallback(async () => {
    if (!patientInfo?.PatientID) {
      return;
    }

    try {
      const response = await getInternalLabPatientByPatientID({
        PatientIDText: patientInfo?.PatientID
      });

      if (response) {
        setSelectedTests(response?.TestDetails ? JSON.parse(response?.TestDetails) : []);
      }
    } catch (err) {
      console.log('Error', err);
    }
  }, [patientInfo?.PatientID]);

  useEffect(() => {
    fetchInternalLabPatientByPatientID();
  }, [fetchInternalLabPatientByPatientID]);

  useEffect(() => {
    if (patientInfo) {
      setMedicines(patientInfo?.PrescriptionForChemist ?? '');
      // setSelectedTests(patientInfo?.PrescriptionForLab ? JSON.parse(patientInfo?.PrescriptionForLab) : []);
    }
  }, [patientInfo]);

  return (
    <Dialog
      sx={{
        '& .MuiDialog-paper': { width: '80%', maxHeight: 600, minHeight: 500 },
      }}
      maxWidth="xl"
      fullWidth
      open={open}
      onClose={onClose}
    >
      <DialogTitle>
        <Box sx={{ justifyContent: 'space-between', display: 'flex' }}>
          <Typography color="textPrimary" variant="h6">
            Prescription for : {patientInfo.PatientName}
          </Typography>
          <IconButton size="small" onClick={onClose}>
            <CloseIcon fontSize="medium" />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ overflowY: 'hidden' }}>
        <Box
          sx={{
            justifyContent: 'space-between',
            display: 'flex',
            paddingBottom: '10px',
          }}
        >
          <Stack spacing={2} width="100%">
            <TextField
              multiline
              fullWidth
              minRows={3}
              label="Medicines"
              value={medicines}
              onChange={(evt) => setMedicines(evt.target.value)}
            />
            <Box>
              <LabCategory testType="Lab" selectedTests={selectedTests} setSelectedTests={setSelectedTests} />
              <TextField
                multiline
                fullWidth
                disabled
                minRows={3}
                label="Lab Tests"
                value={Array.isArray(selectedTests) ? selectedTests?.map((x) => x.ListEntryName).join(', ') : selectedTests}
              />
            </Box>
          </Stack>
        </Box>
      </DialogContent>
      <DialogActions>
        <Box onClick={onClose} px={1} sx={{ textAlign: 'right' }}>
          <Button sx={{ mr: 1 }} variant="outlined" size="small">
            Close
          </Button>
          <Button onClick={updatePatientAction} variant="contained" size="small">
            Mark as Done
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export const LabCategory = ({ selectedTests = [], setSelectedTests, testType = 'Lab' }) => {
  const [categoryList, setCategoryList] = useState([]);
  const [subCategoryList, setSubCategoryList] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const fetchAllList = useCallback(async () => {
    try {
      const response = await getListSearch(testType);
      setCategoryList(response.Data);
    } catch (err) {
      console.log('Error', err);
    }
  }, [testType]);

  const fetchSubList = useCallback(async () => {
    if (!selectedCategory) {
      return;
    }
    try {
      const response = await getListEntriesByListID(selectedCategory);
      setSubCategoryList(response.Data);
    } catch (err) {
      console.log('Error', err);
    }
  }, [selectedCategory]);

  useEffect(() => {
    fetchSubList();
  }, [fetchSubList, selectedCategory]);

  useEffect(() => {
    fetchAllList();
  }, [fetchAllList]);

  const handleCategoryClick = (_cat) => {
    setSelectedCategory(_cat.ListID);
  };

  const handleTestSelection = (_cat) => {
    const found = selectedTests.find((m) => m.ListEntryID === _cat.ListEntryID && m.ListEntryName === _cat.ListEntryName);
    if (found) {
      const newList = selectedTests.filter((m) => m.ListEntryID !== _cat.ListEntryID && m.ListEntryName !== _cat.ListEntryName);
      setSelectedTests(newList);
    } else {
      setSelectedTests((prev) => ([...prev, _cat]));
    }
  };

  return (
    <>
      <Box>
        <Stack
          spacing={1} direction="row"
          flexWrap="wrap"
          useFlexGap
          sx={{ p: 1 }}
        >
          {categoryList?.map((_cat) => (
            <Button
              sx={{ mr: 0.5 }}
              onClick={() => handleCategoryClick(_cat)}
              variant={selectedCategory === _cat.ListID ? 'contained' : 'outlined'}
              size="small"
            >
              {_cat.ListName}
            </Button>))}
        </Stack>
      </Box>
      <Box mt={1} mb={1}>
        <Typography>Related tests</Typography>
        <Stack
          spacing={1} direction="row" flexWrap="wrap"
          useFlexGap
          sx={{ p: 2 }}
        >
          {subCategoryList?.map((_cat) => (
            <Button
              sx={{ mr: 0.5 }}
              onClick={() => handleTestSelection(_cat)}
              variant={selectedTests?.find((m) => m.ListEntryID === _cat.ListEntryID) ? 'contained' : 'outlined'}
              size="small"
            >
              {_cat.ListEntryName}: ₹{_cat.Cost}
            </Button>

          ))}
        </Stack>
      </Box>
    </>
  );
};

export default DoctorActionModal;
