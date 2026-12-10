import React, { useCallback, useEffect, useMemo, useState, } from 'react';
import { useTranslation } from 'react-i18next';
import DataGrid from '../../components/Table/HCDataGrid';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import { getPatientSearchIPD } from '../../services/api/PatientApi';
import { Box, IconButton, TablePagination, Tooltip, } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';

import { defaultPageOptions } from '../../utils/constants/DefaultSettings';
import WidgetCard from '../../components/Cards/WidgetCard/WidgetCard';
import { format, parseISO } from 'date-fns';
import PatientDischargeModal from './components/PatientDischargeModal';
import IF from '../../components/ui/IF';
import GridSearchSkeleton from '../../components/GridSearchSkeleton/GridSearchSkeleton';
import VaccinesIcon from '@mui/icons-material/Vaccines';
import { useNavigate } from 'react-router-dom';
import { Edit, Print } from '@mui/icons-material';
import { getIPDSlipByAppointmentID } from '../../services/api/AppointmentApi';
import html2pdf from 'html2pdf.js';
import PatientEditModal from './components/PatientEditModal';
import { isEmpty } from 'lodash';

const IPDPatients = () => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [patientList, setPatientList] = useState([]);
  const [totalRecordCount, setTotalRecordCount] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(0);

  const breadcrumbsLinks = useMemo(
    () => [
      { to: '/', text: t('Breadcrumb_Home') },
      { text: t('IPD Patients List') },
    ],
    [t]
  );

  const fetchPatientList = useCallback(async (abortController, filter) => {
    const searchPayload = {
      pageSize,
      currentPage: currentPage + 1
    };
    if (filter) {
      searchPayload.Mobile = filter.Mobile ? filter.Mobile : null;
      searchPayload.PatientID = filter.PatientID ? filter.PatientID : null;
      searchPayload.Name = filter.Name ? filter.Name : null;
    }

    try {
      setIsLoading(true);
      const resp = await getPatientSearchIPD(abortController);
      if (resp) {
        setPatientList(resp?.Data);
        setTotalRecordCount(resp?.Count ?? 0);
      }
      setIsLoading(false);
    } catch (err) {
      setIsLoading(false);
      console.log('Error', err);
    }
  }, [currentPage, pageSize]);

  useEffect(() => {
    const abortController = new AbortController();
    fetchPatientList(abortController);

    return () => {
      abortController.abort();
    };
  }, [fetchPatientList]);

  const handlePageNumChange = (evt, _pageNum) => {
    setCurrentPage(_pageNum);
  };

  const handlePazeSizeChange = (evt) => {
    setPageSize(evt.target.value);
  };

  const handleSearchPatient = (_filter) => {
    fetchPatientList(null, _filter);
  };

  return (
    <SearchPageLayout
      title="IPD Patient Profile"
      headerText="IPD Patient Profile"
      navLinks={breadcrumbsLinks}
      FilterComponent={
        <></>
}
      ResultComponent={
        <>
          <PatientTable
            onPageSizeChange={handlePazeSizeChange}
            onPageNumChange={handlePageNumChange}
            dataRows={patientList ?? []}
            dataCount={totalRecordCount}
            pageSize={pageSize}
            currentPage={currentPage}
            isLoading={isLoading}
            onRequestSearch={handleSearchPatient}
          />
        </>
}
    />
  );
};

const rowKeyGetter = (row) => row.IPDRegistrationNumber;

