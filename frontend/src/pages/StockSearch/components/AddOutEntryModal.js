import {
  Box, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, Grid, IconButton, TextField, Typography
} from '@mui/material';

import CloseIcon from '@mui/icons-material/Close';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { addOutEntryForMasterDataItem } from '../../../services/api/MasterDataApi';

const AddOutEntryModal = ({ open, onClose, stockItemInfo = null, onSuceess, recordID }) => {
  const [quantity, setQuantity] = useState(0);
  const [details, setDetails] = useState('');

  const handleSaveUpdate = async () => {
    const { RunningQuantity } = stockItemInfo;
    try {
      const updatePayload = {
        MDItemID: recordID,
        RunningQuantity: RunningQuantity + (+quantity),
        NewQuantity: quantity,
        ItemName: stockItemInfo?.MDItemName,
        Details: details
      };
      const resp = await addOutEntryForMasterDataItem(updatePayload);
      if (resp.IsSuccess) {
        toast.success('Item Updated Successfully');
        onSuceess();
        onClose();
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
            Out Entry For - {stockItemInfo?.MDItemName}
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
              disabled
              size="small"
              label="Item Name *"
              placeholder="Item Name"
              name="MDItemName"
              value={stockItemInfo?.MDItemName}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              disabled
              size="small"
              name="MDItemDescription"
              label="Description"
              placeholder="Description"
              value={stockItemInfo?.MDItemDescription}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              size="small"
              name="Quantity"
              label="Quantity"
              placeholder="Quantity"
              type="number"
              value={quantity}
              onChange={(evt) => setQuantity(evt.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              multiline
              minRows={3}
              size="small"
              name="Details"
              label="Details"
              placeholder="Details"
              value={details}
              onChange={(evt) => setDetails(evt.target.value)}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Box onClick={onClose} px={1} sx={{ textAlign: 'right' }}>
          <Button sx={{ mr: 1 }} variant="outlined" size="small">
            Close
          </Button>
          <Button disabled={!quantity} onClick={handleSaveUpdate} variant="contained" size="small">
            Allocate
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default AddOutEntryModal;
