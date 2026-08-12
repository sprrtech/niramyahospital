import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: `${apiConfig.PORTAL_API_URL}`,
});

export const getStockRecords = async (searchPayload, abortController) => {
  try {
    const response = await axiosInstance.post('/Stock/Search', searchPayload, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getStockRecords');
  }
};

export const addNewStock = async (payload) => {
  try {
    const response = await axiosInstance.post('/Stock/Add', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error addNewStock');
  }
};

export const updateStock = async (payload) => {
  try {
    const response = await axiosInstance.post('/Stock/Update', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error updateStock');
  }
};

export const deleteStockByStockID = async (stockID) => {
  try {
    const response = await axiosInstance.post('/Stock/DeleteByID', {
      StockID: stockID
    });
    return response.data;
  } catch (e) {
    throw new Error('Error deleteStockByStockID');
  }
};
