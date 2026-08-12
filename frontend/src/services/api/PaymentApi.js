import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: `${apiConfig.PORTAL_API_URL}`,
});

export const getPaymentRecords = async (searchPayload, abortController) => {
  try {
    const response = await axiosInstance.post('/Payment/Search', searchPayload, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getPaymentRecords');
  }
};

export const addNewPayment = async (payload) => {
  try {
    const response = await axiosInstance.post('/payment/Add', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error addNewPayment');
  }
};

export const addNewPaymentForTest = async (payload) => {
  try {
    const response = await axiosInstance.post('/payment/addForTest', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error addNewPayment');
  }
};

export const deleteDoctorByDoctorID = async (doctorID) => {
  try {
    const response = await axiosInstance.post('/Doctor/DeleteByID', {
      DoctorID: doctorID
    });
    return response.data;
  } catch (e) {
    throw new Error('Error deleteDoctorByDoctorID');
  }
};
