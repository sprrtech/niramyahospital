import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: `${apiConfig.PORTAL_API_URL}`,
});

export const getAllOutPatientLabTests = async (searchPayload, abortController) => {
  try {
    const response = await axiosInstance.post('/Payroll/Search', searchPayload, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error fetching getAllOutPatientLabTests');
  }
};

export const addNewLabTestRecord = async (payload) => {
  try {
    const response = await axiosInstance.post('/Payroll/Add', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error adding new addNewLabTestRecord');
  }
};

export const updateLabTestRecord = async (payload) => {
  try {
    const response = await axiosInstance.post('/Payroll/Update', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error updating updateLabTestRecord');
  }
};
