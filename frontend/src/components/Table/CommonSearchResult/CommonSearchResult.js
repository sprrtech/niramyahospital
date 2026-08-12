import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

import { Box, Card, CardContent, Skeleton, TableContainer, TablePagination, useTheme } from '@mui/material';

import { LoadingStatus } from '../../../utils/constants';
import { defaultPageOptions } from '../../../utils/constants/DefaultSettings';
import { AnimationConstants, HeightConstants } from '../../../utils/constants/Animation.Constants';
import ColumnSettingPopover from '../../Popovers/ColumnSettingPopover/ColumnSettingPopover';
import SearchResultHeader from '../SearchResultHeader/SearchResultHeader';
import CommonTable from '../CommonTable/CommonTable';
import useGetExportColumns from '../../../hooks/useGetExportColumns';
import { blurEffectProps } from '../../Cards/Effects/blurEffect';
import ExportPopover from '../../Buttons/ExportPopover/ExportPopover';

const CommonSearchResult = ({
  reduxStateName,
  doSearchAction,
  loadColumnSettingAction,
  sliceActions,
  cellProducer,
  permissionCode,
  columnSettingObjectType,
  exportFileName,
  tableDynamicHeight,
  getExportingDataHandler,
  ...other
}) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const getExportColumns = useGetExportColumns();
  const theme = useTheme();

  const rowItemList = useSelector((state) => state[reduxStateName].dataRowItems || []);
  const totalItemsCount = useSelector((state) => state[reduxStateName].totalRecordCount || 0);
  const searchingStatus = useSelector((state) => state[reduxStateName].loadingStatus);
  const loadingGridColumnStatus = useSelector((state) => state[reduxStateName].loadingGridColumnStatus);
  const currentPage = useSelector((state) => state[reduxStateName].tableInfo.page);
  const pageSize = useSelector((state) => state[reduxStateName].tableInfo.pageSize);
  const selectedSortColumn = useSelector((state) => state[reduxStateName].tableInfo.sortColumn);
  const sortDirection = useSelector((state) => state[reduxStateName].tableInfo.sortDirection);
  const visibleGridColumns = useSelector((state) => state[reduxStateName].visibleGridColumns);
  const mergedColumns = useSelector((state) => state[reduxStateName].mergedColumns);
  const isSearching = searchingStatus === LoadingStatus.Loading;
  const isLoadingGridSetting = loadingGridColumnStatus === LoadingStatus.Loading;

  useEffect(() => {
    dispatch(loadColumnSettingAction());
  }, [dispatch, loadColumnSettingAction]);

  const updatePageInfoHandler = (name, value) => {
    dispatch(
      sliceActions.updatePageInfoField({
        propName: name,
        propValue: value,
      })
    );

    dispatch(doSearchAction());
  };

  const handlePageChange = (event, newPage) => updatePageInfoHandler('page', newPage);
  const handleLimitChange = (event) => {
    updatePageInfoHandler('pageSize', event.target.value);
    updatePageInfoHandler('page', 0);
  };

  const onUpdateItemsHandler = (applyingItems) => {
    dispatch(sliceActions.updateUserColumnSettings(applyingItems));
  };

  let contactsTable = (
    <Box>
      <Skeleton sx={{ height: 450 }} variant="rectangular" animation="pulse" />
    </Box>
  );

  const updateSortingHandler = ({ sortBy, sortOrder }) => {
    dispatch(
      sliceActions.updatingSorting({
        sortBy,
        sortOrder,
      })
    );

    dispatch(doSearchAction());
  };

  if (!isLoadingGridSetting) {
    contactsTable = (
      <CommonTable
        visibleColumns={visibleGridColumns}
        dataItems={rowItemList || []}
        isLoading={isSearching}
        rowPerPage={pageSize}
        selectedSortColumn={selectedSortColumn}
        sortDirection={sortDirection}
        cellProducer={cellProducer}
        updateSortingHandler={updateSortingHandler}
      />
    );
  }

  const tableContent = (
    <Box sx={{ width: '100%',
      overflow: 'hidden',
      borderRadius: 1,
      border: `1px solid ${theme.palette.divider}` }}
    >
      <TableContainer sx={{ minHeight: HeightConstants.minHeightSearchResultPanel, maxHeight: tableDynamicHeight, transitionDuration: `${AnimationConstants.TransitionDurationInMs}ms` }}>
        {contactsTable}
      </TableContainer>

      <TablePagination
        component="div"
        count={totalItemsCount}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleLimitChange}
        page={currentPage}
        rowsPerPage={pageSize}
        rowsPerPageOptions={defaultPageOptions}
        sx={{ ...blurEffectProps, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, }}
      />
    </Box>
  );

  return (
    <Card
      {...other}
      sx={{ ...blurEffectProps }}
    >
      <CardContent>
        <SearchResultHeader
          title={t('Title_Showing_X_Records', { length: rowItemList.length })}
          showTitle
          actionComponent={
            <>
              <ExportPopover
                sx={{ ml: 1 }}
                columns={getExportColumns(mergedColumns)}
                filename={exportFileName}
                getExportingDataHandler={getExportingDataHandler}
                totalCount={totalItemsCount}
                currentPageSize={pageSize}
                permissionCode={permissionCode}
              />
              <ColumnSettingPopover items={mergedColumns} onUpdateItems={onUpdateItemsHandler} objectType={columnSettingObjectType} />
            </>
          }
        />
        {tableContent}
      </CardContent>
    </Card>
  );
};

export default CommonSearchResult;
