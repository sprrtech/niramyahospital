import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, Stack, TablePagination, TextField, Typography } from '@mui/material';
import React, { useState } from 'react';
import DataGrid from '../../../components/Table/HCDataGrid';
import { format } from 'date-fns';
import { defaultPageOptions } from '../../../utils/constants/DefaultSettings';
import GridSearchSkeleton from '../../../components/GridSearchSkeleton/GridSearchSkeleton';
import IF from '../../../components/ui/IF';
import DoneIcon from '@mui/icons-material/Done';
import CloseIcon from '@mui/icons-material/Close';
import PrintIcon from '@mui/icons-material/Print';
import { isEmpty } from 'lodash';
import LabActionModal from '../../../components/Table/AppointmentTable/LabActionModal';
import toast from 'react-hot-toast';
import { addNewPaymentForTest } from '../../../services/api/PaymentApi';
import { printBookingSlip } from '../../../utils/printSlip';

const rowKeyGetter = (row) => row?.AppointmentID ?? row?.TestPatientID ?? new Date().toString();

const BookedTestsTable = ({
  dataRows = [], onRefresh,
  isLab = false, isHistory = false, patientID, isLoading,
  recordCount, onPageSizeChange, onPageNumChange, currentPageNumber, pageSize
}) => {
  const [patientInfo, setPatientInfo] = useState({});
  const [patientInfoForPayment, setPatientInfoForPayment] = useState({});

  const onAttendClick = (_patientInfo) => {
    setPatientInfo(_patientInfo);
  };

  const onRequestPayment = (_patientInfo) => {
    setPatientInfoForPayment(_patientInfo);
  };

  const columns = [
    {
      key: 'AppointmentID', // unique key for the column
      name: 'Payment Status', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
      width: 120,
      renderCell: ({ row }) => {
        if (row?.PaymentStatus === 'Done') {
          return <DoneIcon fontSize="small" color="success" />;
        }
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CloseIcon fontSize="small" color="error" />
            <Button onClick={() => onRequestPayment(row)} variant="contained" size="small" sx={{ height: 22 }}>Pay</Button>
          </Box>
        );
      }
    },
    {
      key: 'PaymentAmount', // unique key for the column
      name: 'Payment Amount', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
    },
    {
      key: 'AppointmentID', // unique key for the column
      name: 'Apt ID', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
      renderCell: ({ row }) => row?.PatientID ?? 'NA'
    },
    {
      key: 'PatientID', // unique key for the column
      name: 'PatientID', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
      renderCell: ({ row }) => patientID ?? row.PatientID ?? row?.PatientIDText ?? 'Ext'
    },
    {
      key: 'AppointmentDate', // unique key for the column
      name: 'Sample Date/Time', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
      renderCell: ({ row }) => (row?.SampleCollectedOn ? format(new Date(row.SampleCollectedOn), 'dd-MM-yyyy HH:mm:ss') : null)
    },
    {
      key: 'PatientName', // unique key for the column
      name: 'Patient Name', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
    },
    {
      key: 'DoctorName', // unique key for the column
      name: 'Doctor Name', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
    },
    {
      key: 'DepartmentName', // unique key for the column
      name: 'Department', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
    },
    {
      key: 'ReasonForVisit', // unique key for the column
      name: 'Test',
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
      // renderCell: ({ row }) => (isLab ? row?.PrescriptionForLab : row?.ReasonForVisit)
      renderCell: ({ row }) => {
        if (row?.TestDetails && row?.TestDetails?.length) {
          const parsed = JSON.parse(row?.TestDetails);
          return Array.isArray(parsed) ? parsed?.map((_test) => _test?.ListEntryName).join(', ') : row?.TestDetails;
        }
        return null;
      }
    },
    {
      key: 'PrintSlip',
      name: 'Print Slip',
      sortable: false,
      resizable: true,
      width: 110,
      renderCell: ({ row }) => (
        <Button
          size="small"
          startIcon={<PrintIcon fontSize="small" />}
          onClick={() => printBookingSlip('/templates/pathologySlip.html', row, 'pathology-booking-slip.pdf')}
        >
          Print
        </Button>
      )
    },
  ];

  if (isLab) {
    columns.splice(1, 0, {
      key: 'Action',
      name: 'Action',
      sortable: true,
      resizable: true,
      renderCell: ({ row }) => (
        <Button onClick={() => onAttendClick(row)} size="small">
          Upload Report
        </Button>
      )
    });
  }

  columns.splice(isLab ? 2 : 1, 0, {
    key: 'PrintSlip',
    name: 'Print Slip',
    sortable: false,
    resizable: true,
    width: 110,
    renderCell: ({ row }) => (
      <Button
        size="small"
        startIcon={<PrintIcon fontSize="small" />}
        onClick={() => printBookingSlip('/templates/pathologySlip.html', row, 'pathology-booking-slip.pdf')}
      >
        Print
      </Button>
    )
  });

  return (
    <>
      <GridSearchSkeleton isLoading={isLoading} isDataGrid>
        <DataGrid
          className="rdg-light"
          columns={columns}
          rows={dataRows}
          rowKeyGetter={rowKeyGetter}
        />
      </GridSearchSkeleton>

      <IF condition={!isHistory}>
        <TablePagination
          component="div"
          count={recordCount ?? 0}
          onPageChange={onPageNumChange}
          onRowsPerPageChange={onPageSizeChange}
          page={currentPageNumber ?? 1}
          rowsPerPage={pageSize ?? 20}
          rowsPerPageOptions={defaultPageOptions}
        />
      </IF>
      <LabActionModal
        open={!isEmpty(patientInfo)}
        onClose={() => setPatientInfo({})}
        patientInfo={patientInfo}
      />
      <PaymentModalForTest
        open={!isEmpty(patientInfoForPayment)}
        onClose={() => setPatientInfoForPayment({})}
        patientInfo={patientInfoForPayment}
        onPaymentSuccess={onRefresh}
      />
    </>
  );
};

