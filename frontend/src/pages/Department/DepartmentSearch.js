import { Add, Delete, Edit } from '@mui/icons-material';
import { Box, Button, IconButton } from '@mui/material';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import DataGrid from '../../components/Table/HCDataGrid';
import DepartmentAddEditModal from './AddEditDepartmentModal';
import IF from '../../components/ui/IF';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import { useTranslation } from 'react-i18next';
import { deleteDepartmentByDepartmentID, getDepartmentList } from '../../services/api/DepartmentApi';
import toast from 'react-hot-toast';
import GridSearchSkeleton from '../../components/GridSearchSkeleton/GridSearchSkeleton';

const rowKeyGetter = (row) => row.DepartmentID;

const DepartmentSearch = () => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [departmentList, setDepartmentList] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showAddModal, setShowModal] = useState(false);

  const breadcrumbsLinks = useMemo(
    () => [
      { to: '/', text: t('Breadcrumb_Home') },
      { text: t('Departments') },
    ],
    [t]
  );

  const fetchDepartmentList = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await getDepartmentList();
      if (response) {
        setDepartmentList(response.Data);
      }
      setIsLoading(false);
    } catch (err) {
      setIsLoading(false);
      toast.error('Something went wrong');
      console.log('Error', err);
    }
  }, []);

  useEffect(() => {
    fetchDepartmentList();
  }, [fetchDepartmentList]);

  const deleteRecord = async (_row) => {
    try {
      const respose = await deleteDepartmentByDepartmentID(_row.DepartmentID);

      if (respose.IsSuccess) {
        fetchDepartmentList();
        toast.success('Doctor deleted successfully');
      }
    } catch (err) {
      console.log('Error', err);
    }
  };

  const columns = [
    {
      key: 'Action',
      name: 'Action',
      resizable: true,
      width: 80,
      renderCell: ({ row }) => (
        <Box>
          <IconButton onClick={() => setSelectedRecord(row)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton disabled onClick={() => deleteRecord(row)}>
            <Delete fontSize="small" />
          </IconButton>
        </Box>
      )
    },
    {
      key: 'DepartmentName',
      name: 'Name',
      resizable: true,
    },
    {
      key: 'ShortName',
      name: 'Short Name',
      resizable: true,
    },
    {
      key: 'Active',
      name: 'Active',
      resizable: true,
      width: 80,
      renderCell: ({ row }) => (row.Active ? 'Yes' : 'No'),
    },
    {
      key: 'Description',
      name: 'Description',
      resizable: true,
    },
  ];

  const toggleAddModal = () => {
    setShowModal((prev) => !prev);
  };

  const toggleEditModal = () => {
    setSelectedRecord(null);
  };

  const handleSaveUpdateSuccess = () => {
    fetchDepartmentList();
  };

  return (
    <SearchPageLayout
      title="Departments | HospitalCare"
      headerText="Departments"
      navLinks={breadcrumbsLinks}
      FilterComponent={[]}
      ResultComponent={
        <Box px={3}>
          <Box p={1} sx={{ textAlign: 'right' }}>
            <Button
              variant="contained"
              size="small"
              startIcon={<Add
                fontSize="small"
              />}
              onClick={toggleAddModal}
            >Add Department
            </Button>
          </Box>
          <GridSearchSkeleton isLoading={isLoading}>
            <DataGrid
              className="rdg-light"
              columns={columns}
              rows={departmentList ?? []}
              rowKeyGetter={rowKeyGetter}
            />
          </GridSearchSkeleton>
          <IF condition={selectedRecord || showAddModal}>
            <DepartmentAddEditModal
              open={!!selectedRecord || showAddModal} onClose={() => {
                toggleEditModal();
                setShowModal(false);
              }}
              onSuceess={handleSaveUpdateSuccess}
              departmentInfo={selectedRecord}
            />
          </IF>
        </Box>
      }
    />
  );
};

export default DepartmentSearch;