const PatientTable = ({ dataRows, dataCount, onPageNumChange, onPageSizeChange, currentPage, pageSize, onRequestSearch, isLoading }) => {
  const navigate = useNavigate();
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [selectedObj, setSelectedObj] = useState(false);
  const [selectedObjectForEdit, setSelectedObjectForEdit] = useState({});

  const handleSelection = (_row) => {
    setSelectedObj(_row);
    setShowDischargeModal(true);
  };

  const handleSelectionForEdit = (_row) => {
    setSelectedObjectForEdit(_row);
  };

  const handleEdit = (_row) => {
    navigate(`/ipd/${_row.PatientID}/edit`);
  };

  const onClickOPDSlipPrint = async (ipdRegistrationNumber) => {
    try {
      const appointmentInfo = await getIPDSlipByAppointmentID(ipdRegistrationNumber);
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
          .replace('{{patientID}}', appointmentInfo.IPDRegistrationNumber);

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
      navigate('/ipd');
    } catch (err) {
      console.log('Err', err);
    }
  };

  const columnConfig = [
    {
      key: '',
      name: 'Action',
      width: 120,
      renderCell: ({ row }) => (
        <Box sx={{ display: 'flex' }}>
          <IconButton onClick={() => handleSelectionForEdit(row)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton startIcon size="small" onClick={() => handleSelection(row)}>
            <VisibilityIcon fontSize="small" />
          </IconButton>
          <IconButton startIcon size="small" onClick={() => handleEdit(row)}>
            <VaccinesIcon fontSize="small" />
          </IconButton>
        </Box>
      )
    },
    {
      key: 'IPDSlip', // unique key for the column
      name: 'IPD Slip', // column header name
      sortable: true, // enable sorting
      resizable: true,
      width: '120px',
      renderCell: ({ row }) => (
        <Tooltip title="Print Slip">
          <IconButton onClick={() => onClickOPDSlipPrint(row.IPDRegistrationNumber)} variant="outlined" size="small">
            <Print fontSize="small" color="primary" />
          </IconButton>
        </Tooltip>
      )
    },
    {
      key: 'NHPatiendID', // unique key for the column
      name: 'PatientID', // column header name
      sortable: true, // enable sorting
      minWidth: 80,
    },
    {
      key: 'Name', // unique key for the column
      name: 'Patient', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
      minWidth: 120,
    },
    {
      key: 'AdmissionDate', // unique key for the column
      name: 'Admission Date', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
      renderCell: ({ row }) => format(new Date(row.AdmissionDate), 'dd-MM-yyyy HH:mm')
    },
    {
      key: 'DepartmentName', // unique key for the column
      name: 'Department', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
    },
    {
      key: 'DoctorName', // unique key for the column
      name: 'Doctor', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
    },
    {
      key: 'RoomNo', // unique key for the column
      name: 'Room/Ward', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
    },
    {
      key: '',
      name: 'Discharged',
      minWidth: 80,
      renderCell: ({ row }) => (row?.DischargeDateTime ? 'Y' : 'N'),
    },
    {
      key: 'DischargeDateTime', // unique key for the column
      name: 'Discharge Date', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
      renderCell: ({ row }) => (row.DischargeDateTime ? format(new Date(row.DischargeDateTime), 'dd-MM-yyyy HH:mm') : null)
    },
    {
      key: 'ReasonForAdmission', // unique key for the column
      name: 'Remarks', // column header name
      sortable: true, // enable sorting
    },
    {
      key: 'ReferredBy', // unique key for the column
      name: 'Referred By', // column header name
      sortable: true, // enable sorting
    },
  ];

  return (
    <Box>
      <Box sx={{ height: '20px' }} />
      <WidgetCard
        expandable
        body={
          <>
            <GridSearchSkeleton isLoading={isLoading}>
              <DataGrid
                className="rdg-light"
                columns={columnConfig}
                rows={dataRows ?? []}
                rowKeyGetter={rowKeyGetter}
              />
            </GridSearchSkeleton>
            <TablePagination
              component="div"
              count={dataCount}
              onPageChange={onPageNumChange}
              onRowsPerPageChange={onPageSizeChange}
              page={currentPage}
              rowsPerPage={pageSize}
              rowsPerPageOptions={defaultPageOptions}
            />
          </>
}
      />
      <IF condition={showDischargeModal}>
        <PatientDischargeModal
          open={showDischargeModal}
          onClose={() => setShowDischargeModal(false)}
          onSuccess={onRequestSearch}
          patientObj={selectedObj}
        />
      </IF>
      <IF condition={!!selectedObjectForEdit}>
        <PatientEditModal
          open={!isEmpty(selectedObjectForEdit)}
          onClose={() => setSelectedObjectForEdit(null)}
          onUpdateSuccess={onRequestSearch}
          patientInfo={selectedObjectForEdit}
        />
      </IF>
    </Box>
  );
};

export default IPDPatients;
