import React, { useCallback, useEffect, useMemo, useState } from 'react';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import { useTranslation } from 'react-i18next';
// import { getAppointmentForLab } from '../../services/api/AppointmentApi';
import useAuth from '../../hooks/useAuth';
import WidgetCard from '../../components/Cards/WidgetCard/WidgetCard';
import { Box, FormControl, Grid, InputLabel, MenuItem, Select, TextField } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import { LoadingButton } from '@mui/lab';
import { getLabPatientSearchAll } from '../../services/api/LabPatientApi';
import { PATIENT_TYPE } from '../ReportSearch/BookTest';
import BookedTestsTable from '../ReportSearch/components/BookedTestsTable';

const PAGE_SIZE = 20;

const LabDashboard = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [pageNum, setPageNum] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPageSize, setCurrentPageSize] = useState(PAGE_SIZE);
  const [patientList, setPatientList] = useState([]);
  const [recordCount, setRecordCount] = useState(0);
  const [filterFields, setFilterFields] = useState({
    PatientID: '',
    Name: '',
    Mobile: '',
    CreatedOnDateFrom: null,
    CreatedOnDateTo: new Date(),
    PatientType: PATIENT_TYPE.INTERNAL
  });

  const breadcrumbsLinks = useMemo(
    () => [
      { to: '/', text: t('Breadcrumb_Home') },
      { text: t('Booked Lab Tests') },
    ],
    [t]
  );

  const handlePageNumChange = (_pageNum) => {
    setPageNum(_pageNum);
  };

  const handlePazeSizeChange = (evt) => {
    setCurrentPageSize(evt.target.value);
  };

  const fetchPatientListForDoctor = useCallback(async (abortController, _filter) => {
    if (!user.userID) {
      return;
    }

    try {
      setIsLoading(true);
      const resp = await getLabPatientSearchAll({
        PatientID: _filter?.PatientID,
        Name: _filter?.Name,
        Mobile: _filter?.Mobile,
        PatientType: _filter?.PatientType,
        CreatedDateFrom: _filter?.CreatedDateFrom,
        CreatedDateTo: _filter?.CreatedDateTo,
        currentPage: pageNum + 1,
        pageSize: currentPageSize,
      }, abortController);
      if (resp) {
        setPatientList(resp.Data);
        setRecordCount(resp.Count);
      }
      setIsLoading(false);
    } catch (err) {
      setIsLoading(false);
      console.log('Error', err);
    }
  }, [currentPageSize, pageNum, user.userID]);

  useEffect(() => {
    const abortController = new AbortController();
    fetchPatientListForDoctor(abortController);

    return () => abortController.abort();
  }, [fetchPatientListForDoctor]);

  const handleFilterChange = (field, value) => {
    setFilterFields((prev) => ({ ...prev, [field]: value }));
  };

  const handleRefresh = () => {
    fetchPatientListForDoctor(null, filterFields);
  };

  return (
    <SearchPageLayout
      title="Booked Lab Tests"
      headerText="Booked Lab Tests"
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
                    <TextField
                      label="Mobile"
                      fullWidth
                      name="Mobile"
                      placeholder="Mobile"
                      size="small"
                      value={filterFields.Mobile}
                      onChange={(evt) => handleFilterChange('Mobile', evt.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <DatePicker
                      inputFormat="dd/MM/yyyy"
                      label="Date From"
                      value={filterFields.CreatedOnDateFrom}
                      renderInput={(params) => <TextField size="small" fullWidth {...params} />}
                      name="CreatedOnDateFrom"
                      onChange={(date) => {
                        const isDate = (date?.getTime() > 0);
                        handleFilterChange('CreatedOnDateFrom', isDate ? date?.toISOString() : '');
                      }}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <DatePicker
                      inputFormat="dd/MM/yyyy"
                      label="Date To"
                      value={filterFields.CreatedOnDateTo}
                      renderInput={(params) => <TextField size="small" fullWidth {...params} />}
                      name="CreatedOnDateTo"
                      onChange={(date) => {
                        const isDate = (date?.getTime() > 0);
                        handleFilterChange('CreatedOnDateTo', isDate ? date?.toISOString() : '');
                      }}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Patient Type</InputLabel>
                      <Select value={filterFields.PatientType} fullWidth size="small" label="Patient Type" onChange={(evt) => handleFilterChange('PatientType', evt.target.value)}>
                        <MenuItem value={PATIENT_TYPE.INTERNAL}>{PATIENT_TYPE.INTERNAL}</MenuItem>
                        <MenuItem value={PATIENT_TYPE.EXTERNAL}>{PATIENT_TYPE.EXTERNAL}</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <LoadingButton
                      size="small"
                      variant="contained"
                      onClick={handleRefresh}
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
          <BookedTestsTable
            isLab
            isLoading={isLoading}
            onPageSizeChange={handlePazeSizeChange}
            onPageNumChange={handlePageNumChange}
            dataRows={patientList ?? []}
            recordCount={recordCount}
            currentPageNumber={pageNum}
            pageSize={currentPageSize}
            onRefresh={handleRefresh}
          />
        </>
      }
    />
  );
};

export default LabDashboard;
