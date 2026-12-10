import { Add, Delete, Edit } from '@mui/icons-material';
import { Box, Button, IconButton } from '@mui/material';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import DataGrid from '../../components/Table/HCDataGrid';
import AddTestPackageModal from './AddListModal';
import IF from '../../components/ui/IF';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import { useTranslation } from 'react-i18next';
import { deleteDepartmentByDepartmentID } from '../../services/api/DepartmentApi';
import toast from 'react-hot-toast';
import GridSearchSkeleton from '../../components/GridSearchSkeleton/GridSearchSkeleton';
import { getListSearch } from '../../services/api/ListApi';
import { useNavigate } from 'react-router-dom';

const rowKeyGetter = (row) => row.DepartmentID;

const RediologySearch = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [departmentList, setDepartmentList] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showAddModal, setShowModal] = useState(false);

  const breadcrumbsLinks = useMemo(
    () => [
      { to: '/', text: t('Breadcrumb_Home') },
      { text: t('Radiology') },
    ],
    [t]
  );

  const fetchListSearch = useCallback(async (abortController) => {
    try {
      setIsLoading(true);
      const response = await getListSearch('Radiology', abortController);
      if (response) {
        setDepartmentList(response.Data);
      }
      setIsLoading(false);
    } catch (err) {
      setIsLoading(false);
      // toast.error('Something went wrong');
      console.log('Error', err);
    }
  }, []);

  useEffect(() => {
    const abortController = new AbortController();
    fetchListSearch(abortController);

    return () => abortController.abort();
  }, [fetchListSearch]);

  const deleteRecord = async (_row) => {
    try {
      const respose = await deleteDepartmentByDepartmentID(_row.DepartmentID);

      if (respose.IsSuccess) {
        fetchListSearch();
        toast.success('Doctor deleted successfully');
      }
    } catch (err) {
      console.log('Error', err);
    }
  };

  const navigateToEdit = (id) => {
    navigate(`/radiology/test/${id}/edit`);
  };

  const columns = [
    {
      key: 'Action',
      name: 'Action',
      resizable: true,
      width: 80,
      renderCell: ({ row }) => (
        <Box>
          <IconButton onClick={() => navigateToEdit(row.ListID)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton disabled onClick={() => deleteRecord(row)}>
            <Delete fontSize="small" />
          </IconButton>
        </Box>
      )
    },
    {
      key: 'ListName',
      name: 'Name',
      resizable: true,
    },
    {
      key: 'ListDescription',
      name: 'Description',
      resizable: true,
    },
    {
      key: 'Active',
      name: 'Active',
      resizable: true,
      width: 80,
      renderCell: ({ row }) => (row.Active ? 'Yes' : 'No'),
    },
  ];

  const toggleAddModal = () => {
    setShowModal((prev) => !prev);
  };

  const toggleEditModal = () => {
    setSelectedRecord(null);
  };

  const handleSaveUpdateSuccess = () => {
    fetchListSearch();
  };

  return (
    <SearchPageLayout
      title="Radiology | HospitalCare"
      headerText="Radiology"
      navLinks={breadcrumbsLinks}
      FilterComponent={[]}
      ResultComponent={
        <Box>
          <Box p={1} sx={{ textAlign: 'right' }}>
            <Button
              variant="contained"
              size="small"
              startIcon={<Add
                fontSize="small"
              />}
              onClick={toggleAddModal}
            >Add Test/Package
            </Button>
          </Box>
          <GridSearchSkeleton isLoading={isLoading}>
            <DataGrid
              className="rdg-light"
              columns={columns}
              rows={departmentList ?? []}
              rowKeyGetter={rowKeyGetter}
              style={{ minHeight: 500 }}
            />
          </GridSearchSkeleton>
          <IF condition={selectedRecord || showAddModal}>
            <AddTestPackageModal
              open={!!selectedRecord || showAddModal} onClose={() => {
                toggleEditModal();
                setShowModal(false);
              }}
              listType="Radiology"
              onSuceess={handleSaveUpdateSuccess}
              departmentInfo={selectedRecord}
            />
          </IF>
        </Box>
      }
    />
  );
};

export default RediologySearch;
