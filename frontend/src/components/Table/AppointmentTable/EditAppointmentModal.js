import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, TextField, Typography } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import React, { useState } from 'react';
import { Close as CloseIcon } from '@mui/icons-material';
import RemoteDataAutoComplete from '../../AutoComplete/CustomAutoComplete/RemoteDataAutoComplete';
import { autoCompleteDataFetcher, searchTypes } from '../../../services/GenericService/GenericService';
import { updateAppointmentGeneralInfoByAppointmentID } from '../../../services/api/AppointmentApi';
import toast from 'react-hot-toast';

const EditAppointmentModal = ({ open, onClose, appointmentInfo }) => {
  const [objectInfo, setObjectInfo] = useState({
    AppointmentDateTime: appointmentInfo.AppointmentDate ?? null,
    Doctor: appointmentInfo?.PrefferedDoctorID ? { id: appointmentInfo?.PrefferedDoctorID, text: appointmentInfo?.DoctorName } : null,
    Department: appointmentInfo?.DepartmentID ? { id: appointmentInfo.DepartmentID, text: appointmentInfo?.DepartmentName } : null
  });

  const handleFieldChange = (field, value) => {
    setObjectInfo((prev) => ({ ...prev, [field]: value }));
  };

  const handleUpdateAppointment = async () => {
    try {
      const response = await updateAppointmentGeneralInfoByAppointmentID({
        AppointmentID: appointmentInfo.AppointmentID,
        DoctorID: objectInfo?.Doctor?.id,
        DepartmentID: objectInfo?.Department?.id,
        AppointmentDateTime: objectInfo?.AppointmentDateTime
      });
      if (response.IsSuccess) {
        toast.success('Appointment updated successfully');
      }
    } catch (err) {
      console.log('Error', err);
    }
  };

  // return null;

  // eslint-disable-next-line no-unreachable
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
            Edit Appointment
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
              label="Appointment Date Time"
              value={objectInfo.AppointmentDateTime}
              renderInput={(params) => <TextField size="small" fullWidth {...params} />}
              name="AppointmentDate"
              onChange={(date) => {
                const isDate = (date?.getTime() > 0);
                handleFieldChange('AppointmentDate', isDate ? date?.toISOString() : '');
              }}
            />
          </Grid>
          <Grid item xs={6}>
            <RemoteDataAutoComplete
              label="Doctor"
              placeholder="Select an option"
              objectType={searchTypes.Doctors}
              serverFilter
              fetcher={autoCompleteDataFetcher}
              name="Doctors"
              selectedItem={objectInfo.Doctor}
              onSelectedItemChanged={(val) => handleFieldChange('Doctor', val)}
            />
          </Grid>
          <Grid item xs={6}>
            <RemoteDataAutoComplete
              label="Department"
              placeholder="Select an option"
              objectType={searchTypes.Departments}
              serverFilter
              fetcher={autoCompleteDataFetcher}
              name="Department"
              selectedItem={objectInfo.Department}
              onSelectedItemChanged={(val) => handleFieldChange('Department', val)}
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
            onClick={handleUpdateAppointment}
            variant="contained"
            size="small"
          >
            Update
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default EditAppointmentModal;
