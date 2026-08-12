import {
  Box,
  Button,
  Grid,
  IconButton,
  Popover,
  TextField,
  Typography
} from '@mui/material';
import React, { useState } from 'react';
import { Add, Close as CloseIcon } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { LoadingButton } from '@mui/lab';
import { insertMasterData } from '../../../services/api/MasterDataApi';

const AddStockPopover = ({ stockInfo, anchorEl, open, onClose, onSuccess }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [stockObject, setStockObject] = useState({
    AreaName: '',
    Description: '',
    FloorNo: null,
  });

  const makeStockEntry = async () => {
    try {
      const { AreaName, Description, FloorNo } = stockObject;
      const stockPayload = {
        MDName: AreaName,
        MDDescription: Description,
        MDType: 'Stock',
        Floor: FloorNo
      };
      setIsProcessing(true);
      const response = await insertMasterData(stockPayload);
      if (response) {
        toast.success('Stock added successfully');
        setIsProcessing(false);
        onClose();
        onSuccess();
      }
    } catch (err) {
      setIsProcessing(false);
      console.log('Error', err);
    }
  };

  const handleFieldChange = (fieldName, value) => {
    setStockObject((prev) => ({ ...prev, [fieldName]: value }));
  };

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'left',
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'left',
      }}
      PaperProps={{
        sx: { width: 300, p: 2 },
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6">
          {stockInfo ? 'Edit Stock' : 'Add Section'}
        </Typography>
        <IconButton size="small" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Area"
            name="AreaName"
            size="small"
            value={stockObject.AreaName}
            onChange={(evt) => handleFieldChange('AreaName', evt.target.value)}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            multiline
            minRows={3}
            fullWidth
            label="Floor"
            name="Floor"
            size="small"
            value={stockObject.FloorNo}
            onChange={(evt) => handleFieldChange('Floor', evt.target.value)}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            multiline
            minRows={3}
            fullWidth
            label="Description"
            name="Description"
            size="small"
            value={stockObject.Description}
            onChange={(evt) => handleFieldChange('Description', evt.target.value)}
          />
        </Grid>
      </Grid>

      <Box display="flex" justifyContent="flex-end" mt={2}>
        <Button onClick={onClose} variant="outlined" size="small" sx={{ mr: 1 }}>
          Close
        </Button>
        <LoadingButton
          size="small"
          variant="contained"
          onClick={makeStockEntry}
          startIcon={<Add fontSize="small" />}
          loading={isProcessing}
          loadingPosition="start"
          disabled={!stockObject.AreaName}
        >
          {stockInfo ? 'Update Stock' : 'Add Stock'}
        </LoadingButton>
      </Box>
    </Popover>
  );
};

export default AddStockPopover;
