import { Add, Edit } from '@mui/icons-material';
import { Box, Button, Grid, IconButton, TextField } from '@mui/material';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import DataGrid from '../../components/Table/HCDataGrid';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import { useTranslation } from 'react-i18next';
import WidgetCard from '../../components/Cards/WidgetCard/WidgetCard';
import { LoadingButton } from '@mui/lab';
import GridSearchSkeleton from '../../components/GridSearchSkeleton/GridSearchSkeleton';
import FixedOptionsAutoComplete from '../../components/AutoComplete/CustomAutoComplete/FixedOptionsAutoComplete';
import AddStockPopover from './components/AddStockPopover';
import { getAllMasterData } from '../../services/api/MasterDataApi';
import { useNavigate } from 'react-router-dom';

const rowKeyGetter = (row) => row.StockID;

const StockSearch = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filterFields, setFilterFields] = useState({
    StockID: '',
    StockName: '',
    Category: '',
    Supplier: '',
  });

  const [anchorEl, setAnchorEl] = useState(null);

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const isOpen = Boolean(anchorEl);

  const breadcrumbsLinks = useMemo(
    () => [
      { to: '/', text: t('Breadcrumb_Home') },
      { text: t('Stock') },
    ],
    [t]
  );

  const fetchStockRecords = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await getAllMasterData({ MDType: 'Stock' });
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
    fetchStockRecords();
  }, [fetchStockRecords]);

  const handleEditNavigation = (_row) => {
    navigate(`/stock/${_row?.MDID}/edit`);
  };

  const columns = [
    {
      key: '',
      name: 'Select',
      renderCell: ({ row }) => (
        <IconButton onClick={() => handleEditNavigation(row)}>
          <Edit fontSize="small" />
        </IconButton>
      )
    },
    {
      key: 'MDID',
      name: 'Stock ID',
      resizable: true,
    },
    {
      key: 'MDName',
      name: 'Stock Area',
      resizable: true,
    },
    {
      key: 'MDDescription',
      name: 'Description',
      resizable: true,
    }
  ];

  const handleFilterChange = (field, value) => {
    setFilterFields((prev) => ({ ...prev, [field]: value }));
  };

  const handleSearchWithFilter = () => {
    fetchStockRecords(filterFields);
  };

  return (
    <SearchPageLayout
      title="Stock"
      headerText="Stock"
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
                      label="Stock ID"
                      name="StockID"
                      size="small"
                      placeholder="Stock ID"
                      value={filterFields.StockID}
                      onChange={(evt) => handleFilterChange('StockID', evt.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <TextField
                      fullWidth
                      label="Stock Name"
                      name="StockName"
                      placeholder="Stock Name"
                      size="small"
                      value={filterFields.StockName}
                      onChange={(evt) => handleFilterChange('StockName', evt.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6} md={3} xl={3} lg={3}>
                    <FixedOptionsAutoComplete
                      label="Category"
                      name="Category"
                      options={['Medicine', 'Equipment', 'Supplies'].map((data) => ({ id: data, text: data }))}
                      selectedItem={filterFields.Category}
                      onSelectedItemChanged={(newVal) => handleFilterChange('Category', newVal)}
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
                onClick={handleOpen}
              >
                Add Section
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
            <AddStockPopover
              anchorEl={anchorEl}
              open={isOpen}
              onClose={handleClose}
              onSuccess={fetchStockRecords}
            />
          </Box>
        </>
      }
    />
  );
};

export default StockSearch;
