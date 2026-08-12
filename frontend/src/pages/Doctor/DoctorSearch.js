import { Add, Delete, Edit } from '@mui/icons-material';
import { Box, Button, IconButton } from '@mui/material';
import React, { useCallback, useEffect, useState } from 'react';
import DataGrid from 'react-data-grid';
import DoctorAddEditModal from './AddEditDoctorModal';
import IF from '../../components/ui/IF';
import { deleteDoctorByDoctorID, getDoctorsList } from '../../services/api/DoctorApi';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import GridSearchSkeleton from '../../components/GridSearchSkeleton/GridSearchSkeleton';

const rowKeyGetter = (row) => row.DoctorID;

const DoctorSearch = () => {
  const [doctorList, setDoctorList] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showAddModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const fetchDoctorList = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await getDoctorsList();
      if (response) {
        setDoctorList(response.Data);
      }
      setIsLoading(false);
    } catch (err) {
      toast.error('Something went wrong');
      setIsLoading(false);
      console.log('Error', err);
    }
  }, []);

  useEffect(() => {
    fetchDoctorList();
  }, [fetchDoctorList]);

  const deleteRecord = async (_row) => {
    try {
      const respose = await deleteDoctorByDoctorID(_row.DoctorID);

      if (respose.IsSuccess) {
        fetchDoctorList();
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
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton onClick={() => setSelectedDoctor(row)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton disabled onClick={() => deleteRecord(row)}>
            <Delete fontSize="small" />
          </IconButton>
        </Box>
      )
    },
    {
      key: 'Name',
      name: 'Name',
      resizable: true,
    },
    {
      key: 'JoinedOn',
      name: 'JoinedOn',
      resizable: true,
      renderCell: ({ row }) => (row.JoinedOn ? format(new Date(row.JoinedOn), 'dd-MM-yyyy') : '')
    },
    {
      key: 'Speciality',
      name: 'Speciality',
      resizable: true,
    },
    {
      key: 'RoomNo',
      name: 'Room No',
      resizable: true,
    },
    {
      key: 'DepartmentName',
      name: 'Department',
      resizable: true,
    },
    {
      key: 'TotalExpInYrs',
      name: 'ExpInYrs',
      resizable: true,
    },
    {
      key: 'OPDFee',
      name: 'OPD Fee',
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
    setSelectedDoctor(null);
  };

  const handleAddEditSuccess = () => {
    fetchDoctorList();
  };

  return (
    <Box py={3} px={3}>
      <Box p={1} sx={{ textAlign: 'right' }}>
        <Button
          variant="contained"
          size="small"
          startIcon={<Add
            fontSize="small"
          />}
          onClick={toggleAddModal}
        >Add Doctor
        </Button>
      </Box>
      <GridSearchSkeleton isLoading={isLoading}>
        <DataGrid
          className="rdg-light"
          columns={columns}
          rows={doctorList ?? []}
          rowKeyGetter={rowKeyGetter}
        />
      </GridSearchSkeleton>
      <IF condition={!!selectedDoctor || showAddModal}>
        <DoctorAddEditModal
          open={selectedDoctor || showAddModal} onClose={() => {
            toggleEditModal();
            setShowModal(false);
          }}
          doctorInfo={selectedDoctor}
          onSuccess={handleAddEditSuccess}
        />
      </IF>
    </Box>
  );
};

export default DoctorSearch;
