import {
  Box, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, FormControlLabel, Grid, IconButton, Switch, TextField, Typography
} from '@mui/material';

import CloseIcon from '@mui/icons-material/Close';
import { useEffect, useState } from 'react';
import { DatePicker } from '@mui/x-date-pickers';
import RemoteDataAutoComplete from '../../components/AutoComplete/CustomAutoComplete/RemoteDataAutoComplete';
import { autoCompleteDataFetcher, searchTypes } from '../../services/GenericService/GenericService';
import { addNewDoctor, updateDoctor } from '../../services/api/DoctorApi';
import toast from 'react-hot-toast';
import IF from '../../components/ui/IF';

const initialState = {
  FirstName: '',
  LastName: '',
  Mobile: '',
  Speciality: '',
  JoinedOn: null,
  TotalExpInYrs: '',
  RoomNo: '',
  Department: null,
  OPDFee: 100,
  Username: '',
  Password: '',
};

const DoctorAddEditModal = ({ open, onClose, doctorInfo = null, onSuccess }) => {
  const isEdit = doctorInfo;

  const [objectInfo, setObjectInfo] = useState(initialState);

  useEffect(() => {
    if (doctorInfo) {
      const _name = doctorInfo.Name ?? '';
      const _nameArr = _name.split(' ');
      setObjectInfo({ ...doctorInfo,
        FirstName: _nameArr[0],
        LastName: _nameArr[1],
        Department: doctorInfo?.Departments ? { id: doctorInfo?.Departments, text: doctorInfo?.DepartmentName } : null
      });
    }
  }, [doctorInfo]);

  const handleFieldChange = (field, value) => {
    setObjectInfo((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddUpdateDoctor = async () => {
    try {
      if (isEdit) {
        const { FirstName, LastName, Active, OPDFee, RoomNo, DoctorID } = objectInfo;
        const editPayload = {
          DoctorID,
          Name: `${FirstName} ${LastName}`,
          Active,
          OPDFee,
          RoomNo,
          Department: objectInfo?.Department?.id
        };

        const resp = await updateDoctor(editPayload);
        if (resp.IsSuccess) {
          toast.success('Record Updated Successfully');
          onSuccess();
        }
      } else {
        const resp = await addNewDoctor({
          ...objectInfo,
          Active: 1,
          Department: objectInfo?.Department?.id
        });
        if (resp.IsSuccess) {
          toast.success('Record Added Successfully');
          onSuccess();
        }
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
            {isEdit ? `Edit Doctor - ${doctorInfo.Name}` : 'Add Doctor'}
          </Typography>
          <IconButton size="small" onClick={onClose}>
            <CloseIcon fontSize="medium" />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ overflowY: 'hidden' }}>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="First Name *"
              placeholder="First Name"
              value={objectInfo.FirstName}
              onChange={(evt) => handleFieldChange('FirstName', evt.target.value)}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="Last Name"
              placeholder="Last Name"
              value={objectInfo.LastName}
              onChange={(evt) => handleFieldChange('LastName', evt.target.value)}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="Mobile *"
              placeholder="Mobile"
              value={objectInfo.Mobile}
              onChange={(evt) => handleFieldChange('Mobile', evt.target.value)}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="Speciality"
              placeholder="Speciality"
              value={objectInfo.Speciality}
              onChange={(evt) => handleFieldChange('Speciality', evt.target.value)}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="Room No"
              placeholder="Room No"
              value={objectInfo.RoomNo}
              onChange={(evt) => handleFieldChange('RoomNo', evt.target.value)}
            />
          </Grid>
          <IF condition={!isEdit}>
            <Grid item xs={6}>
              <DatePicker
                inputFormat="dd/MM/yyyy"
                label="Joined On"
                disabled={isEdit}
                value={objectInfo.JoinedOn}
                renderInput={(params) => <TextField size="small" fullWidth {...params} />}
                name="JoinedOn"
                onChange={(date) => {
                  const isDate = (date?.getTime() > 0);
                  handleFieldChange('JoinedOn', isDate ? date?.toISOString() : '');
                }}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                label="Total Exp"
                placeholder="Total Experience"
                type="number"
                value={objectInfo.TotalExpInYrs}
                onChange={(evt) => handleFieldChange('TotalExpInYrs', evt.target.value)}
              />
            </Grid>
          </IF>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              label="OPDFee"
              placeholder="OPD Fee"
              value={objectInfo.OPDFee}
              onChange={(evt) => handleFieldChange('OPDFee', evt.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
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
          <IF condition={isEdit}>
            <Grid item xs={6}>
              <FormControlLabel
                control={<Switch size="small" />}
                label="Active"
                name="active"
                checked={objectInfo.Active ?? false}
                onChange={(evt) => handleFieldChange('Active', evt.target.checked)}
              />
            </Grid>
          </IF>
          {/* <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              minRows={3}
              size="small"
              label="About"
              placeholder="About Doctor"
            />
          </Grid> */}
          <IF condition={!isEdit}>
            <Grid item xs={12}>
              <Typography variant="body2">Login Information</Typography>
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                label="Username"
                placeholder="Username"
                value={objectInfo.Username}
                onChange={(evt) => handleFieldChange('Username', evt.target.value)}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                label="Password"
                placeholder="Password"
                value={objectInfo.Password}
                onChange={(evt) => handleFieldChange('Password', evt.target.value)}
              />
            </Grid>
          </IF>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Box onClick={onClose} px={1} sx={{ textAlign: 'right' }}>
          <Button sx={{ mr: 1 }} variant="outlined" size="small">
            Close
          </Button>
          <Button
            onClick={handleAddUpdateDoctor}
            variant="contained"
            size="small"
          >
            {isEdit ? 'Update' : 'Save'}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default DoctorAddEditModal;
