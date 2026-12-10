import { Add, Edit } from '@mui/icons-material';
import { Box, Button, Grid, IconButton, TextField } from '@mui/material';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import DataGrid from '../../components/Table/HCDataGrid';
import IF from '../../components/ui/IF';
import { getStaffRecords } from '../../services/api/StaffApi';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import { useTranslation } from 'react-i18next';
import WidgetCard from '../../components/Cards/WidgetCard/WidgetCard';
import { LoadingButton } from '@mui/lab';
import AddStaffModal from './components/AddStaffModal';
import GridSearchSkeleton from '../../components/GridSearchSkeleton/GridSearchSkeleton';
import FixedOptionsAutoComplete from '../../components/AutoComplete/CustomAutoComplete/FixedOptionsAutoComplete';
import { useNavigate } from 'react-router-dom';

const rowKeyGetter = (row) => row.StaffID;

const StaffSearch = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddModal, setShowModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [filterFields, setFilterFields] = useState({
    StaffID: '',
    StaffName: '',
    Department: '',
    Position: '',
  });

  const breadcrumbsLinks = useMemo(
    () => [
      { to: '/', text: t('Breadcrumb_Home') },
      { text: t('Staff') },
    ],
    [t]
  );

  const fetchStaffRecords = useCallback(async (_filterFields) => {
    try {
      setIsLoading(true);
      const response = await getStaffRecords(_filterFields);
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
    fetchStaffRecords();
  }, [fetchStaffRecords]);

  const handleEditClick = (_staffID) => {
    navigate(`/staff/${_staffID}/edit`);
  };

  const columns = [
    {
      key: '',
      name: 'Select',
      renderCell: ({ row }) => (
        <IconButton onClick={() => handleEditClick(row?.StaffID)}>
          <Edit fontSize="small" />
        </IconButton>
      )
    },
    {
      key: 'StaffID',
      name: 'Staff ID',
      resizable: true,
      renderCell: ({ row }) => `NH${row.StaffID}`
    },
    {
      key: 'Name',
      name: 'Staff Name',
      resizable: true,
    },
    {
      key: 'Department',
      name: 'Department',
      resizable: true,
    },
    {
      key: 'JobTitle',
      name: 'Position',
      resizable: true,
    },
    {
      key: 'Email',
      name: 'Email',
      resizable: true,
    },
    {
      key: 'Phone',
      name: 'Phone',
      resizable: true,
    }
  ];

  const toggleAddModal = () => {
    setShowModal((prev) => !prev);
  };

  const handleAddEditSuccess = () => {
    fetchStaffRecords();
  };

  const handleFilterChange = (field, value) => {
    setFilterFields((prev) => ({ ...prev, [field]: value }));
  };

  const handleSearchWithFilter = () => {
    setSelectedRecord(null);
    fetchStaffRecords(filterFields);
  };

  return (
    <SearchPageLayout
      title="Staff"
      headerText="Staff"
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
                      label="Staff Name"
                      name="StaffName"
                      placeholder="Staff Name"
                      size="small"
                      value={filterFields.StaffName}
                      onChange={(evt) => handleFilterChange('StaffName', evt.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <FixedOptionsAutoComplete
                      label="Department"
                      name="Department"
                      options={['Medical', 'Administration', 'Support'].map((data) => ({ id: data, text: data }))}
                      selectedItem={filterFields.Department}
                      onSelectedItemChanged={(newVal) => handleFilterChange('Department', newVal)}
                    />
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
                Add Staff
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
              <AddStaffModal
                open={showAddModal}
                onClose={() => {
                  setShowModal(false);
                }}
                selectedStaffID={selectedRecord}
                staffInfo={selectedRecord}
                onSuccess={handleAddEditSuccess}
              />
            </IF>
          </Box>
        </>
      }
    />
  );
};

export default StaffSearch;
