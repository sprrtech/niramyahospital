import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseURL: `${apiConfig.PORTAL_API_URL}`,
});

export const getRoleList = async (abortController) => {
  try {
    const response = await axiosInstance.get('/roles/search/All', {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getRoleList');
  }
};

export const addNewRole = async (payload) => {
  try {
    const response = await axiosInstance.post('/roles/Insert', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error addNewRole');
  }
};

export const deleteRoleByRoleID = async (roleID) => {
  try {
    const response = await axiosInstance.post('/roles/DeleteByID', {
      RoleID: roleID
    });
    return response.data;
  } catch (e) {
    throw new Error('Error deleteRoleByRoleID');
  }
};

export const updateRole = async (payload) => {
  try {
    const response = await axiosInstance.post('/roles/Update', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error updateRole');
  }
};
