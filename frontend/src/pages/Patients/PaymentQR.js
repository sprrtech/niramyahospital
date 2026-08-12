import { LoadingButton } from '@mui/lab';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Stack, TextField, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import LibraryAddIcon from '@mui/icons-material/LibraryAdd';
import { bookOPDAppointment, getAppointmentSlipByAppointmentID } from '../../services/api/AppointmentApi';
// import jsPDF from 'jspdf';
import { format, parseISO } from 'date-fns';
import html2pdf from 'html2pdf.js';
import { numberToWords } from '../../utils';
import { useNavigate } from 'react-router-dom';

function getDateAfterFiveDays(dateString) {
  const date = new Date(dateString); // e.g. "2025-05-12"
  date.setDate(date.getDate() + 4); // Add 4 days (including the given date as day 1)
  return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
}

const PaymentQRModal = ({ open, onClose, opdInfo, onSuccess, isEmergency }) => {
  const navigate = useNavigate();
  const [paymentRefNo, setPaymentRefNo] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState(isEmergency ? 500 : 100);

  const handleInputChange = (evt) => {
    setPaymentRefNo(evt.target.value);
  };

  const handleInputChangeForPaymentAmount = (evt) => {
    setPaymentAmount(evt.target.value);
  };

  useEffect(() => {
    if (opdInfo && opdInfo.IsValidAppointment) {
      setPaymentAmount(0);
      setPaymentRefNo('OPD Valid');
    }
  }, [opdInfo]);

  const bookOpdAppointment = async () => {
    setIsProcessing(true);
    const {
      PatientID,
      Department,
      PreferredDoctor,
      AppointmentDateTime,
      ReasonForVisit,
      Remarks,
    } = opdInfo;

    try {
      const resp = await bookOPDAppointment({
        PatientID,
        DepartmentID: typeof Department === 'number' ? Department : Department?.id,
        PreferredDoctorID: typeof PreferredDoctor === 'number' ? PreferredDoctor : PreferredDoctor?.id,
        AppointmentDateTime: AppointmentDateTime ? new Date(AppointmentDateTime).toISOString() : null,
        ReasonForVisit,
        Remarks,
        PaymentRef: paymentRefNo,
        Emergency: isEmergency,
        PaymentAmount: paymentAmount
      });
      if (resp) {
        try {
          const appointmentInfo = await getAppointmentSlipByAppointmentID(resp.AppointmentID);
          if (appointmentInfo) {
            const response = await fetch('/templates/appointmentSlip.html'); // Path to the external HTML file
            let text = await response.text();

            text = text
              .replace('{{todaysDate}}', format(parseISO(appointmentInfo.AppointmentDate), 'dd-MM-yyyy'))
              .replace('{{patientID}}', appointmentInfo.PatientID)
              .replace('{{departmentName}}', appointmentInfo.DepartmentName ?? '')
              .replace('{{appointmentDate}}', format(parseISO(appointmentInfo.AppointmentDate), 'dd-MM-yyyy HH:mm:ss'))
              .replace('{{patientName}}', `${appointmentInfo.PatientName} C/O ${appointmentInfo.CareOf}` ?? '')
              .replace('{{patientAge}}', appointmentInfo.Age)
              .replace('{{patientSex}}', appointmentInfo.Gender)
              .replace('{{patientMobile}}', appointmentInfo.Mobile)
              .replace('{{patientAddress}}', appointmentInfo.PatientAddress ?? '')
              .replace('{{reasonForVisit}}', appointmentInfo.ReasonForVisit ?? '')
              .replace('{{remarks}}', appointmentInfo.Remarks ?? 'NA')
              .replace('{{doctorName}}', appointmentInfo.DoctorName ?? '')
              .replace('{{roomNo}}', appointmentInfo.RoomNo ?? '')
              .replace('{{prescriptionForChemist}}', appointmentInfo.PrescriptionForChemist ?? 'NA')
              .replace('{{patientID}}', appointmentInfo.AppointmentID)
              .replace('{{paymentMode}}', opdInfo.IsValidAppointment ? 'NA' : appointmentInfo.PaymentMethod)
              .replaceAll('{{opdFee}}', opdInfo.IsValidAppointment ? 'NA (OPD Valid)' : appointmentInfo.PaymentAmount)
              .replace('{{opdFeeWords}}', numberToWords(appointmentInfo.PaymentAmount ?? 0))
              .replace('{{prescriptionForLab}}', appointmentInfo.PrescriptionForLab ?? 'NA')
              .replace('{{validTillDate}}', opdInfo.IsValidAppointment
                ? format(parseISO(appointmentInfo.AppointmentDate), 'dd-MM-yyyy')
                : format(parseISO(getDateAfterFiveDays(appointmentInfo.AppointmentDate)), 'dd-MM-yyyy') ?? '');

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
          navigate('/appointments');
        } catch (err) {
          console.log('Err', err);
        }
        if (onSuccess) {
          onSuccess();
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
        <Typography variant="h6">Book Appointment - {opdInfo?.Name} [{opdInfo?.Mobile ?? ''}]</Typography>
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
          {opdInfo.IsValidAppointment && <Typography>Previuos Appointment Date {format(parseISO(opdInfo.PreviousAppointmentDate), 'dd-MM-yyyy')}</Typography>}
          <Stack direction="row" spacing={2}>
            <TextField
              placeholder="Payment Amount"
              label="Payment Amount"
              onChange={handleInputChangeForPaymentAmount}
              value={paymentAmount}
              fullWidth
              size="small"
              type="number"
              disabled={opdInfo.IsValidAppointment}
            />
            <TextField
              placeholder="Payment Reference Number"
              label="Payment Reference Number"
              onChange={handleInputChange}
              value={paymentRefNo}
              fullWidth
              size="small"
              disabled={opdInfo.IsValidAppointment}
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
            Confirm And Book Appointment
          </LoadingButton>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default PaymentQRModal;
