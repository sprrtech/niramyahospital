// import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Typography } from '@mui/material';
// import React, { useCallback, useEffect } from 'react';
// import { useTranslation } from 'react-i18next';
// import CloseIcon from '@mui/icons-material/Close';
// import { getAppointmentSlipByAppointmentID } from '../../services/api/AppointmentApi';
// import jsPDF from 'jspdf';

// const AppointmentSlipModal = ({ open, onClose, appointmentID }) => {
//   const { t } = useTranslation();

//   const fetchAppointmentInfo = useCallback(async () => {
//     if (!appointmentID) {
//       return;
//     }
//     try {
//       const appointmentInfo = await getAppointmentSlipByAppointmentID(appointmentID);
//       if (appointmentInfo) {
//         const response = await fetch('/public/templates/appointmentSlip.html'); // Path to the external HTML file
//         let text = await response.text();

//         // eslint-disable-next-line new-cap
//         const doc = new jsPDF('p', 'mm', 'a4'); // Use mm for page size (A4)

//         doc.setFontSize(1); // Use size in points (standard for jsPDF)
//         doc.setFont('Helvetica', 'normal');
//         // Replace placeholders with dynamic data
//         text = text
//           .replace('{{patientID}}', appointmentInfo.PatientID)
//           .replace('{{appointmentDate}}', new Date(appointmentInfo.AppointmentDate).toLocaleDateString())
//           .replace('{{patientName}}', appointmentInfo.PatientName)
//           .replace('{{patientAge}}', appointmentInfo.Age)
//           .replace('{{patientSex}}', appointmentInfo.Gender)
//           .replace('{{patientMobile}}', appointmentInfo.Mobile)
//           .replace('{{patientAddress}}', appointmentInfo.PatientAddress)
//           .replace('{{reasonForVisit}}', appointmentInfo.ReasonForVisit)
//           .replace('{{remarks}}', appointmentInfo.Remarks ?? 'NA')
//           .replace('{{doctorName}}', appointmentInfo.DoctorName)
//           .replace('{{prescriptionForChemist}}', appointmentInfo.PrescriptionForChemist ?? 'NA')
//           .replace('{{prescriptionForLab}}', appointmentInfo.PrescriptionForLab ?? 'NA');

//         // eslint-disable-next-line new-cap
//         doc.html(text, {
//           callback(_doc) {
//             // Get the PDF output as a Blob
//             const pdfBlob = _doc.output('blob');

//             // Create a new URL for the Blob object
//             const pdfUrl = URL.createObjectURL(pdfBlob);

//             // Open the generated PDF in a new window (or tab)
//             const printWindow = window.open(pdfUrl, '_blank');

//             // Wait for the PDF to be loaded and then trigger the print dialog
//             // eslint-disable-next-line func-names
//             printWindow.onload = function () {
//               printWindow.print(); // Open the print dialog
//             };
//           },
//           margin: [30, 10, 10, 10], // Set margins to be smaller
//           x: 10,
//           y: 10, // Start rendering at the top of the page
//           scale: 0.7,
//         });
//       }
//     } catch (err) {
//       console.log('Err', err);
//     }
//   }, [appointmentID]);

//   useEffect(() => {
//     fetchAppointmentInfo();
//   }, [fetchAppointmentInfo]);

//   return null;
// };

// export default AppointmentSlipModal;
