import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: apiConfig.PORTAL_API_URL,
  addToken: false,
});

const login = async ({ username, password }) => {
  if (!username || !password) {
    throw new Error('Please check your username and password');
  }

  try {
    const response = await axiosInstance.post('/Auth/Authenticate', {
      Username: username,
      Password: password,
    });

    // const { AccessToken, UserObjects, User, Tenants, Permissions, CustomPermissions } = response.data;
    const accessToken = response.data.token;

    return {
      accessToken,
    };
  } catch (e) {
    throw new Error('Please check your username and password');
  }
};

const AuthApi = {
  login
};

export default AuthApi;
