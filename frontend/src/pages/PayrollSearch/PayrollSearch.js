import { Add } from '@mui/icons-material';
import { Box, Button, Checkbox, FormControl, Grid, InputLabel, MenuItem, Select, TextField } from '@mui/material';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import DataGrid from '../../components/Table/HCDataGrid';
import IF from '../../components/ui/IF';
import { getPayrollRecords } from '../../services/api/PayrollApi';
import { format } from 'date-fns';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import { useTranslation } from 'react-i18next';
import WidgetCard from '../../components/Cards/WidgetCard/WidgetCard';
import { LoadingButton } from '@mui/lab';
// import AddPayrollModal from './components/AddPayrollModal';
import GridSearchSkeleton from '../../components/GridSearchSkeleton/GridSearchSkeleton';

const rowKeyGetter = (row) => row.PayrollID;

const months = [
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

const PayrollSearch = () => {
  const { t } = useTranslation();
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddModal, setShowModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [filterFields, setFilterFields] = useState({
    StaffID: '',
    PayrollMonth: '',
    PayrollReference: '',
    Department: '',
  });

  const breadcrumbsLinks = useMemo(
    () => [
      { to: '/', text: t('Breadcrumb_Home') },
      { text: t('Payroll') },
    ],
    [t]
  );

  const fetchPayrollRecords = useCallback(async (_filterFields) => {
    try {
      setIsLoading(true);
      const response = await getPayrollRecords(_filterFields);
      if (response) {
        setRecords(response.Data);
      }
      setIsLoading(false);
    } catch (err) {
      setIsLoading(false);
      console.log('Error', err);
    }
  }, []);

  useEffect(() => {
    fetchPayrollRecords();
  }, [fetchPayrollRecords]);

  const handleCheckboxChange = (_row) => {
    setSelectedRecord(_row);
  };

  const columns = [
    {
      key: '',
      name: 'Select',
      renderCell: ({ row }) => <Checkbox name="select" onChange={() => handleCheckboxChange(row)} checked={row.PayrollID === selectedRecord?.PayrollID} />
    },
    {
      key: 'StaffID',
      name: 'Staff ID',
      resizable: true,
    },
    {
      key: 'StaffName',
      name: 'Staff Name',
      resizable: true,
    },
    {
      key: 'PayrollDate',
      name: 'Payroll Date',
      resizable: true,
      renderCell: ({ row }) => (row.PayrollDate ? format(new Date(row.PayrollDate), 'dd-MM-yyyy') : '')
    },
    {
      key: 'Amount',
      name: 'Amount',
      resizable: true,
    },
    {
      key: 'Department',
      name: 'Department',
      resizable: true,
    },
    {
      key: 'PayrollReference',
      name: 'Payroll Ref',
      resizable: true,
    }
  ];

  const toggleAddModal = () => {
    setShowModal((prev) => !prev);
  };

  // const handleAddEditSuccess = () => {
  //   fetchPayrollRecords();
  // };

  const handleFilterChange = (field, value) => {
    setFilterFields((prev) => ({ ...prev, [field]: value }));
  };

  const handleSearchWithFilter = () => {
    setSelectedRecord(null);
    fetchPayrollRecords(filterFields);
  };

  return (
    <SearchPageLayout
      title="Payroll"
      headerText="Payroll"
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
                      label="Staff ID"
                      name="StaffID"
                      size="small"
                      placeholder="Staff ID"
                      value={filterFields.StaffID}
                      onChange={(evt) => handleFilterChange('StaffID', evt.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <TextField
                      fullWidth
                      label="Payroll Reference"
                      name="PayrollReference"
                      placeholder="Payroll Reference"
                      size="small"
                      value={filterFields.PayrollReference}
                      onChange={(evt) => handleFilterChange('PayrollReference', evt.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Month</InputLabel>
                      <Select
                        size="small"
                        label="Month"
                        value={filterFields.PayrollMonth}
                        onChange={(evt) => handleFilterChange('PayrollMonth', evt.target.value)}
                      >
                        {months.map((month) => (
                          <MenuItem key={month.value} value={month.value}>
                            {month.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={6} md={3} lg={3} xl={3}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Department</InputLabel>
                      <Select
                        size="small"
                        label="Department"
                        value={filterFields.Department}
                        onChange={(evt) => handleFilterChange('Department', evt.target.value)}
                      >
                        <MenuItem value="">All</MenuItem>
                        <MenuItem value="HR">HR</MenuItem>
                        <MenuItem value="Finance">Finance</MenuItem>
                        <MenuItem value="IT">IT</MenuItem>
                        <MenuItem value="Operations">Operations</MenuItem>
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
          <Box py={3} px={3}>
            <Box p={1} sx={{ textAlign: 'right' }}>
              <Button
                variant="contained"
                size="small"
                startIcon={<Add fontSize="small" />}
                onClick={toggleAddModal}
              >
                Add Payroll
              </Button>
            </Box>
            <GridSearchSkeleton isLoading={isLoading}>
              <DataGrid
                className="rdg-light"
                columns={columns}
                rows={records ?? []}
                rowKeyGetter={rowKeyGetter}
              />
            </GridSearchSkeleton>
            <IF condition={showAddModal}>
              {/* <AddPayrollModal
                open={showAddModal}
                onClose={() => {
                  setShowModal(false);
                }}
                selectedPayrollID={selectedRecord}
                payrollInfo={selectedRecord}
                onSuccess={handleAddEditSuccess}
              /> */}
            </IF>
          </Box>
        </>
      }
    />
  );
};

export default PayrollSearch;
