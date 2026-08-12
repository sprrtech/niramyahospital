import { createContext, useEffect, useReducer } from 'react';
import { parseJwt } from '../utils/jwt';
import PropTypes from 'prop-types';

import { useDispatch } from 'react-redux';
import { authActions } from '../store/slices/authSlice';
import AuthApi from '../services/api/AuthApi';

const initialState = {
  isAuthenticated: false,
  isInitialized: false,
  token: '',
  user: null,
  username: '',
  roleClaims: null,
  assignedClients: null,
  assignedDivisions: null,
  assignedLocations: null,
  assignedSourceSystems: null,
  assignedProjects: null,
};

const extractUserObjects = (userObjects) => {
  const userObjs = {
    assignedDivisions: [],
    assignedClients: [],
    assignedLocations: [],
    assignedSourceSystems: [],
    assignedProjects: [],
  };

  if (!Array.isArray(userObjects) || userObjects.length === 0) {
    return userObjs;
  }

  const getConfigData = (objectType) => {
    const configData = userObjects.find((x) => x.ObjectType === objectType);
    if (configData && configData.ObjectData) {
      return JSON.parse(configData.ObjectData);
    }

    return null;
  };

  userObjs.assignedDivisions = getConfigData('AssignedDivisions') || [];
  userObjs.assignedClients = getConfigData('AssignedClients') || [];
  userObjs.assignedLocations = getConfigData('AssignedLocations') || [];
  userObjs.assignedSourceSystems = getConfigData('AssignedSourceSystems') || [];
  userObjs.assignedProjects = getConfigData('AssignedProjects') || [];
  return userObjs;
};

const handlers = {
  INITIALIZE: (state, action) => {
    const { isAuthenticated, user, roleClaims, token, userObjects } = action.payload;
    const {
      assignedDivisions,
      assignedClients,
      assignedLocations,
      assignedSourceSystems,
      assignedProjects,
    } = extractUserObjects(userObjects);

    const { uname: username } = parseJwt(token) || {};
    return {
      ...state,
      isAuthenticated,
      isInitialized: true,
      user,
      token,
      username,
      roleClaims,
      assignedDivisions,
      assignedClients,
      assignedLocations,
      assignedSourceSystems,
      assignedProjects,
    };
  },
  LOGIN: (state, action) => {
    const { user, token, roleClaims, userObjects } = action.payload;
    const { uname: username } = parseJwt(token) || {};
    const {
      assignedDivisions,
      assignedClients,
      assignedLocations,
      assignedSourceSystems,
      assignedProjects,
    } = extractUserObjects(userObjects);
    return {
      ...state,
      isAuthenticated: true,
      user,
      token,
      username,
      roleClaims,
      assignedDivisions,
      assignedClients,
      assignedLocations,
      assignedSourceSystems,
      assignedProjects,
    };
  },
  LOGOUT: (state) => ({
    ...state,
    isAuthenticated: false,
    user: null,
    token: null,
    userName: null,
    roleClaims: null,
    assignedClients: null,
    assignedDivisions: null,
    assignedLocations: null,
    assignedSourceSystems: null,
    assignedProjects: null,
  }),
};

// eslint-disable-next-line no-confusing-arrow
const reducer = (state, action) =>
  handlers[action.type] ? handlers[action.type](state, action) : state;

const AuthContext = createContext({
  ...initialState,
  login: () => Promise.resolve(),
  logout: () => Promise.resolve(),
  getUserDateTimeFormats: () => {},
});

const calculateRemainingTime = (expirationTime) => {
  const currentTime = new Date().getTime();
  const adjExpirationTime = new Date(expirationTime).getTime();
  const remainingDuration = adjExpirationTime - currentTime;
  return remainingDuration || 0;
};

const retrieveStoredToken = () => {
  const storedToken = localStorage.getItem('accessToken');
  const storedExpirationDate = localStorage.getItem('expirationTime');

  const remainingTime = calculateRemainingTime(+storedExpirationDate);

  if (remainingTime <= 10000) {
    // 10 s
    localStorage.removeItem('token');
    localStorage.removeItem('expirationTime');
    return null;
  }

  return {
    token: storedToken,
    duration: remainingTime,
  };
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const { isAuthenticated } = state;

  const reduxDispatch = useDispatch();

  const getUserDateTimeFormatsHandler = () => {
    if (state.user) {
      return {
        dateFormat: state.user.DateFormat,
        dateTimeFormat: state.user.DateTimeFormat,
      };
    }
    return {
      dateFormat: 'MM/dd/yyyy',
      dateTimeFormat: 'MM/dd/yyyy',
    };
  };

  const dispatchAuthData = () => {
    const { dateFormat, dateTimeFormat } = getUserDateTimeFormatsHandler();

    reduxDispatch(
      authActions.updateAuthData({
        ...state,
        dateFormat,
        dateTimeFormat,
      })
    );
  };

  useEffect(() => {
    const initialize = async () => {
      try {
        const tokenData = retrieveStoredToken();

        if (tokenData && tokenData.token) {
          const loginUserData = await AuthApi.me(tokenData.token);

          dispatch({
            type: 'INITIALIZE',
            payload: {
              isAuthenticated: true,
              user: loginUserData.User,
              roleClaims: loginUserData.RoleClaims,
              token: tokenData.token,
              userObjects: loginUserData.UserObjects,
            },
          });
        } else {
          dispatch({
            type: 'INITIALIZE',
            payload: {
              isAuthenticated: false,
              user: null,
              roleClaims: null,
            },
          });
        }
      } catch (err) {
        dispatch({
          type: 'INITIALIZE',
          payload: {
            isAuthenticated: false,
            user: null,
            roleClaims: null,
          },
        });
      }
    };

    initialize();
  }, []);

  useEffect(() => {
    dispatchAuthData();
  }, [isAuthenticated]);

  const loginHandler = async (username, password) => {
    const { accessToken, userData } = await AuthApi.login({
      username,
      password,
    });

    const { exp } = parseJwt(accessToken);

    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('expirationTime', exp * 1000);

    dispatch({
      type: 'LOGIN',
      payload: {
        user: userData.User,
        roleClaims: userData.RoleClaims,
        token: accessToken,
        userObjects: userData.UserObjects,
      },
    });
  };

  const logoutHandler = async () => {
    reduxDispatch({ type: 'store/reset' });
    localStorage.removeItem('accessToken');
    localStorage.removeItem('expirationTime');
    dispatch({ type: 'LOGOUT' });
  };

  const contextValue = {
    ...state,
    login: loginHandler,
    logout: logoutHandler,
    getUserDateTimeFormats: getUserDateTimeFormatsHandler,
  };

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default AuthContext;
