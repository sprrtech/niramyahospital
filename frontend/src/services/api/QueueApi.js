import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: `${apiConfig.PORTAL_API_URL}`,
});

export const getTodayQueue = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/Queue/Today', payload, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getTodayQueue');
  }
};

export const getQueueStats = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/Queue/Stats', payload, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getQueueStats');
  }
};

export const updateQueueStatus = async (payload) => {
  try {
    const response = await axiosInstance.post('/Queue/UpdateStatus', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error updateQueueStatus');
  }
};

export const bulkUpdateQueueStatus = async (payload) => {
  try {
    const response = await axiosInstance.post('/Queue/BulkUpdateStatus', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error bulkUpdateQueueStatus');
  }
};

export const callNextInQueue = async (payload) => {
  try {
    const response = await axiosInstance.post('/Queue/CallNext', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error callNextInQueue');
  }
};

export const reorderQueue = async (payload) => {
  try {
    const response = await axiosInstance.post('/Queue/ReorderQueue', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error reorderQueue');
  }
};
