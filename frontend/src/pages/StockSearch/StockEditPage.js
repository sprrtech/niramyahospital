import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import ReactDataGrid from '../../components/Table/HCDataGrid';
import DetailPageLayout from '../../components/layouts/DetailPageLayout/DetailPageLayout';
import GridSearchSkeleton from '../../components/GridSearchSkeleton/GridSearchSkeleton';
import AddStockItemModal from './components/AddStockItemModal';
import { Box, Button, Chip, IconButton, Radio, Tooltip } from '@mui/material';
import { getMasterDataItemByMDID } from '../../services/api/MasterDataApi';
import { History } from '@mui/icons-material';
import StockItemAuditModal from './components/StockItemAuditModal';
import IF from '../../components/ui/IF';
import AddMoreQuantityModal from './components/AddMoreQuantityModal';
import AddBackToStockModal from './components/AddBackToStockModal';
import AddOutEntryModal from './components/AddOutEntryModal';
import GppMaybeIcon from '@mui/icons-material/GppMaybe';

const rowKeyGetter = (row) => row.MDItemID;

export const ADD_TYPE = {
  NEW: 'New',
  BACK: 'Back',
  ALLOCATE: 'Allocate',
  ADD_QUANTITY: 'AddQuantity'
};

const EditStockItem = () => {
  const params = useParams();
  const [listEntries, setListEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [addType, setAddType] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showAuditModal, setShowAuditModal] = useState(null);

  const breadcrumbsLinks = useMemo(
    () => (
      [
        { to: '/', text: 'Home' },
        { to: '/stock', text: 'Stock' },
        { text: 'Add Stock' },
      ]
    ),
    []
  );

  const toggleAddModal = (_addType) => {
    setShowModal((prev) => !prev);
    setAddType(_addType);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleCloseAuditModal = () => {
    setShowAuditModal(null);
  };

  const onHistoryClick = (row) => {
    setShowAuditModal(row?.MDItemID);
    setSelectedRecord(row);
  };

  const handleRowSelection = (evt, row) => {
    setSelectedRecord(row);
  };

  const columns = [
    {
      key: 'Selection',
      name: 'Select',
      resizable: true,
      width: 80,
      renderCell: ({ row }) => (
        <Radio checked={row?.MDItemID === selectedRecord?.MDItemID} onChange={(evt) => handleRowSelection(evt, row)} />
      )
    },
    {
      key: 'Action',
      name: 'Hisotry',
      resizable: true,
      width: 80,
      renderCell: ({ row }) => (
        <IconButton onClick={() => onHistoryClick(row)}>
          <History />
        </IconButton>
      )
    },
    {
      key: 'MDName',
      name: 'Section',
      resizable: true,
    },
    {
      key: 'MDItemName',
      name: 'Name',
      resizable: true,
      renderCell: ({ row }) => {
        if (row?.StoreValue - row?.RunningQuantity <= row?.MinValue) {
          return (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {(row?.MDItemName)}
              <Tooltip title={`Low Stock Alert, ${row.MinValue}`}>
                <GppMaybeIcon color="error" />
              </Tooltip>
            </Box>
          );
        }

        return row?.MDItemName;
      }
    },
    {
      key: 'MDItemDescription',
      name: 'Description',
      resizable: true,
    },
    {
      key: 'RunningQuantity',
      name: 'Running Stock',
      resizable: true,
      renderCell: ({ row }) => {
        if (row?.RunningQuantity) {
          return <Chip size="small" color="error" label={row?.RunningQuantity} />;
        }
        return <Chip size="small" color="error" label={0} />;
      }
    },
    {
      key: 'Available',
      name: 'Available',
      resizable: true,
      renderCell: ({ row }) => {
        if (row?.StoreValue && row?.RunningQuantity > 0) {
          return <Chip size="small" color="success" label={row?.StoreValue - row?.RunningQuantity} />;
        } if (row?.RunningQuantity === 0) {
          return <Chip size="small" color="success" label={row?.StoreValue} />;
        }

        return <Chip size="small" color="success" label={0} />;
      }
    },
    {
      key: 'StoreValue',
      name: 'Total',
      resizable: true,
      renderCell: ({ row }) => {
        if (row?.StoreValue) {
          return <Chip size="small" color="primary" label={row?.StoreValue} />;
        }
        return <Chip size="small" color="primary" label={0} />;
      }
    },
  ];

  const getListEntriesForList = useCallback(async () => {
    if (!params.id) {
      return;
    }
    try {
      setIsLoading(true);
      const response = await getMasterDataItemByMDID({ MDID: params.id });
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
    setSelectedRecord(null);
  };

  return (
    <DetailPageLayout
      title="Stock"
      headerText="Stock"
      breadcrumbsLinks={breadcrumbsLinks}
      BodyComponent={
        <>
          <AddStockItemModal
            addType={addType}
            listID={params.id}
            open={showModal}
            onClose={handleCloseModal}
            stockItemInfo={selectedRecord}
            onSuceess={handleOnSuccess}
          />
          <IF condition={showModal && addType === ADD_TYPE.ADD_QUANTITY}>
            <AddMoreQuantityModal
              addType={addType}
              recordID={selectedRecord?.MDItemID}
              open={showModal && addType === ADD_TYPE.ADD_QUANTITY}
              onClose={handleCloseModal}
              stockItemInfo={selectedRecord}
              onSuceess={handleOnSuccess}
            />
          </IF>
          <IF condition={showModal && addType === ADD_TYPE.BACK}>
            <AddBackToStockModal
              addType={addType}
              recordID={selectedRecord?.MDItemID}
              open={showModal && addType === ADD_TYPE.BACK}
              onClose={handleCloseModal}
              stockItemInfo={selectedRecord}
              onSuceess={handleOnSuccess}
            />
          </IF>
          <IF condition={showModal && addType === ADD_TYPE.ALLOCATE}>
            <AddOutEntryModal
              addType={addType}
              recordID={selectedRecord?.MDItemID}
              open={showModal && addType === ADD_TYPE.ALLOCATE}
              onClose={handleCloseModal}
              stockItemInfo={selectedRecord}
              onSuceess={handleOnSuccess}
            />
          </IF>
          <Box p={1} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button disabled={!selectedRecord} size="small" sx={{ mr: 1 }} variant="contained" onClick={() => toggleAddModal(ADD_TYPE.ALLOCATE)}>Out Entry</Button>
            <Button disabled={!selectedRecord} size="small" sx={{ mr: 1 }} variant="contained" onClick={() => toggleAddModal(ADD_TYPE.BACK)}>Return Entry</Button>
            <Button disabled={!selectedRecord} size="small" sx={{ mr: 1 }} variant="contained" onClick={() => toggleAddModal(ADD_TYPE.ADD_QUANTITY)}>Add Quantity</Button>
            <Button size="small" variant="contained" onClick={() => toggleAddModal(ADD_TYPE.NEW)}>Add New Item</Button>
          </Box>
          <GridSearchSkeleton isLoading={isLoading}>
            <ReactDataGrid
              className="rdg-light"
              columns={columns}
              rows={listEntries ?? []}
              rowKeyGetter={rowKeyGetter}
            />
          </GridSearchSkeleton>
          <IF condition={!!showAuditModal}>
            <StockItemAuditModal recordID={selectedRecord?.MDItemID} open={!!showAuditModal} onClose={handleCloseAuditModal} />
          </IF>
        </>
}
    />
  );
};

export default EditStockItem;
