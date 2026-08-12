import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: `${apiConfig.PORTAL_API_URL}`,
});

export const getDepartmentList = async (abortController) => {
  try {
    const response = await axiosInstance.get('/departments/search/All', {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getDepartmentList');
  }
};

export const addNewDepartment = async (payload) => {
  try {
    const response = await axiosInstance.post('/departments/Insert', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error addNewDepartment');
  }
};

export const deleteDepartmentByDepartmentID = async (departmentID) => {
  try {
    const response = await axiosInstance.post('/Department/DeleteByID', {
      DepartmentID: departmentID
    });
    return response.data;
  } catch (e) {
    throw new Error('Error deleteDepartmentByDepartmentID');
  }
};

export const updateDepartment = async (payload) => {
  try {
    const response = await axiosInstance.post('/Department/Update', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error updateDepartment');
  }
};
