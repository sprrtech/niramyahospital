import { combineReducers } from '@reduxjs/toolkit';
import globalDataReducer from '../slices/globalData-slice';
import authRedcer from '../slices/authSlice';

import roleSearchReducer from '../../pages/Role/store/slices/roleSearchSlice';
import userSearchReducer from '../../pages/User/store/slices/userSearchSlice';

const rootReducer = combineReducers({
  globalData: globalDataReducer,
  auth: authRedcer,
  roleSearch: roleSearchReducer,
  userSearch: userSearchReducer,
});
export default rootReducer;
