import { Close as CloseIcon } from '@mui/icons-material';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, TextField, Typography } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { dischargePatient } from '../../../services/api/PatientApi';

const PatientDischargeModal = ({ patientObj, open, onClose, onSuccess }) => {
  const [dischargeSummary, setDischargeSummary] = useState({
    dischargeDate: patientObj?.DischargeDateTime ?? new Date(),
    dischargeNote: patientObj?.DischargeSummary ?? '',
  });

  const handleFieldChange = (field, value) => {
    setDischargeSummary((prev) => ({ ...prev, [field]: value }));
  };

  const handlePatientDischarge = async () => {
    try {
      const resp = await dischargePatient({
        PatientID: patientObj?.IPDRegistrationNumber,
        DischargeSummary: dischargeSummary.dischargeNote,
        DischargeDateTime: dischargeSummary.dischargeDate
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
            Discharge Patient [{patientObj.PatientName}]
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
              value={dischargeSummary.dischargeDate}
              renderInput={(params) => <TextField size="small" fullWidth {...params} />}
              name="dischargeDate"
              onChange={(date) => {
                const isDate = (date?.getTime() > 0);
                handleFieldChange('dischargeDate', isDate ? date?.toISOString() : '');
              }}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              multiline
              fullWidth
              minRows={3}
              size="small"
              label="Discharge Summary"
              placeholder="Discharge Summary"
              value={dischargeSummary.dischargeNote}
              onChange={(evt) => handleFieldChange('dischargeNote', evt.target.value)}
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
            Discharge
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default PatientDischargeModal;
