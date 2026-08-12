import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: `${apiConfig.PORTAL_API_URL}`,
});

export const getListSearch = async (testType, abortController) => {
  try {
    const response = await axiosInstance.get(`/List/All/${testType}`, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error get list search');
  }
};

export const getListEntriesByListID = async (listID) => {
  try {
    const response = await axiosInstance.get(`/ListEntry/By/ListID/${listID}`);
    return response.data;
  } catch (e) {
    throw new Error('Error getListEntriesByListID');
  }
};

export const insertList = async (payload) => {
  try {
    const response = await axiosInstance.post('/List/Insert', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error insertList');
  }
};

export const insertListEntry = async (payload) => {
  try {
    const response = await axiosInstance.post('/ListEntry/Insert', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error insertListEntry');
  }
};
