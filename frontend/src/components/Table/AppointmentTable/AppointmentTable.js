import { Box, Button, IconButton, TablePagination, ToggleButton, ToggleButtonGroup, Tooltip } from '@mui/material';
import React, { useMemo, useState } from 'react';
import DataGrid from 'react-data-grid';
import DoctorActionModal from './DoctorActionModal';
import LabActionModal from './LabActionModal';
import IF from '../../ui/IF';
import { isEmpty } from 'lodash';
import { getAppointmentSlipByAppointmentID } from '../../../services/api/AppointmentApi';
import html2pdf from 'html2pdf.js';
import { format, parseISO } from 'date-fns';
import { Edit, Print } from '@mui/icons-material';
import { defaultPageOptions } from '../../../utils/constants/DefaultSettings';
import { numberToWords } from '../../../utils';
import EditAppointmentModal from './EditAppointmentModal';
import GridSearchSkeleton from '../../GridSearchSkeleton/GridSearchSkeleton';

const STATUS_TYPES = {
  All: '',
  New: 'New',
  InProgress: 'InProgress',
  Done: 'Done',

};

function getDateAfterFiveDays(dateString) {
  const date = new Date(dateString);
  date.setDate(date.getDate() + 4);
  return date.toISOString().split('T')[0];
}

const rowKeyGetter = (row) => row.AppointmentID;

