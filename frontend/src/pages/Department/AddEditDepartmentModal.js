import {
  Box, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, FormControlLabel, Grid, IconButton, Switch, TextField, Typography
} from '@mui/material';

import CloseIcon from '@mui/icons-material/Close';
import { useEffect, useState } from 'react';
import { addNewDepartment, updateDepartment } from '../../services/api/DepartmentApi';
import toast from 'react-hot-toast';
import IF from '../../components/ui/IF';

const initialState = {
  DepartmentName: '',
  ShortName: '',
  Description: null,
};

const DepartmentAddEditModal = ({ open, onClose, departmentInfo = null, onSuceess }) => {
  const isEdit = departmentInfo;

  const [objectInfo, setObjectInfo] = useState(initialState);

  useEffect(() => {
    if (departmentInfo) {
      setObjectInfo(departmentInfo);
    }
  }, [departmentInfo]);

  const handleFieldChange = (field, value) => {
    setObjectInfo((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveUpdate = async () => {
    try {
      if (isEdit) {
        const { DepartmentID, DepartmentName, Active, Description, ShortName } = objectInfo;
        const updatePayload = {
          DepartmentID, DepartmentName, Active, Description, ShortName
        };
        const resp = await updateDepartment(updatePayload);
        if (resp.IsSuccess) {
          toast.success('Department Updated Successfully');
          onSuceess();
          onClose();
        }
      } else {
        const resp = await addNewDepartment(objectInfo);
        if (resp.IsSuccess) {
          toast.success('Department Added Successfully');
          onSuceess();
          onClose();
        }
      }
    } catch (err) {
      console.log('Error', err);
    }
  };

  return (
    <Dialog
      sx={{
        '& .MuiDialog-paper': { width: '60%', maxHeight: 600, minHeight: 400 },
      }}
      maxWidth="md"
      fullWidth
      open={open}
      onClose={onClose}
    >
      <DialogTitle>
        <Box sx={{ justifyContent: 'space-between', display: 'flex' }}>
          <Typography color="textPrimary" variant="h6">
            {isEdit ? `Edit Department - ${departmentInfo.Name}` : 'Add Department'}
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
              label="Department Name *"
              placeholder="Department Name"
              name="DepartmentName"
              value={objectInfo.DepartmentName}
              onChange={(evt) => handleFieldChange('DepartmentName', evt.target.value)}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              name="ShortName"
              label="Short Name"
              placeholder="Short Name"
              value={objectInfo.ShortName}
              onChange={(evt) => handleFieldChange('ShortName', evt.target.value)}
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
          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              minRows={3}
              size="small"
              name="Description"
              label="Description"
              placeholder="Description"
              value={objectInfo.Description}
              onChange={(evt) => handleFieldChange('Description', evt.target.value)}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Box onClick={onClose} px={1} sx={{ textAlign: 'right' }}>
          <Button sx={{ mr: 1 }} variant="outlined" size="small">
            Close
          </Button>
          <Button onClick={handleSaveUpdate} variant="contained" size="small">
            {isEdit ? 'Update' : 'Save'}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default DepartmentAddEditModal;
