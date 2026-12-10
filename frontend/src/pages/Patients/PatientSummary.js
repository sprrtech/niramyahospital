import React, { useCallback, useEffect, useMemo, useState, } from 'react';
import { useTranslation } from 'react-i18next';
import DataGrid from '../../components/Table/HCDataGrid';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import { getPatientSearchAll } from '../../services/api/PatientApi';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, TablePagination, TextField, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import IF from '../../components/ui/IF';
import AppointmentTable from '../../components/Table/AppointmentTable/AppointmentTable';
import { getAppointmentsByPatientID } from '../../services/api/AppointmentApi';
import { defaultPageOptions } from '../../utils/constants/DefaultSettings';
import WidgetCard from '../../components/Cards/WidgetCard/WidgetCard';
import { Edit, Search } from '@mui/icons-material';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import { LoadingButton } from '@mui/lab';
import GridSearchSkeleton from '../../components/GridSearchSkeleton/GridSearchSkeleton';
import PatientEditModal from './components/PatientEditModal';

function calculateAge(dateOfBirth) {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDifference = today.getMonth() - birthDate.getMonth();

  // If the current date hasn't reached the birthday yet this year, subtract 1 from the age
  if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return age;
}

const rowKeyGetter = (row) => `${row.ID}-${row.PatientID}`;

const ContactsSearch = () => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [patientList, setPatientList] = useState([]);
  const [totalRecordCount, setTotalRecordCount] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(0);

  const breadcrumbsLinks = useMemo(
    () => [
      { to: '/', text: t('Breadcrumb_Home') },
      { text: t('Patients') },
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
      const resp = await getPatientSearchAll(searchPayload, abortController);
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

  const handleRefresh = () => {
    fetchPatientList();
  };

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
      title="Patient Profile"
      headerText="Patient Profile"
      navLinks={breadcrumbsLinks}
      FilterComponent={
        <></>
      }
      ResultComponent={
        <PatientTable
          onPageSizeChange={handlePazeSizeChange}
          onPageNumChange={handlePageNumChange}
          dataRows={patientList ?? []}
          dataCount={totalRecordCount}
          pageSize={pageSize}
          currentPage={currentPage}
          isLoading={isLoading}
          onRequestSearch={handleSearchPatient}
          onRefresh={handleRefresh}
        />
      }
    />
  );
};

