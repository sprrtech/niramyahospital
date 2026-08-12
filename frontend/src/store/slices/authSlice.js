import { createSlice } from '@reduxjs/toolkit';
import { parseJwt } from '../../utils/jwt';

const initialState = {
  isAuthenticated: false,
  user: null,
  username: ''
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {

    updateLoginUser(state, action) {
      const {
        isAuthenticated,
        user,
        token,
      } = action.payload;

      const { Username } = parseJwt(token) || {};

      state.isAuthenticated = isAuthenticated;
      state.user = user;
      state.username = Username;
    },
    logout(state) {
      state.isAuthenticated = false;
      state.user = null;
    },
    updateProfileInfo(state, action) {
      const { user } = action.payload;
      state.user = user;
    },
  },
});

export const authActions = authSlice.actions;
export default authSlice.reducer;
