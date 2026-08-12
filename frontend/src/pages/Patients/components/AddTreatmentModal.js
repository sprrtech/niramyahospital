import { Close as CloseIcon } from '@mui/icons-material';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, TextField, Typography } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { addPatientTreatment } from '../../../services/api/PatientApi';

const AddTreatmentModal = ({ patientObj, open, onClose, onSuccess, ipdRegistrationNumber }) => {
  const [treatmentDetail, setTreatmentDetail] = useState({
    PrescriptionDate: patientObj?.PrescriptionDate ?? new Date(),
    PrescriptionDetails: patientObj?.PrescriptionDetails ?? '',
    AdditionalComments: patientObj?.AdditionalComments
  });

  const handleFieldChange = (field, value) => {
    setTreatmentDetail((prev) => ({ ...prev, [field]: value }));
  };

  const handlePatientDischarge = async () => {
    try {
      const resp = await addPatientTreatment({
        ...treatmentDetail, IPDRegistrationNumber: ipdRegistrationNumber
      });
      if (resp) {
        toast.success('Patient discharge successful');
        onSuccess();
      }
    } catch (err) {
      console.log('Error', err);
    }
  };

  return (
    <Dialog
      sx={{
        '& .MuiDialog-paper': { width: '60%', maxHeight: 600, minHeight: 500 },
      }}
      maxWidth="md"
      fullWidth
      open={open}
      onClose={onClose}
    >
      <DialogTitle>
        <Box sx={{ justifyContent: 'space-between', display: 'flex' }}>
          <Typography color="textPrimary" variant="h6">
            Add Treatment - [{patientObj?.PatientName}]
          </Typography>
          <IconButton size="small" onClick={onClose}>
            <CloseIcon fontSize="medium" />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ overflowY: 'hidden' }}>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <DatePicker
              inputFormat="dd/MM/yyyy"
              label="Discharge Date"
              value={treatmentDetail.PrescriptionDate}
              renderInput={(params) => <TextField size="small" fullWidth {...params} />}
              name="PrescriptionDate"
              onChange={(date) => {
                const isDate = (date?.getTime() > 0);
                handleFieldChange('PrescriptionDate', isDate ? date?.toISOString() : '');
              }}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              multiline
              fullWidth
              minRows={3}
              size="small"
              label="Treatment/Prescription"
              placeholder="Treatment/Prescription"
              value={treatmentDetail.PrescriptionDetails}
              onChange={(evt) => handleFieldChange('PrescriptionDetails', evt.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              multiline
              fullWidth
              minRows={3}
              size="small"
              label="Additional Comments"
              placeholder="Additional Comments"
              value={treatmentDetail.AdditionalComments}
              onChange={(evt) => handleFieldChange('AdditionalComments', evt.target.value)}
            />
          </Grid>

        </Grid>
      </DialogContent>
      <DialogActions>
        <Box onClick={onClose} px={1} sx={{ textAlign: 'right' }}>
          <Button sx={{ mr: 1 }} variant="outlined" size="small">
            Close
          </Button>
          <Button
            onClick={handlePatientDischarge}
            variant="contained"
            size="small"
            disabled={patientObj?.DischargeDateTime}
          >
            Add
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default AddTreatmentModal;
