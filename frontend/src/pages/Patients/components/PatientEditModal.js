import { Box, Button, Dialog, DialogContent, DialogTitle, Grid, IconButton, TextField, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import { BLOOD_GROUP_OPTIONS, GENDER_OPTIONS, MARITAL_STATUS_OPTIONS } from '../../../utils/constants/FormOptions.Constants';
import FixedOptionsAutoComplete from '../../../components/AutoComplete/CustomAutoComplete/FixedOptionsAutoComplete';
import { LoadingButton } from '@mui/lab';
import toast from 'react-hot-toast';
import { Save as SaveIcon } from '@mui/icons-material';
import { updatePatientInfo } from '../../../services/api/PatientApi';

const PatientEditModal = ({ open, onClose, patientInfo, onUpdateSuccess }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [patientInfoObj, setPatientInfoObj] = useState({
    ...patientInfo,
    MaritalStatus: patientInfo?.MaritalStatus ? { d: patientInfo?.MaritalStatus, text: patientInfo?.MaritalStatus } : null,
    Gender: patientInfo?.Gender ? { id: patientInfo?.Gender, text: patientInfo?.Gender } : null,
    BloodGroup: patientInfo?.BloodGroup ? { id: patientInfo?.BloodGroup, text: patientInfo?.BloodGroup } : null,
  });

  useEffect(() => {
    if (patientInfo) {
      setPatientInfoObj({
        ...patientInfo,
        MaritalStatus: patientInfo?.MaritalStatus ? { d: patientInfo?.MaritalStatus, text: patientInfo?.MaritalStatus } : null,
        Gender: patientInfo?.Gender ? { id: patientInfo?.Gender, text: patientInfo?.Gender } : null,
        BloodGroup: patientInfo?.BloodGroup ? { id: patientInfo?.BloodGroup, text: patientInfo?.BloodGroup } : null,
      });
    }
  }, [patientInfo]);

  const onFieldChange = (field, value) => {
    setPatientInfoObj((pre) => ({ ...pre, [field]: value }));
  };

  const handleUpdate = async () => {
    try {
      setIsProcessing(true);
      const payload = {
        ...patientInfoObj,
        MaritalStatus: patientInfoObj?.MaritalStatus ? patientInfoObj?.MaritalStatus?.text : null,
        Gender: patientInfoObj?.Gender ? patientInfoObj?.Gender?.text : null,
        BloodGroup: patientInfoObj?.BloodGroup ? patientInfoObj?.BloodGroup?.text : null,
        PatientID: patientInfoObj?.NHPatiendID ?? patientInfoObj?.PatientID
      };
      const response = await updatePatientInfo(payload);
      if (response.IsSuccess) {
        toast.success('Patient record updated successfully');
        onClose();
        onUpdateSuccess();
      }
      setIsProcessing(false);
    } catch (err) {
      console.log('Error', err);
      toast.error('Something went wrong');
      setIsProcessing(false);
    }
  };

  return (
    <Dialog
      sx={{
        '& .MuiDialog-paper': { width: '60%', maxHeight: 660, minHeight: 400 },
      }}
      maxWidth="md"
      fullWidth
      open={open}
      onClose={onClose}
    >
      <DialogTitle>
        <Box sx={{ justifyContent: 'space-between', display: 'flex' }}>
          <Typography color="textPrimary" variant="h6">
            Edit Patient - {patientInfo?.Name}
          </Typography>
          <IconButton size="small" onClick={onClose}>
            <CloseIcon fontSize="medium" />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ overflowY: 'hidden' }}>
        <Grid container spacing={2}>
          <Grid item md={6} xl={6} lg={6}>
            <TextField
              fullWidth
              size="small"
              label="Patient Name"
              value={patientInfoObj?.Name}
              onChange={(evt) => onFieldChange('Name', evt.target.value)}
            />
          </Grid>
          <Grid item md={6} xl={6} lg={6}>
            <TextField
              fullWidth
              size="small"
              label="Mobile"
              value={patientInfoObj?.Mobile}
              onChange={(evt) => onFieldChange('Mobile', evt.target.value)}
            />
          </Grid>
          <Grid item md={6} xl={6} lg={6}>
            <TextField
              fullWidth
              size="small"
              label="Care Of"
              value={patientInfoObj?.CareOf}
              onChange={(evt) => onFieldChange('CareOf', evt.target.value)}
            />
          </Grid>
          <Grid item md={6} xl={6} lg={6}>
            <TextField
              fullWidth
              size="small"
              label="Age"
              value={patientInfoObj?.Age}
              onChange={(evt) => onFieldChange('Age', evt.target.value)}
            />
          </Grid>
          <Grid item md={6} xl={6} lg={6}>
            <TextField
              fullWidth
              size="small"
              label="Email"
              value={patientInfoObj?.Email}
              onChange={(evt) => onFieldChange('Email', evt.target.value)}
            />
          </Grid>
          <Grid item md={6} xl={6} lg={6}>
            <TextField
              fullWidth
              size="small"
              label="Occupation"
              value={patientInfoObj?.Occupation}
              onChange={(evt) => onFieldChange('Occupation', evt.target.value)}
            />
          </Grid>
          <Grid item md={6} xl={6} lg={6}>
            <TextField
              fullWidth
              size="small"
              label="Alt Contact"
              value={patientInfoObj?.AltContact}
              onChange={(evt) => onFieldChange('AltContact', evt.target.value)}
            />
          </Grid>
          <Grid item md={6} xl={6} lg={6}>
            <FixedOptionsAutoComplete
              required
              label="Gender"
              name="Gender"
              selectedItem={patientInfoObj.Gender}
              onSelectedItemChanged={(newVal) => onFieldChange('Gender', newVal)}
              options={GENDER_OPTIONS.map((data) => ({ text: data }))}
            />
          </Grid>
          <Grid item md={6} xl={6} lg={6}>
            <FixedOptionsAutoComplete
              label="Blood Group"
              options={BLOOD_GROUP_OPTIONS.map((data) => ({ id: data, text: data }))}
              selectedItem={patientInfoObj.BloodGroup}
              onSelectedItemChanged={(newVal) => onFieldChange('BloodGroup', newVal)}
            />
          </Grid>
          <Grid item md={6} xl={6} lg={6}>
            <FixedOptionsAutoComplete
              label="Marital Status"
              options={MARITAL_STATUS_OPTIONS.map((data) => ({ id: data, text: data }))}
              selectedItem={patientInfoObj.MaritalStatus}
              onSelectedItemChanged={(newVal) => onFieldChange('MaritalStatus', newVal)}
            />
          </Grid>
          <Grid item md={6} xl={6} lg={6}>
            <TextField
              fullWidth
              size="small"
              label="Known Allergies"
              value={patientInfoObj?.KnownAllergies}
              onChange={(evt) => onFieldChange('KnownAllergies', evt.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={6} xl={6} lg={6}>
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Current Address"
              value={patientInfoObj?.CurrentAddress}
              onChange={(evt) => onFieldChange('CurrentAddress', evt.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={6} xl={6} lg={6}>
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Permanent Address"
              value={patientInfoObj?.PermanentAddress}
              onChange={(evt) => onFieldChange('PermanentAddress', evt.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <Box p={1} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" color="error">* This will update patient master data</Typography>
              <Box>
                <Button variant="outlined" size="small" onClick={onClose}>
                  Cancel
                </Button>
                <LoadingButton
                  loading={isProcessing} loadingPosition="start" startIcon={<SaveIcon fontSize="small" />} variant="contained" size="small"
                  sx={{ ml: 1 }} onClick={handleUpdate}
                >
                  Update
                </LoadingButton>
              </Box>

            </Box>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  );
};

export default PatientEditModal;
