import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: `${apiConfig.PORTAL_API_URL}`,
});

export const getPatientByMobileOrPatientID = async (searchTerm, abortController) => {
  try {
    const response = await axiosInstance.get(`/patients/search/${searchTerm}`, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getPatientByMobileOrPatientID');
  }
};

export const getPatientSearchAll = async (searchPayload, abortController) => {
  try {
    const response = await axiosInstance.post('/Patients/All', searchPayload, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getPatientSearchAll');
  }
};

export const dischargePatient = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/Patients/Discharge', payload, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error dischargePatient');
  }
};

export const addPatientTreatment = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/Patients/AddTreatment', payload, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error dischargePatient');
  }
};

export const getPatientSearchIPD = async (searchPayload, abortController) => {
  try {
    const response = await axiosInstance.get('/appointment/GetIPDPatients', {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getPatientSearchIPD');
  }
};

export const GetIPDPatientTreatmentSummaryByPatientID = async (patientID, abortController) => {
  try {
    const response = await axiosInstance.get(`/appointment/GetIPDPatientTreatmentSummary/${patientID}`, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error GetIPDPatientTreatmentSummaryByPatientID');
  }
};

export const registerPatient = async (payload) => {
  try {
    const response = await axiosInstance.post('/Patients/Registration', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error saving patient', e);
  }
};

export const updatePatientInfo = async (payload) => {
  try {
    const response = await axiosInstance.post('/Patients/Update', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error updatePatientInfo', e);
  }
};
