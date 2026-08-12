import UserApi from '../../../../services/api/UserApi';
import { userSearchActions as searchPageSliceActions } from '../slices/userSearchSlice';
import { ObjectTypes } from '../../../../utils/constants';
import { doSearchStoreAction, loadGridColumnSettingStoreAction, loadSavedFilterStoreAction } from '../../../Generic/SearchPage/action/searchPageActions';

const getStateSliceForSearchPage = (state) => state.userSearch;

export const loadGridColumnSettingStoreActionHandler = () => async (dispatch, getState) => loadGridColumnSettingStoreAction({
  dispatch,
  getState,
  searchPageSliceActions,
  getStateSliceForSearchPage,
  objectTypeGridColumns: ObjectTypes.UserSearchGrid
});

export const loadSavedFilterStoreActionHandler = () => async (dispatch, getState) => loadSavedFilterStoreAction({ dispatch, getState, searchPageSliceActions, getStateSliceForSearchPage, objectTypeForSaveUserFilter: ObjectTypes.UserSearchUserFilter });

export const doSearchStoreActionHandler = () => async (dispatch, getState) => {
  const searchParamBuilder = (filter) => ({
    firstName: filter?.FirstName ?? '',
    lastName: filter?.LastName ?? '',
    email: filter?.Email ?? '',
    roleID: filter?.Role?.id ?? null,
    countryCode: filter?.Country?.id ?? null,
    regionId: filter?.Region?.id ?? null,
    locationId: filter?.Location?.id ?? null,
    businessLineId: filter?.BusinessLine?.id ?? null,
  });
  await doSearchStoreAction({
    dispatch,
    getState,
    searchPageSliceActions,
    getStateSliceForSearchPage,
    searchParamBuilder,
    searchWithPaginationApi: UserApi.searchUser,
    postResultsProcessHandler: null
  });
};
