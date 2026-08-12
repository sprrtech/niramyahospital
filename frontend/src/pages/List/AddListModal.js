import {
  Box, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, FormControlLabel, Grid, IconButton, Switch, TextField, Typography
} from '@mui/material';

import CloseIcon from '@mui/icons-material/Close';
import { useEffect, useState } from 'react';
import { insertList } from '../../services/api/ListApi';
import toast from 'react-hot-toast';
import IF from '../../components/ui/IF';

const initialState = {
  ListName: '',
  Active: true,
  ListDescription: '',
};

const AddTestPackageModal = ({ open, onClose, departmentInfo = null, onSuceess, listType }) => {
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
        const { ListID, ListName, Active, ListDescription } = objectInfo;
        const updatePayload = {
          ListID, ListName, Active, ListDescription
        };
        const resp = await insertList(updatePayload);
        if (resp.IsSuccess) {
          toast.success('List Updated Successfully');
          onSuceess();
          onClose();
        }
      } else {
        const resp = await insertList({ ...objectInfo, ListType: listType });
        if (resp.IsSuccess) {
          toast.success('List Added Successfully');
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
            {isEdit ? `Edit List - ${departmentInfo.Name}` : 'Add Test / Package'}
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
              label="List Name *"
              placeholder="List Name"
              name="ListName"
              value={objectInfo.DepartmentName}
              onChange={(evt) => handleFieldChange('ListName', evt.target.value)}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              name="ListDescription"
              label="Description"
              placeholder="Description"
              value={objectInfo.ShortName}
              onChange={(evt) => handleFieldChange('ListDescription', evt.target.value)}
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

export default AddTestPackageModal;
