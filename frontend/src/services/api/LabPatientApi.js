import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: `${apiConfig.PORTAL_API_URL}`,
});

export const getLabPatientSearchAll = async (searchPayload, abortController) => {
  try {
    const response = await axiosInstance.post('/LabPatient/GetLabPatients', searchPayload, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getPatientSearchAll');
  }
};

export const getRadiologyPatientSearchAll = async (searchPayload, abortController) => {
  try {
    const response = await axiosInstance.post('/LabPatient/GetRadiologyPatients', searchPayload, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getPatientSearchAll');
  }
};

export const insertLabOnlyPatient = async (payload) => {
  try {
    const response = await axiosInstance.post('/LabPatient/Insert', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error insertList');
  }
};

export const createInternalLabPatient = async (payload) => {
  try {
    const response = await axiosInstance.post('/LabPatient/CreateInternal', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error CreateInternal');
  }
};

export const getInternalLabPatientByPatientID = async (payload) => {
  try {
    const response = await axiosInstance.post('/LabPatient/GetInternalByPatientID', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error getInternalLabPatientByPatientID');
  }
};
