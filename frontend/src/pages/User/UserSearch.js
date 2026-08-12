import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';

import { Button, Link } from '@mui/material';
import PlusIcon from '@mui/icons-material/Add';
import ModeEditIcon from '@mui/icons-material/ModeEdit';

import { ObjectTypes, SortDirection } from '../../utils/constants';
import UserApi from '../../services/api/UserApi';
import SearchPage from '../../components/SearchPage/SearchPage';
import { userSearchActions, sliceName } from './store/slices/userSearchSlice';
import {
  doSearchStoreActionHandler,
  loadGridColumnSettingStoreActionHandler,
  loadSavedFilterStoreActionHandler
} from './store/actions/userSearchActions';
import { PermissionCodes } from '../../components/Guards/PermissionGuard/PermissionGuard';

const columnMappingFormatter = {
  Action: ({ row }) => (
    <Link
      color="primary" component={RouterLink} to={`${row['UserID']}/edit`} underline="none"
      sx={{ ml: 1 }} variant="subtitle2"
    >
      <ModeEditIcon fontSize="small" color="action" />
    </Link>
  )
};

const UserSearch = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { filter, tableInfo } = useSelector((state) => state.userSearch);

  const breadcrumbsLinks = useMemo(() => [{ to: '/', text: t('Breadcrumb_Home') }, { text: t('Breadcrumb_Users') }], [t]);

  const handleAddNewAction = () => {
    navigate('/users/add');
  };

  const getExportingDataHandler = async (newPageSize) => {
    try {
      const searchParamData = {
        firstName: filter.FirstName,
        lastName: filter.LastName,
        email: filter.Email,
        roleID: filter.Role?.id,
        countryCode: filter.Country?.id,
        regionId: filter.Region?.id,
        locationId: filter.Location?.id,
        businessLineId: filter.BusinessLine?.id,
        page: tableInfo.page + 1,
        pageSize: newPageSize,
        sortBy: SortDirection.combineSortBy(
          tableInfo.sortColumn,
          tableInfo.sortDirection
        ),
      };
      const data = await UserApi.searchUser(searchParamData);
      return data.Data;
    } catch (error) {
      toast.error('Something went wrong');
    }

    return [];
  };

  const topRightSectionComponent = (
    <Button
      color="primary"
      size="small"
      startIcon={<PlusIcon fontSize="small" />}
      sx={{ ml: 1 }}
      variant="contained"
      onClick={handleAddNewAction}
    >
      {t('Btn_AddNew')}
    </Button>);

  return (
    <SearchPage
      pageTitle={t('Tooltip_User')}
      headerText={t('Header_User')}
      breadcrumbsLinks={breadcrumbsLinks}
      topRightSectionComponent={topRightSectionComponent}
      filterSettingObjectType={ObjectTypes.SearchFilter_User}
      savedFilterObjectType={ObjectTypes.UserSearchUserFilter}
      reduxSliceName={sliceName}
      reduxSearchActions={userSearchActions}
      doSearchStoreActionHandler={doSearchStoreActionHandler}
      loadGridColumnSettingStoreActionHandler={loadGridColumnSettingStoreActionHandler}
      loadSavedFilterStoreActionHandler={loadSavedFilterStoreActionHandler}
      getExportingDataHandler={getExportingDataHandler}
      columnSettingObjectType={ObjectTypes.UserSearchGrid}
      columnMappingFormatter={columnMappingFormatter}
      permissionCode={PermissionCodes.User}
      exportFilename="Users_List_Exported"
    />
  );
};

export default UserSearch;
