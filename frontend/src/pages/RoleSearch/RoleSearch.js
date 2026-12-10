import { Add, Delete, Edit } from '@mui/icons-material';
import { Box, Button, IconButton } from '@mui/material';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import DataGrid from '../../components/Table/HCDataGrid';
import EditRoleModal from './components/EditRoleModal';
import IF from '../../components/ui/IF';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import { useTranslation } from 'react-i18next';
import { deleteRoleByRoleID, getRoleList } from '../../services/api/RoleApi';
import toast from 'react-hot-toast';
import GridSearchSkeleton from '../../components/GridSearchSkeleton/GridSearchSkeleton';

const rowKeyGetter = (row) => row.RoleID;

const RoleSearch = () => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [roleList, setRoleList] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showAddModal, setShowModal] = useState(false);

  const breadcrumbsLinks = useMemo(
    () => [
      { to: '/', text: t('Breadcrumb_Home') },
      { text: t('Roles') },
    ],
    [t]
  );

  const fetchRoleList = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await getRoleList();
      if (response) {
        setRoleList(response.Data);
      }
      setIsLoading(false);
    } catch (err) {
      setIsLoading(false);
      toast.error('Something went wrong');
      console.log('Error', err);
    }
  }, []);

  useEffect(() => {
    fetchRoleList();
  }, [fetchRoleList]);

  const deleteRecord = async (_row) => {
    try {
      const response = await deleteRoleByRoleID(_row.RoleID);

      if (response.IsSuccess) {
        fetchRoleList();
        toast.success('Role deleted successfully');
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
      key: 'RoleName',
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
    fetchRoleList();
  };

  return (
    <SearchPageLayout
      title="Roles | HospitalCare"
      headerText="Roles"
      navLinks={breadcrumbsLinks}
      FilterComponent={[]}
      ResultComponent={
        <Box px={3}>
          <Box p={1} sx={{ textAlign: 'right' }}>
            <Button
              variant="contained"
              size="small"
              startIcon={<Add fontSize="small" />}
              onClick={toggleAddModal}
            >
              Add Role
            </Button>
          </Box>
          <GridSearchSkeleton isLoading={isLoading}>
            <DataGrid
              className="rdg-light"
              columns={columns}
              rows={roleList ?? []}
              rowKeyGetter={rowKeyGetter}
            />
          </GridSearchSkeleton>
          <IF condition={selectedRecord || showAddModal}>
            <EditRoleModal
              open={!!selectedRecord || showAddModal}
              onClose={() => {
                toggleEditModal();
                setShowModal(false);
              }}
              onSuccess={handleSaveUpdateSuccess}
              roleInfo={selectedRecord}
            />
          </IF>
        </Box>
      }
    />
  );
};

export default RoleSearch;
