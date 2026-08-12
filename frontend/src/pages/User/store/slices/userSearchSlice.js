import { SortDirection } from '../../../../utils/constants';
import { createSearchPageSlice } from '../../../Generic/SearchPage/slice/searchPageSlice';

const initialFilterState = {
  FirstName: '',
  LastName: '',
  Email: '',
  Role: null,
  Country: null,
  Region: null,
  Location: null,
  BusinessLine: null,
};

export const filterFields = {
  FirstName: 'FirstName',
  LastName: 'LastName',
  Email: 'Email',
  Role: 'Role',
  Country: 'Country',
  Region: 'Region',
  Location: 'Location',
  BusinessLine: 'BusinessLine'
};

const initialPageState = {
  page: 0,
  pageSize: 100,
  sortColumn: 'FirstName',
  sortDirection: SortDirection.Asc,
};

export const sliceName = 'userSearch';

const userSearchSlice = createSearchPageSlice({
  sliceName,
  filterFields,
  initialFilterState,
  initialPageState
});

export const userSearchActions = userSearchSlice.actions;
export default userSearchSlice.reducer;
