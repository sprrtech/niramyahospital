import { Box, FormControl, Grid, InputLabel, MenuItem, Select, TablePagination, TextField } from '@mui/material';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import { useTranslation } from 'react-i18next';
import WidgetCard from '../../components/Cards/WidgetCard/WidgetCard';
import { DatePicker } from '@mui/x-date-pickers';
import { LoadingButton } from '@mui/lab';
import ReportTable from '../../components/Table/ReportTable/ReportTable';
import { getReportsSearchBy } from '../../services/api/DocumentApi';
import { defaultPageOptions } from '../../utils/constants/DefaultSettings';
import BookLabTestModal, { PATIENT_TYPE } from './BookTest';
import IF from '../../components/ui/IF';

const ReportSearch = () => {
  const { t } = useTranslation();
  const [filterFields, setFilterFields] = useState({
    PatientID: '',
    AppointmentID: '',
    Name: '',
    Mobile: '',
    PatientType: PATIENT_TYPE.INTERNAL,
    GeneratedDateFrom: null,
    GeneratedDateTo: new Date(),
  });
  const [reportList, setReportList] = useState([]);
  const [recordCount, setRecordCount] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [showTestBookModal, setShowTestBookModal] = useState(false);

  const breadcrumbsLinks = useMemo(
    () => [
      { to: '/', text: t('Breadcrumb_Home') },
      { text: t('Lab Reports') },
    ],
    [t]
  );

  const handleFilterChange = (field, value) => {
    setFilterFields((prev) => ({ ...prev, [field]: value }));
  };

  const toogleTestBookModal = () => setShowTestBookModal((prev) => !prev);

  const fetchAllReport = useCallback(async (_filters) => {
    const response = await getReportsSearchBy(_filters ?? filterFields);
    if (response) {
      setReportList(response.Data);
      setRecordCount(response.Count);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePageNumChange = (evt, _pageNum) => {
    setCurrentPage(_pageNum);
  };

  const handlePazeSizeChange = (evt) => {
    setPageSize(evt.target.value);
  };

  useEffect(() => {
    fetchAllReport();
  }, [fetchAllReport]);

  const handleSearchWithFilter = () => {
    fetchAllReport(filterFields);
  };

  return (
    <SearchPageLayout
      title="Lab Reports"
      headerText="Lab Reports"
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
                      fullWidth
                      label="PatientID"
                      name="PatientID"
                      size="small"
                      placeholder="PatientID"
                      value={filterFields.PatientID}
                      onChange={(evt) => handleFilterChange('PatientID', evt.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <TextField
                      fullWidth
                      label="Name (Partial Search)"
                      name="Name"
                      placeholder="Patient Name"
                      size="small"
                      value={filterFields.Name}
                      onChange={(evt) => handleFilterChange('Name', evt.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <TextField
                      fullWidth
                      label="Mobile"
                      name="Mobile"
                      placeholder="Patient Name"
                      size="small"
                      value={filterFields.Mobile}
                      onChange={(evt) => handleFilterChange('Mobile', evt.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <TextField
                      fullWidth
                      label="AppointmentID"
                      name="AppointmentID"
                      size="small"
                      placeholder="AppointmentID"
                      value={filterFields.AppointmentID}
                      onChange={(evt) => handleFilterChange('AppointmentID', evt.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <DatePicker
                      inputFormat="dd/MM/yyyy"
                      label="Report Generated From"
                      value={filterFields.GeneratedDateFrom}
                      renderInput={(params) => <TextField size="small" fullWidth {...params} />}
                      name="GeneratedDateFrom"
                      onChange={(date) => {
                        const isDate = (date?.getTime() > 0);
                        handleFilterChange('GeneratedDateFrom', isDate ? date?.toISOString() : '');
                      }}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <DatePicker
                      inputFormat="dd/MM/yyyy"
                      label="Report Generated To"
                      value={filterFields.GeneratedDateTo}
                      renderInput={(params) => <TextField size="small" fullWidth {...params} />}
                      name="GeneratedDateTo"
                      onChange={(date) => {
                        const isDate = (date?.getTime() > 0);
                        handleFilterChange('GeneratedDateTo', isDate ? date?.toISOString() : '');
                      }}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Patient Type</InputLabel>
                      <Select value={filterFields.PatientType} fullWidth size="small" label="Mode of Admission" onChange={(evt) => handleFilterChange('PatientType', evt.target.value)}>
                        <MenuItem value={PATIENT_TYPE.INTERNAL}>{PATIENT_TYPE.INTERNAL}</MenuItem>
                        <MenuItem value={PATIENT_TYPE.EXTERNAL}>{PATIENT_TYPE.EXTERNAL}</MenuItem>
                      </Select>
                    </FormControl>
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
          <Box>
            <ReportTable records={reportList} />
            <TablePagination
              component="div"
              count={recordCount}
              onPageChange={handlePageNumChange}
              onRowsPerPageChange={handlePazeSizeChange}
              page={currentPage}
              rowsPerPage={pageSize}
              rowsPerPageOptions={defaultPageOptions}
            />
          </Box>
          <IF condition={showTestBookModal}>
            <BookLabTestModal
              open={showTestBookModal}
              onClose={toogleTestBookModal}
            />
          </IF>
        </>
      }
    />
  );
};

export default ReportSearch;
