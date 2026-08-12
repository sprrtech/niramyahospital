import { LoadingButton } from '@mui/lab';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Stack, TextField, Typography } from '@mui/material';
import React, { useState } from 'react';
import LibraryAddIcon from '@mui/icons-material/LibraryAdd';
import html2pdf from 'html2pdf.js';
import { getIPDSlipByAppointmentID, registerIPD } from '../../services/api/AppointmentApi';
// import jsPDF from 'jspdf';
// import { format, parseISO } from 'date-fns';
// import html2pdf from 'html2pdf.js';
// import { numberToWords } from '../../utils';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

const PaymentQRModalForIPD = ({ open, onClose, opdInfo }) => {
  const navigate = useNavigate();
  const [paymentRefNo, setPaymentRefNo] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState(500);

  const handleInputChange = (evt) => {
    setPaymentRefNo(evt.target.value);
  };

  const handleInputChangeForPaymentAmount = (evt) => {
    setPaymentAmount(evt.target.value);
  };

  const bookOpdAppointment = async () => {
    setIsProcessing(true);
    const {
      PatientID,
      DepartmentID,
      AdmittingDoctorID,
      AdmissionDateTime,
    } = opdInfo;

    try {
      const payload = {
        PatientID,
        DepartmentID: opdInfo?.Department?.id ?? DepartmentID,
        AdmittingDoctorID: opdInfo?.AdmittingDoctor?.id ?? AdmittingDoctorID,
        AdmissionDateTime: AdmissionDateTime ? new Date(AdmissionDateTime).toISOString() : null,
        ReasonForAdmission: opdInfo?.ReasonForAdmission ?? '',
        ReferredBy: opdInfo?.ReferredBy ?? '',
        ModeOfAdmission: opdInfo?.ModeOfAdmission ?? '',
        TypeOfAdmission: opdInfo?.TypeOfAdmission ?? '',
        RoomNo: +opdInfo?.RoomNo,
        PaymentRef: paymentRefNo ?? '',
        PaymentAmount: paymentAmount
      };

      const resp = await registerIPD(payload);
      if (resp) {
        toast.success('IPD Registration successful');
        navigate('/ipd');
        try {
          const appointmentInfo = await getIPDSlipByAppointmentID(resp.IPDRegistrationNumber);
          if (appointmentInfo) {
            const response = await fetch('/templates/IPDSlip.html'); // Path to the external HTML file
            let text = await response.text();

            text = text
              .replace('{{todaysDate}}', format(parseISO(appointmentInfo.AdmissionDate), 'dd-MM-yyyy'))
              .replace('{{patientID}}', appointmentInfo.IPDRegistrationNumber)
              .replace('{{departmentName}}', appointmentInfo.DepartmentName ?? '')
              .replace('{{appointmentDate}}', format(parseISO(appointmentInfo.AdmissionDate), 'dd-MM-yyyy HH:mm:ss'))
              .replace('{{patientName}}', `${appointmentInfo.PatientName} C/O ${appointmentInfo.CareOf}` ?? '')
              .replace('{{patientAge}}', appointmentInfo.Age)
              .replace('{{patientSex}}', appointmentInfo.Gender)
              .replace('{{patientMobile}}', appointmentInfo.Mobile)
              .replace('{{patientAddress}}', appointmentInfo.PatientAddress ?? '')
              .replace('{{reasonForVisit}}', appointmentInfo.ReasonForAdmission ?? '')
              .replace('{{remarks}}', appointmentInfo.Remarks ?? 'NA')
              .replace('{{doctorName}}', appointmentInfo.DoctorName ?? '')
              .replace('{{roomNo}}', appointmentInfo.RoomNo ?? '')
              .replace('{{patientID}}', appointmentInfo.AppointmentID);

            const options = {
              margin: [0, 10, 10, 10], // [top, left, bottom, right]
              filename: 'appointment-info.pdf',
              html2canvas: {
                scale: 2,
              },
              jsPDF: {
                unit: 'mm',
                format: 'a4',
                orientation: 'portrait',
              }
            };

            // Generate PDF using html2pdf.js
            html2pdf()
              .set(options)
              .from(text)
              .output('blob') // Output as a Blob
              .then((pdfBlob) => {
                // Create a URL for the Blob object
                const pdfUrl = URL.createObjectURL(pdfBlob);

                // Open the PDF in a new window
                const printWindow = window.open(pdfUrl, '_blank');

                // Wait for the PDF to be fully loaded and then trigger the print dialog
                // eslint-disable-next-line func-names
                printWindow.onload = function () {
                  printWindow.print(); // Trigger the print dialog
                };
              })
              .catch((error) => {
                console.error('Error generating PDF:', error);
              });
          }
          onClose();
          navigate('/ipd');
        } catch (err) {
          console.log('Err', err);
        }
      }
    } catch (err) {
      console.log('Error', err);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      sx={{ '& .MuiDialog-paper': { minHeight: 550 } }}
    >
      <DialogTitle>
        <Typography variant="h6">Pay Advance - {opdInfo?.Name} [{opdInfo?.Mobile ?? ''}]</Typography>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Box p={1} sx={{ textAlign: 'center' }}>
          <Box sx={{ p: 0.5, height: '320px', width: '100%', textAlign: 'center' }}>
            <Box
              component="img"
              src="/static/images/QR_code.png"
              height="300px"
              width="300px"
              alt="payment-qr"
            />
          </Box>
          <Stack direction="row" spacing={2}>
            <TextField
              placeholder="Payment Amount"
              label="Payment Amount"
              onChange={handleInputChangeForPaymentAmount}
              value={paymentAmount}
              fullWidth
              size="small"
              type="number"
            />
            <TextField
              placeholder="Payment Reference Number"
              label="Payment Reference Number"
              onChange={handleInputChange}
              value={paymentRefNo}
              fullWidth
              size="small"
            />
          </Stack>
        </Box>
      </DialogContent>
      <Divider />
      <DialogActions>
        <Box p={1} sx={{ textAlign: 'right' }}>
          <Button
            size="small"
            variant="outlined"
            sx={{ mr: 1 }}
            onClick={onClose}
          >
            Cancel
          </Button>
          <LoadingButton
            size="small"
            variant="contained"
            loading={isProcessing}
            loadingPosition="start"
            startIcon={<LibraryAddIcon fontSize="small" />}
            onClick={bookOpdAppointment}
          >
            Confirm And Admit Patient
          </LoadingButton>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default PaymentQRModalForIPD;
