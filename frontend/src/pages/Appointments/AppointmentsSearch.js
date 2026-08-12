import React, { useCallback, useEffect, useMemo, useState } from 'react';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import { useTranslation } from 'react-i18next';
import AppointmentTable from '../../components/Table/AppointmentTable/AppointmentTable';
import { getAppointmentsAll } from '../../services/api/AppointmentApi';
import { Box, Button, FormControlLabel, FormGroup, Grid, Switch, TextField } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import WidgetCard from '../../components/Cards/WidgetCard/WidgetCard';
import { DatePicker } from '@mui/x-date-pickers';
import { LoadingButton } from '@mui/lab';
import { getEndDateWithTime, getStartDateWithTime } from '../../utils/dateTime';

const PAZE_SIZE = 20;

const DoctorDashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [pageNum, setPageNum] = useState(0);
  const [currentPageSize, setCurrentPageSize] = useState(PAZE_SIZE);
  const [patientList, setPatientList] = useState([]);
  const [totalRecordCount, setTotalRecordCount] = useState(0);
  const [filterFields, setFilterFields] = useState({
    PatientID: '',
    Name: '',
    AppointmentDateFrom: null,
    AppointmentDateTo: new Date(),
    IsEmergency: false,
  });

  const breadcrumbsLinks = useMemo(
    () => [
      { to: '/', text: t('Breadcrumb_Home') },
      { text: t('Appointments') },
    ],
    [t]
  );

  const handlePageNumChange = (evt, _pageNum) => {
    setPageNum(_pageNum);
  };

  const handlePazeSizeChange = (evt) => {
    setCurrentPageSize(evt.target.value);
  };

  const fetchPatientListForDoctor = useCallback(async (_filter = null) => {
    const searchPayload = {
      pageSize: currentPageSize,
      currentPage: pageNum + 1,
    };

    if (_filter) {
      searchPayload.PatientID = _filter.PatientID ? _filter.PatientID : null;
      searchPayload.Name = _filter.Name ? _filter.Name : null;
      searchPayload.AppointmentDateFrom = _filter.AppointmentDateFrom ? getStartDateWithTime(_filter.AppointmentDateFrom).toISOString() : null;
      searchPayload.AppointmentDateTo = _filter.AppointmentDateTo ? getEndDateWithTime(_filter.AppointmentDateTo).toISOString() : null;
      searchPayload.IsEmergency = _filter.IsEmergency === false ? null : _filter.IsEmergency;
    }

    try {
      setIsLoading(true);
      const resp = await getAppointmentsAll(searchPayload);
      if (resp) {
        setPatientList(resp.Data);
        setTotalRecordCount(resp.Count);
      }
      setIsLoading(false);
    } catch (err) {
      setIsLoading(false);
      console.log('Error', err);
    }
  }, [currentPageSize, pageNum]);

  useEffect(() => {
    fetchPatientListForDoctor();
  }, [fetchPatientListForDoctor]);

  const handleRefresh = () => {
    fetchPatientListForDoctor();
  };

  const handleFilterChange = (field, value) => {
    setFilterFields((prev) => ({ ...prev, [field]: value }));
  };

  const handleSearchWithFilter = () => {
    fetchPatientListForDoctor(filterFields);
  };

  return (
    <SearchPageLayout
      title="Today's Appointments"
      headerText="Today's Appointments"
      navLinks={breadcrumbsLinks}
      FilterComponent={
        <>
          <WidgetCard
            bodyPadding={2}
            title={
              <Box p={1}>
                Filter
              </Box>
            }
            body={
              <Box p={1}>
                <Grid container spacing={2}>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <TextField
                      label="PatientID"
                      name="PatientID"
                      fullWidth
                      size="small"
                      placeholder="PatientID"
                      value={filterFields.PatientID}
                      onChange={(evt) => handleFilterChange('PatientID', evt.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <TextField
                      label="Name"
                      fullWidth
                      name="Name"
                      placeholder="Name"
                      size="small"
                      value={filterFields.Name}
                      onChange={(evt) => handleFilterChange('Name', evt.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <DatePicker
                      inputFormat="dd/MM/yyyy"
                      label="Appointment Date From"
                      value={filterFields.AppointmentDateFrom}
                      renderInput={(params) => <TextField size="small" fullWidth {...params} />}
                      name="AppointmentDateFrom"
                      onChange={(date) => {
                        const isDate = (date?.getTime() > 0);
                        handleFilterChange('AppointmentDateFrom', isDate ? date?.toISOString() : '');
                      }}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <DatePicker
                      inputFormat="dd/MM/yyyy"
                      label="Appointment Date To"
                      value={filterFields.AppointmentDateTo}
                      renderInput={(params) => <TextField size="small" fullWidth {...params} />}
                      name="AppointmentDateTo"
                      onChange={(date) => {
                        const isDate = (date?.getTime() > 0);
                        handleFilterChange('AppointmentDateTo', isDate ? date?.toISOString() : '');
                      }}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <FormGroup>
                      <FormControlLabel
                        control={<Switch size="small" />}
                        label={t('Is Emergency')}
                        name="IsEmergency"
                        checked={filterFields.IsEmergency ?? false}
                        onChange={(evt) => handleFilterChange('IsEmergency', evt.target.checked)}
                      />
                    </FormGroup>
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <LoadingButton
                      size="small"
                      variant="contained"
                      onClick={handleSearchWithFilter}
                    >
                      Search
                    </LoadingButton>
                  </Grid>
                </Grid>
              </Box>
            }
          />
        </>
      }
      ResultComponent={
        <>
          <Box sx={{ textAlign: 'right' }} p={1}>
            <Button
              size="small"
              onClick={() => navigate('/patients/OPDRegistration')}
            >
              Book Appointment
            </Button>
          </Box>
          <AppointmentTable
            showAll
            hideRefresh
            isLoading={isLoading}
            onPageSizeChange={handlePazeSizeChange}
            onPageNumChange={handlePageNumChange}
            dataRows={patientList ?? []}
            recordCount={totalRecordCount}
            pageSize={currentPageSize}
            currentPageNumber={pageNum}
            onRefresh={handleRefresh}
          />
        </>
      }
    />
  );
};

export default DoctorDashboard;
