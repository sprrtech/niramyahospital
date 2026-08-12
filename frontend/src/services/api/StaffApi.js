import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: `${apiConfig.PORTAL_API_URL}`,
});

export const getStaffRecords = async (searchPayload, abortController) => {
  try {
    const response = await axiosInstance.post('/Staff/Search', searchPayload, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getStaffRecords');
  }
};

export const addNewStaff = async (payload) => {
  try {
    const response = await axiosInstance.post('/Staff/Insert', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error addNewStaff');
  }
};

export const updateStaff = async (payload) => {
  try {
    const response = await axiosInstance.post('/Staff/Update', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error updateStaff');
  }
};

export const getStaffByStaffID = async (staffID) => {
  try {
    const response = await axiosInstance.post(`/Staff/GetByID/${staffID}`);
    return response.data;
  } catch (e) {
    throw new Error('Error getStaffByStaffID');
  }
};