const PaymentModalForTest = ({ open, onClose, patientInfo, onPaymentSuccess }) => {
  const [paymentRef, setPaymentRef] = useState('');
  // const [processing, setIsProcessing] = useState(false);

  const handlePaymentConfirm = async () => {
    try {
      const paymentPayload = {
        PaymentAmount: patientInfo?.PaymentAmount,
        PaymentFor: 'Lab Test',
        PaymentReference: paymentRef,
        PaymentDate: new Date().toISOString(),
        PatientIdentifier: patientInfo?.PatientIdentifier,
      };
      const response = await addNewPaymentForTest(paymentPayload);
      if (response?.IsSuccess) {
        toast.success('Payment successful');
        onClose();
        onPaymentSuccess?.();
      }
    } catch (err) {
      toast.error('Something went wrong!');
      console.log('Error', err);
    }
  };

  return (
    <Dialog
      sx={{
        '& .MuiDialog-paper': { width: '80%', maxHeight: 600, minHeight: 500 },
      }}
      maxWidth="xl"
      fullWidth
      open={open}
      onClose={onClose}
    >
      <DialogTitle>
        <Box sx={{ justifyContent: 'space-between', display: 'flex' }}>
          <Typography color="textPrimary" variant="h6">
            Payment for : {patientInfo.PatientName}
          </Typography>
          <IconButton size="small" onClick={onClose}>
            <CloseIcon fontSize="medium" />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ overflowY: 'hidden' }}>
        <Stack spacing={2}>
          <Typography>Payment Amount: {patientInfo.PaymentAmount}</Typography>
          {/* <Typography sx={{ mb: 1 }} variant="body1">Test Requested: {isEmpty(patientInfo?.TestDetails) ? 'No lab test found' : patientInfo?.TestDetails?.map((m) => m.ListEntryName).join(', ')}</Typography> */}
          <TextField
            fullWidth
            label="Payment Ref"
            size="small"
            value={paymentRef}
            onChange={(evt) => setPaymentRef(evt.target.value)}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Box onClick={onClose} px={1} sx={{ textAlign: 'right' }}>
          <Button sx={{ mr: 1 }} variant="outlined" size="small">
            Close
          </Button>
          <Button onClick={handlePaymentConfirm} variant="contained" size="small">
            Confirm Payment
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default BookedTestsTable;
