import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import ReactDataGrid from '../../components/Table/HCDataGrid';
import { getListEntriesByListID } from '../../services/api/ListApi';
import DetailPageLayout from '../../components/layouts/DetailPageLayout/DetailPageLayout';
import GridSearchSkeleton from '../../components/GridSearchSkeleton/GridSearchSkeleton';
import AddListEntryModal from './AddListEntryModal';
import { Box, Button } from '@mui/material';

const rowKeyGetter = (row) => row.ListEntryID;

const ListEntryPage = () => {
  const params = useParams();
  const [listEntries, setListEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const breadcrumbsLinks = useMemo(
    () => (
      [
        { to: '/', text: 'Home' },
        { to: '/radiology/tests', text: 'Radiology Tests' },
        { text: 'Radiology Test' },
      ]
    ),
    []
  );

  const toggleAddModal = () => {
    setShowModal((prev) => !prev);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const columns = [
    // {
    //   key: 'Action',
    //   name: 'Action',
    //   resizable: true,
    //   width: 80,
    //   renderCell: () => (
    //     <>Edit</>
    //   )
    // },
    {
      key: 'ListName',
      name: 'Test Name',
      resizable: true,
    },
    {
      key: 'ListEntryName',
      name: 'Name',
      resizable: true,
    },
    {
      key: 'Cost',
      name: 'Cost',
      resizable: true,
    },
    {
      key: 'ListEntryDescription',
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

  const getListEntriesForList = useCallback(async () => {
    if (!params.id) {
      return;
    }
    try {
      setIsLoading(true);
      const response = await getListEntriesByListID(params.id);
      setListEntries(response.Data);
      setIsLoading(false);
    } catch (err) {
      setIsLoading(false);
      console.log('Error', err);
    }
  }, [params.id]);

  useEffect(() => {
    getListEntriesForList();
  }, [getListEntriesForList]);

  const handleOnSuccess = () => {
    getListEntriesForList();
  };

  return (
    <DetailPageLayout
      title="Lab Tests"
      headerText="Lab Tests"
      breadcrumbsLinks={breadcrumbsLinks}
      BodyComponent={
        <>
          <AddListEntryModal listID={params.id} open={showModal} onClose={handleCloseModal} onSuceess={handleOnSuccess} />
          <Box p={1} sx={{ textAlign: 'right' }}>
            <Button variant="contained" onClick={toggleAddModal}>Add</Button>
          </Box>
          <GridSearchSkeleton isLoading={isLoading}>
            <ReactDataGrid
              className="rdg-light"
              columns={columns}
              rows={listEntries ?? []}
              rowKeyGetter={rowKeyGetter}
            />
          </GridSearchSkeleton>
        </>
}
    />
  );
};

export default ListEntryPage;