const AppointmentTable = ({
  showAll = true, dataRows = [], onRefresh, hideRefresh = false,
  isDoctor = false, isLab = false, isHistory = false, patientID, isLoading,
  recordCount, onPageSizeChange, onPageNumChange, currentPageNumber, pageSize
}) => {
  const [statusFilter, setStatusFilter] = useState((showAll || !isDoctor || !isLab) ? STATUS_TYPES.All : STATUS_TYPES.New);
  const [patientInfo, setPatientInfo] = useState({});
  const [appointmentInfoForEdit, setAppointmentInfoForEdit] = useState({});

  const handleFilterChange = (evt, newValue) => {
    setStatusFilter(newValue);
  };

  const onAttendClick = (_patientInfo) => {
    setPatientInfo(_patientInfo);
  };

  const onEditClick = (_appointmentInfo) => {
    setAppointmentInfoForEdit(_appointmentInfo);
  };

  const onPrintAppointmentClick = async (_patientInfo) => {
    const { AppointmentID } = _patientInfo;

    if (!AppointmentID) {
      return;
    }

    try {
      const appointmentInfo = await getAppointmentSlipByAppointmentID(AppointmentID);
      if (appointmentInfo) {
        const response = await fetch('/templates/appointmentInfo.html'); // Path to the external HTML file
        let htmlText = await response.text();

        htmlText = htmlText
          .replace('{{patientID}}', appointmentInfo.PatientID)
          .replace('{{appointmentDate}}', format(parseISO(appointmentInfo.AppointmentDate), 'dd-MM-yyyy HH:mm:ss'))
          .replace('{{patientName}}', `${appointmentInfo.PatientName} C/O ${appointmentInfo.CareOf}` ?? '')
          .replace('{{patientAge}}', appointmentInfo.Age)
          .replace('{{patientSex}}', appointmentInfo.Gender)
          .replaceAll('{{patientMobile}}', appointmentInfo.Mobile ?? '')
          .replace('{{patientAddress}}', appointmentInfo.PatientAddress ?? '')
          .replace('{{departmentName}}', appointmentInfo.DepartmentName ?? '')
          .replace('{{reasonForVisit}}', appointmentInfo.ReasonForVisit)
          .replace('{{remarks}}', appointmentInfo.Remarks ?? 'NA')
          .replace('{{roomNo}}', appointmentInfo.RoomNo ?? 'NA')
          .replace('{{doctorName}}', appointmentInfo.DoctorName ?? '')
          .replace('{{prescriptionForChemist}}', appointmentInfo.PrescriptionForChemist ?? 'NA')
          .replace('{{prescriptionForLab}}', appointmentInfo.PrescriptionForLab ?? 'NA');

        // const cssResponse = await fetch('/templates/style.css');
        // const cssText = await cssResponse.text();

        // const styleTag = `<style>${cssText}</style>`;
        // const fullHtmlContent = styleTag + htmlText;

        const options = {
          margin: [0, 10, 10, 10], // [top, left, bottom, right]
          filename: 'appointment-info.pdf',
          html2canvas: {
            scale: 2 // Optional: You can adjust the scale for better rendering quality
          },
          jsPDF: {
            unit: 'mm', // Units for the PDF (e.g., mm, cm, inches)
            format: 'a4', // Page format (A4, letter, etc.)
            orientation: 'portrait', // Page orientation (portrait or landscape)
          }
        };

        // Generate PDF using html2pdf.js
        html2pdf()
          .set(options)
          .from(htmlText)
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
    } catch (err) {
      console.log('Error', err);
    }
  };

  const onClickOPDSlipPrint = async (_appointmentID) => {
    try {
      const appointmentInfo = await getAppointmentSlipByAppointmentID(_appointmentID);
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
          .replace('{{patientMobile}}', appointmentInfo.Mobile ?? '')
          .replace('{{patientAddress}}', appointmentInfo.PatientAddress ?? '')
          .replace('{{reasonForVisit}}', appointmentInfo.ReasonForVisit ?? '')
          .replace('{{remarks}}', appointmentInfo.Remarks ?? 'NA')
          .replace('{{doctorName}}', appointmentInfo.DoctorName ?? '')
          .replace('{{roomNo}}', appointmentInfo.RoomNo ?? '')
          .replace('{{prescriptionForChemist}}', appointmentInfo.PrescriptionForChemist ?? 'NA')
          .replace('{{patientID}}', appointmentInfo.AppointmentID)
          .replace('{{paymentMode}}', appointmentInfo.PaymentMethod)
          .replaceAll('{{opdFee}}', appointmentInfo.PaymentAmount)
          .replace('{{opdFeeWords}}', numberToWords(appointmentInfo.PaymentAmount ?? 0))
          .replace('{{prescriptionForLab}}', appointmentInfo.PrescriptionForLab ?? 'NA')
          .replace('{{validTillDate}}', format(parseISO(getDateAfterFiveDays(appointmentInfo.AppointmentDate)), 'dd-MM-yyyy') ?? '');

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
    } catch (err) {
      console.log('Err', err);
    }
  };

  let columns = [
    {
      key: 'AppointmentID', // unique key for the column
      name: 'Apt ID', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
    },
    {
      key: 'PatientID', // unique key for the column
      name: 'PatientID', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
      renderCell: ({ row }) => patientID ?? row.PatientID ?? row?.PatientIDText
    },
    {
      key: 'AppointmentDate', // unique key for the column
      name: 'Date/Time', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
      renderCell: ({ row }) => (row?.AppointmentDate ? format(new Date(row.AppointmentDate), 'dd-MM-yyyy HH:mm:ss') : null)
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
      name: isLab ? 'Test' : 'Reason for Visit', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
      // renderCell: ({ row }) => (isLab ? row?.PrescriptionForLab : row?.ReasonForVisit)
      renderCell: ({ row }) => {
        if (isLab) {
          if (row?.TestDetails && row?.TestDetails?.length) {
            const parsed = JSON.parse(row?.TestDetails);
            return Array.isArray(parsed) ? parsed?.map((_test) => _test?.ListEntryName).join(', ') : row?.TestDetails;
          }
        } else {
          return row?.ReasonForVisit;
        }
        return null;
      }
    },
  ];

  if (isDoctor || isLab) {
    columns = [
      {
        key: 'StatusAtDoctor', // unique key for the column
        name: 'Status', // column header name
        // editable: true, // make the column editable
        sortable: true, // enable sorting
        resizable: true,
        width: '100px',
        renderCell: ({ row }) => {
          if (isDoctor) {
            return row.StatusAtDoctor ?? 'New';
          }
          if (isLab) {
            return row.StatusAtLab ?? 'New';
          }
          return null;
        }
      },
      {
        key: '', // unique key for the column
        name: 'Action', // column header name
        // editable: true, // make the column editable
        sortable: true, // enable sorting
        width: '120px',
        renderCell: ({ row }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyItems: 'center' }}>
            <Button onClick={() => onAttendClick(row)} variant="outlined" size="small">Attend</Button>
          </Box>
        )
      }, ...columns];
  }
  if (isHistory) {
    const st = [
      {
        key: 'StatusAtDoctor', // unique key for the column
        name: 'Doctor Status', // column header name
        // editable: true, // make the column editable
        sortable: true, // enable sorting
        resizable: true,
      },
      {
        key: 'StatusAtLab', // unique key for the column
        name: 'Lab Status', // column header name
        // editable: true, // make the column editable
        sortable: true, // enable sorting
        resizable: true,
      },
      ...columns, {
        key: 'PrescriptionForChemist', // unique key for the column
        name: 'Medicines', // column header name
        // editable: true, // make the column editable
        sortable: true, // enable sorting
      },
      {
        key: 'PrescriptionForLab', // unique key for the column
        name: 'Lab Tests', // column header name
        // editable: true, // make the column editable
        sortable: true, // enable sorting,
      }
    ];
    columns = st.filter((m) => m.key !== 'PatientID' || m.key !== 'PatientName');
  }

  if (!isDoctor) {
    columns = [
      {
        key: '_AptID', // unique key for the column
        name: 'Action', // column header name
        // editable: true, // make the column editable
        sortable: true, // enable sorting
        resizable: true,
        width: 60,
        renderCell: ({ row }) => (
          <IconButton onClick={() => onEditClick(row)}>
            <Edit fontSize="small" />
          </IconButton>
        )
      },
      {
        key: '', // unique key for the column
        name: 'Precsription', // column header name
        // editable: true, // make the column editable
        sortable: true, // enable sorting
        width: '100px',
        renderCell: ({ row }) => (
          <>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyItems: 'center' }}>
              <Tooltip title="Print Prescription Slip">
                <IconButton onClick={() => onPrintAppointmentClick(row)} variant="outlined" size="small">
                  <Print fontSize="small" color="primary" />
                </IconButton>
              </Tooltip>
            </Box>
          </>
        )
      },
      {
        key: 'OPDSlip', // unique key for the column
        name: 'OPD Slip', // column header name
        sortable: true, // enable sorting
        resizable: true,
        width: '120px',
        renderCell: ({ row }) => (
          <Tooltip title="Print OPD Slip">
            <IconButton onClick={() => onClickOPDSlipPrint(row.AppointmentID)} variant="outlined" size="small">
              <Print fontSize="small" color="primary" />
            </IconButton>
          </Tooltip>
        )
      },
      ...columns
    ];
  }

  const filteredList = useMemo(() => {
    if (statusFilter === STATUS_TYPES.All) {
      return dataRows;
    }
    return dataRows.filter((m) => m.StatusAtDoctor === statusFilter);
  }, [dataRows, statusFilter]);

  return (
    <>
      <Box p={1} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <ToggleButtonGroup
          color="primary"
          value={statusFilter}
          exclusive
          onChange={handleFilterChange}
          aria-label="Platform"
          size="small"
        >
          <ToggleButton value={STATUS_TYPES.New}>New</ToggleButton>
          <ToggleButton value={STATUS_TYPES.Done}>Done</ToggleButton>
          <ToggleButton value={STATUS_TYPES.All}>All</ToggleButton>
        </ToggleButtonGroup>
        <IF condition={!hideRefresh}>
          <Button size="small" onClick={onRefresh}>Refresh</Button>
        </IF>
      </Box>
      <GridSearchSkeleton isLoading={isLoading}>
        <DataGrid
          className="rdg-light"
          columns={columns}
          rows={filteredList}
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
      <IF condition={!isEmpty(patientInfo)}>
        {isDoctor
          ? (<DoctorActionModal
              open={!isEmpty(patientInfo)}
              onClose={() => setPatientInfo({})}
              patientInfo={patientInfo}
          />)
          : (<LabActionModal
              open={!isEmpty(patientInfo)}
              onClose={() => setPatientInfo({})}
              patientInfo={patientInfo}
          />)}
      </IF>
      <IF condition={!isEmpty(appointmentInfoForEdit)}>
        <EditAppointmentModal
          open={!isEmpty(appointmentInfoForEdit)}
          onClose={() => setAppointmentInfoForEdit({})}
          appointmentInfo={appointmentInfoForEdit}
        />
      </IF>
    </>
  );
};

export default AppointmentTable;
