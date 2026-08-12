import {
  Box, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, FormControlLabel, Grid, IconButton, Switch, TextField, Typography
} from '@mui/material';

import CloseIcon from '@mui/icons-material/Close';
import { useEffect, useState } from 'react';
// import { insertRole } from '../../services/api/RoleApi';
import toast from 'react-hot-toast';
import IF from '../../../components/ui/IF';

const insertRole = () => {

};

const initialState = {
  RoleName: '',
  Active: true,
  Description: '',
};

const RoleAddEditModal = ({ open, onClose, roleInfo = null, onSuccess }) => {
  const isEdit = roleInfo;

  const [objectInfo, setObjectInfo] = useState(initialState);

  useEffect(() => {
    if (roleInfo) {
      setObjectInfo(roleInfo);
    }
  }, [roleInfo]);

  const handleFieldChange = (field, value) => {
    setObjectInfo((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveUpdate = async () => {
    try {
      if (isEdit) {
        const { RoleID, RoleName, Active, Description } = objectInfo;
        const updatePayload = {
          RoleID, RoleName, Active, Description
        };
        const resp = await insertRole(updatePayload);
        if (resp.IsSuccess) {
          toast.success('Role Updated Successfully');
          onSuccess();
          onClose();
        }
      } else {
        const resp = await insertRole(objectInfo);
        if (resp.IsSuccess) {
          toast.success('Role Added Successfully');
          onSuccess();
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
            {isEdit ? `Edit Role - ${roleInfo.RoleName}` : 'Add Role'}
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
              label="Role Name *"
              placeholder="Role Name"
              name="RoleName"
              value={objectInfo.RoleName}
              onChange={(evt) => handleFieldChange('RoleName', evt.target.value)}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              name="Description"
              label="Description"
              placeholder="Description"
              value={objectInfo.Description}
              onChange={(evt) => handleFieldChange('Description', evt.target.value)}
            />
          </Grid>
          <IF condition={isEdit}>
            <Grid item xs={6}>
              <FormControlLabel
                control={<Switch size="small" />}
                label="Active"
                name="Active"
                checked={objectInfo.Active ?? false}
                onChange={(evt) => handleFieldChange('Active', evt.target.checked)}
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
          <Button onClick={handleSaveUpdate} variant="contained" size="small">
            {isEdit ? 'Update' : 'Save'}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default RoleAddEditModal;