const PatientTable = ({ isLoading, dataRows, dataCount, onPageNumChange, onPageSizeChange, currentPage, pageSize, onRequestSearch, onRefresh }) => {
  const [selectedPatientID, setSelectedPatientID] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [filterInfo, setFilterInfo] = useState({
    Name: '',
    PatientID: '',
    Mobile: ''
  });
  const [selectedRow, setSelectedRow] = useState(null);

  const handlePatientIDSelection = (_patientRow) => {
    setSelectedPatientID(_patientRow.ID);
    setSelectedPatient(_patientRow);
  };

  const handleFilterFieldChange = (evt) => {
    const { name, value } = evt.target;

    setFilterInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (evt) => {
    evt.preventDefault();
    onRequestSearch(filterInfo);
  };

  const handleEdit = (row) => {
    setSelectedRow(row);
  };

  const columnConfig = [
    {
      key: '', // unique key for the column
      name: 'Action', // column header name
      // sortable: true, // enable sorting
      width: 80,
      renderCell: ({ row }) => (
        <>
          <IconButton onClick={() => handleEdit(row)}>
            <Edit fontSize="small" />
          </IconButton>
        </>
      )
    },
    {
      key: 'PatientID', // unique key for the column
      name: 'PatientID', // column header name
      sortable: true, // enable sorting
      minWidth: 150,
    },
    {
      key: 'Name', // unique key for the column
      name: 'Patient', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      resizable: true,
      minWidth: 120
    },
    {
      key: 'Mobile', // unique key for the column
      name: 'Mobile', // column header name
      sortable: true, // enable sorting
      resizable: true,
      minWidth: 120
    },
    {
      key: 'Age', // unique key for the column
      name: 'Age', // column header name
      sortable: true, // enable sorting
      renderCell: ({ row }) => row?.Age ?? calculateAge(row.DateOfBirth),
      minWidth: 120
    },
    {
      key: 'Gender', // unique key for the column
      name: 'Gender', // column header name
      sortable: true, // enable sorting,
      minWidth: 120
    },
    {
      key: '', // unique key for the column
      name: 'History', // column header name
      // editable: true, // make the column editable
      sortable: true, // enable sorting
      renderCell: ({ row }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyItems: 'center' }}>
          {/* <Button variant="text" size="small">View Info</Button> */}
          <Button onClick={() => handlePatientIDSelection(row)} sx={{ ml: 1 }} variant="text" size="small">OPD History</Button>
        </Box>
      ),
      minWidth: 120
    },
  ];

  return (
    <Box>
      <WidgetCard
        expandable
        title="Search"
        icon={<FilterAltIcon color="action" fontSize="small" />}
        body={
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={6} md={3} lg={3} xl={3}>
                <TextField size="small" label="PatientID" name="PatientID" fullWidth onChange={handleFilterFieldChange} />
              </Grid>
              <Grid item xs={6} md={3} lg={3} xl={3}>
                <TextField size="small" label="Name" name="Name" fullWidth onChange={handleFilterFieldChange} />
              </Grid>
              <Grid item xs={6} md={3} lg={3} xl={3}>
                <TextField size="small" label="Mobile" name="Mobile" fullWidth onChange={handleFilterFieldChange} />
              </Grid>
              <Grid
                item xs={6} md={3} lg={3} xl={3}
                sx={{ display: 'flex' }}
              >
                <LoadingButton
                  loading={isLoading}
                  size="small"
                  type="submit"
                  loadingPosition="start"
                  variant="contained"
                  onClick={handleSubmit}
                  startIcon={<Search fontSize="small" />}
                >
                  Search
                </LoadingButton>
              </Grid>
            </Grid>
          </form>
        }
      />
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
      <IF condition={selectedPatientID}>
        <PatientHistoryModal
          open={!!selectedPatientID}
          onClose={() => setSelectedPatientID(null)}
          patientID={selectedPatientID}
          patientInfo={selectedPatient}
        />
      </IF>
      <IF condition={selectedRow}>
        <PatientEditModal
          onUpdateSuccess={onRefresh}
          open={!!selectedRow}
          onClose={() => setSelectedRow(null)}
          patientInfo={selectedRow}
        />
      </IF>
    </Box>
  );
};

const PatientHistoryModal = ({ open, onClose, patientID, patientInfo }) => {
  const [appointmentList, setAppointmentList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAppointmentByPatientID = useCallback(async () => {
    if (!patientID) {
      return;
    }
    try {
      setIsLoading(true);
      const resp = await getAppointmentsByPatientID(`?patientID=${patientID}`);
      if (resp) {
        setAppointmentList(resp.Data);
      }
      setIsLoading(false);
    } catch (err) {
      setIsLoading(false);
      console.log('Error', err);
    }
  }, [patientID]);

  useEffect(() => {
    fetchAppointmentByPatientID();
  }, [fetchAppointmentByPatientID]);

  return (
    <Dialog
      sx={{
        '& .MuiDialog-paper': { width: '80%', maxHeight: 600, minHeight: 500 },
      }}
      maxWidth="lg"
      fullWidth
      open={open}
      onClose={onClose}
    >
      <DialogTitle>
        <Box sx={{ justifyContent: 'space-between', display: 'flex' }}>
          <Typography color="textPrimary" variant="h6">
            Appointment History for : {patientInfo?.Name}
          </Typography>
          <IconButton size="small" onClick={onClose}>
            <CloseIcon fontSize="medium" />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ overflowY: 'hidden' }}>
        <AppointmentTable
          isHistory
          hideRefresh
          enablePrint
          isLoading={isLoading}
          patientID={patientInfo?.PatientID}
          dataRows={appointmentList}
        />
      </DialogContent>
      <DialogActions>
        <Box onClick={onClose} px={1} sx={{ textAlign: 'right' }}>
          <Button variant="outlined" size="small">
            Close
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default ContactsSearch;
