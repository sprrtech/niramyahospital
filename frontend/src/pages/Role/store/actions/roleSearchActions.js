import RoleApi from '../../../../services/api/RoleApi';
import { ObjectTypes } from '../../../../utils/constants';
import { doSearchStoreAction, loadGridColumnSettingStoreAction, loadSavedFilterStoreAction } from '../../../Generic/SearchPage/action/searchPageActions';
import { roleSearchActions as searchPageSliceActions } from '../slices/roleSearchSlice';

const getStateSliceForSearchPage = (state) => state.roleSearch;
export const loadGridColumnSettingStoreActionHandler = () => async (dispatch, getState) => loadGridColumnSettingStoreAction({
  dispatch,
  getState,
  searchPageSliceActions,
  getStateSliceForSearchPage,
  objectTypeGridColumns: ObjectTypes.RoleSearchGrid
});

export const loadSavedFilterStoreActionHandler = () => async (dispatch, getState) => loadSavedFilterStoreAction({ dispatch, getState, searchPageSliceActions, getStateSliceForSearchPage, objectTypeForSaveUserFilter: ObjectTypes.RoleSearchUserFilter });

export const doSearchStoreActionHandler = () => async (dispatch, getState) => {
  const searchParamBuilder = (filter) => ({
    roleName: filter.RoleName,
    active: filter.Active || false
  });

  await doSearchStoreAction({
    dispatch,
    getState,
    searchPageSliceActions,
    getStateSliceForSearchPage,
    searchParamBuilder,
    searchWithPaginationApi: RoleApi.searchRoles,
    postResultsProcessHandler: null
  });
};
