import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, Grid, IconButton, InputLabel, MenuItem, Select, TextField, Typography } from '@mui/material';
import React, { useState } from 'react';
import { Add, Close as CloseIcon } from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers';
import { addNewPayment } from '../../../services/api/PaymentApi';
import toast from 'react-hot-toast';
import IF from '../../../components/ui/IF';
import { LoadingButton } from '@mui/lab';
// PatientiD, AppointmentID, PaymentAmount, PaymentDateFrom, PaymentDateTo, PaymentReference, PaymentFor,
const AddPaymentModal = ({ appointmentInfo, open, onClose, onSuccess }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentObject, setPaymentObject] = useState({
    PaymentAmount: 0,
    PaymentFor: '',
    PaymentReference: '',
    PaymentDate: new Date(),
    AppointmentID: '',
    PaymentForManual: '',
  });

  const makePaymentEntry = async () => {
    try {
      const { PaymentAmount, PaymentFor, PaymentReference, PaymentDate, PaymentForManual } = paymentObject;
      const paymentPayload = {
        PaymentAmount,
        PaymentFor: PaymentForManual ?? PaymentFor,
        PaymentReference,
        PaymentDate,
        AppointmentID: appointmentInfo.AppointmentID,
      };
      setIsProcessing(true);
      const response = await addNewPayment(paymentPayload);
      if (response) {
        toast.success('Payment added successfully');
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
    if (fieldName === 'PaymentFor') {
      setPaymentObject((prev) => ({ ...prev, [fieldName]: value, PaymentForManual: '' }));
    } else {
      setPaymentObject((prev) => ({ ...prev, [fieldName]: value }));
    }
  };

  return (
    <Dialog
      sx={{
        '& .MuiDialog-paper': { width: '40%', maxHeight: 600, minHeight: 500 },
      }}
      maxWidth="sm"
      fullWidth
      open={open}
      onClose={onClose}
    >
      <DialogTitle>
        <Box sx={{ justifyContent: 'space-between', display: 'flex' }}>
          <Typography color="textPrimary" variant="h6">
            Add Payment for : {appointmentInfo?.PatientName}
          </Typography>
          <IconButton size="small" onClick={onClose}>
            <CloseIcon fontSize="medium" />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ overflowY: 'hidden' }}>
        <Grid container padding={2} spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Amount"
              name="Amount"
              size="small"
              value={paymentObject.PaymentAmount}
              onChange={(evt) => handleFieldChange('PaymentAmount', evt.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <DatePicker
              label="Payment Date"
              name="PaymentDate"
              value={paymentObject.PaymentDate}
              inputFormat="dd/MM/yyyy"
              onChange={(val) => handleFieldChange('PaymentDate', val)}
              disableFuture
              renderInput={(params) => <TextField
                fullWidth
                {...params}
                size="small"
                name="PaymentDate"
              />}
              disableMaskedInput={false}
            />
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth size="small">
              <InputLabel>Payment For</InputLabel>
              <Select
                size="small"
                label="Payment For"
                value={paymentObject.PaymentFor}
                onChange={(evt) => handleFieldChange('PaymentFor', evt.target.value)}
              >
                <MenuItem value="OPD">OPD</MenuItem>
                <MenuItem value="IPD Advance">IPD Advance</MenuItem>
                <MenuItem value="Surgery">Surgery</MenuItem>
                <MenuItem value="Lab Test">Lab Test</MenuItem>
                <MenuItem value="Other">Other (Custom)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <IF condition={paymentObject.PaymentFor === 'Other'}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Payment For (Custom)"
                name="PaymentForManual"
                size="small"
                value={paymentObject.PaymentForManual}
                onChange={(evt) => handleFieldChange('PaymentForManual', evt.target.value)}
              />
            </Grid>
            <Typography sx={{ pl: 4 }} variant="caption">
              Payment For (Custom) is required
            </Typography>
          </IF>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="PaymentReference"
              name="PaymentReference"
              size="small"
              value={paymentObject.PaymentReference}
              onChange={(evt) => handleFieldChange('PaymentReference', evt.target.value)}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Box onClick={onClose} px={1} sx={{ textAlign: 'right' }}>
          <Button sx={{ mr: 1 }} variant="outlined" size="small">
            Close
          </Button>
          <LoadingButton
            size="small"
            variant="contained"
            onClick={makePaymentEntry}
            startIcon={<Add fontSize="small" />}
            loading={isProcessing}
            loadingPosition="start"
            disabled={!paymentObject.PaymentAmount || !paymentObject.PaymentFor || (paymentObject.PaymentFor === 'Other' && !paymentObject.PaymentForManual)}
          >
            Add Payment
          </LoadingButton>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default AddPaymentModal;
