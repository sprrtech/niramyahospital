import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: `${apiConfig.PORTAL_API_URL}`,
});

export const getPayrollRecords = async (searchPayload, abortController) => {
  try {
    const response = await axiosInstance.post('/Payroll/Search', searchPayload, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error fetching payroll records');
  }
};

export const addNewPayroll = async (payload) => {
  try {
    const response = await axiosInstance.post('/Payroll/Add', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error adding new payroll');
  }
};

export const updatePayroll = async (payload) => {
  try {
    const response = await axiosInstance.post('/Payroll/Update', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error updating payroll');
  }
};

export const deletePayrollByID = async (payrollID) => {
  try {
    const response = await axiosInstance.post('/Payroll/DeleteByID', {
      PayrollID: payrollID
    });
    return response.data;
  } catch (e) {
    throw new Error('Error deleting payroll by ID');
  }
};
