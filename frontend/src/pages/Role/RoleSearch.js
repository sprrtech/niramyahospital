import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Button, Link } from '@mui/material';
import PlusIcon from '@mui/icons-material/Add';
import { roleSearchActions, sliceName } from './store/slices/roleSearchSlice';
import { ObjectTypes } from '../../utils/constants/ObjectTypes.Constants';
import {
  doSearchStoreActionHandler,
  loadGridColumnSettingStoreActionHandler,
  loadSavedFilterStoreActionHandler
} from './store/actions/roleSearchActions';
import { SortDirection } from '../../utils/constants';
import toast from 'react-hot-toast';
import RoleApi from '../../services/api/RoleApi';
import SearchPage from '../../components/SearchPage/SearchPage';
import { useMemo } from 'react';
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import { PermissionCodes } from '../../components/Guards/PermissionGuard/PermissionGuard';

const columnMappingFormatter = {
  Action: ({ row }) => (
    <Link
      color="primary" component={RouterLink} to={`${row['RoleID']}/edit`} underline="none"
      sx={{ ml: 1 }} variant="subtitle2"
    >
      <ModeEditIcon fontSize="small" color="action" />
    </Link>
  )
};

const RoleSearch = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const breadcrumbsLinks = useMemo(() => [{ to: '/', text: t('Breadcrumb_Home') }, { text: t('Breadcrumb_Roles') }], [t]);

  const { tableInfo, filter } = useSelector((state) => state.roleSearch);

  const getExportingDataHandler = async (newPageSize) => {
    try {
      const searchParamData = {
        roleName: filter.RoleName ? filter.RoleName : null,
        active: filter.Active ? filter.Active : false,
        page: tableInfo.page + 1,
        pageSize: newPageSize,
        sortBy: SortDirection.combineSortBy(
          tableInfo.sortColumn,
          tableInfo.sortDirection
        ),
      };
      const data = await RoleApi.searchRoles(searchParamData);
      return data.Data;
    } catch (error) {
      toast.error('Something went wrong');
    }

    return [];
  };

  const onAddNewsHandler = () => navigate('/roles/add');
  const topRightSectionComponent = (
    <Button
      color="primary"
      size="small"
      startIcon={<PlusIcon fontSize="small" />}
      sx={{ ml: 1 }}
      variant="contained"
      onClick={onAddNewsHandler}
    >
      {t('Btn_AddNew')}
    </Button>
  );
  return (
    <SearchPage
      pageTitle={`${t('Tab_Title_AppName')} | ${t('Header_Role')}`}
      headerText={t('Header_Role')}
      breadcrumbsLinks={breadcrumbsLinks}
      topRightSectionComponent={topRightSectionComponent}
      filterSettingObjectType={ObjectTypes.SearchFilter_Role}
      savedFilterObjectType={ObjectTypes.RoleSearchUserFilter}
      reduxSliceName={sliceName}
      reduxSearchActions={roleSearchActions}
      doSearchStoreActionHandler={doSearchStoreActionHandler}
      loadGridColumnSettingStoreActionHandler={loadGridColumnSettingStoreActionHandler}
      loadSavedFilterStoreActionHandler={loadSavedFilterStoreActionHandler}
      getExportingDataHandler={getExportingDataHandler}
      columnSettingObjectType={ObjectTypes.RoleSearchGrid}
      columnMappingFormatter={columnMappingFormatter}
      exportFilename="Role_List_Exported"
      permissionCode={PermissionCodes.Role}
    />

  );
};

export default RoleSearch;
