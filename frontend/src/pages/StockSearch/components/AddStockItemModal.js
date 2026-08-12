import {
  Box, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, Grid, IconButton, TextField, Typography
} from '@mui/material';

import CloseIcon from '@mui/icons-material/Close';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { insertMasterDataItem } from '../../../services/api/MasterDataApi';
import { ADD_TYPE } from '../StockEditPage';
import IF from '../../../components/ui/IF';

const initialState = {
  ListEntryName: '',
  Active: true,
  ListEntryDescription: '',
  Cost: 0,
  MinValue: 5,
};

const AddStockItemModal = ({ open, onClose, stockItemInfo = null, onSuceess, listID, addType }) => {
  const isEdit = stockItemInfo;

  const [objectInfo, setObjectInfo] = useState(initialState);

  useEffect(() => {
    if (stockItemInfo && addType !== ADD_TYPE.NEW) {
      setObjectInfo(stockItemInfo);
    }
  }, [addType, stockItemInfo]);

  const handleFieldChange = (field, value) => {
    setObjectInfo((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveUpdate = async () => {
    const { MDItemName, MDItemDescription, StoreValue, MinValue } = objectInfo;
    try {
      if (addType === ADD_TYPE.BACK || addType === ADD_TYPE.ALLOCATE) {
        const updatePayload = {
          MDID: listID,
          MDItemName,
          MDItemDescription,
          StoreValue,
          RunningQuantity: 10,
          Type: addType,
        };
        const resp = await insertMasterDataItem(updatePayload);
        if (resp.IsSuccess) {
          toast.success('Item Updated Successfully');
          onSuceess();
          onClose();
        }
      } else {
        const updatePayload = {
          MDID: listID,
          MDItemName,
          MDItemDescription,
          StoreValue,
          Type: addType,
          MinValue
        };
        const resp = await insertMasterDataItem(updatePayload);
        if (resp.IsSuccess) {
          toast.success('Item Added Successfully');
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
            {addType === ADD_TYPE.NEW ? 'Add Stock Item' : `Edit Stock Item - ${stockItemInfo?.MDItemName}`}
          </Typography>
          <IconButton size="small" onClick={onClose}>
            <CloseIcon fontSize="medium" />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ overflowY: 'hidden' }}>
        <IF condition={addType === ADD_TYPE.NEW}>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                label="Item Name *"
                placeholder="Item Name"
                name="MDItemName"
                value={objectInfo.MDItemName}
                onChange={(evt) => handleFieldChange('MDItemName', evt.target.value)}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                name="MDItemDescription"
                label="Description"
                placeholder="Description"
                value={objectInfo.MDItemDescription}
                onChange={(evt) => handleFieldChange('MDItemDescription', evt.target.value)}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                name="Cost"
                label="Quantity"
                placeholder="Quantity"
                type="number"
                value={objectInfo.StoreValue}
                onChange={(evt) => handleFieldChange('StoreValue', evt.target.value)}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                name="MinValue"
                label="Min Quantity"
                placeholder="Min Quantity"
                type="number"
                value={objectInfo.MinValue}
                onChange={(evt) => handleFieldChange('MinValue', evt.target.value)}
              />
            </Grid>
          </Grid>
        </IF>
        <IF condition={addType !== ADD_TYPE.NEW}>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                label="Item Name *"
                placeholder="Item Name"
                name="MDItemName"
                disabled
                value={objectInfo.MDItemName}
                onChange={(evt) => handleFieldChange('MDItemName', evt.target.value)}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                size="small"
                name="Cost"
                label="Quantity"
                placeholder="Quantity"
                type="number"
                value={objectInfo.StoreValue}
                onChange={(evt) => handleFieldChange('StoreValue', evt.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                minRows={3}
                size="small"
                name="MDItemDescription"
                label="Description"
                placeholder="Description"
                value={objectInfo.MDItemDescription}
                onChange={(evt) => handleFieldChange('MDItemDescription', evt.target.value)}
              />
            </Grid>
          </Grid>
        </IF>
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

export default AddStockItemModal;
