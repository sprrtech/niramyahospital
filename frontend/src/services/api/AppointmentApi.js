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

export const bookOPDAppointment = async (payload) => {
  try {
    const response = await axiosInstance.post('/appointment/BookOPD', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error getPatientByMobileOrPatientID');
  }
};

export const checkIsValidAppointment = async (payload) => {
  try {
    const response = await axiosInstance.post('/appointment/CheckValidAppointment', payload);
    console.log('response', response);
    return response.data;
  } catch (e) {
    throw new Error('Error checkIsValidAppointment');
  }
};

export const registerIPD = async (payload) => {
  try {
    const response = await axiosInstance.post('/appointment/RegisterIPD', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error RegisterIPD');
  }
};

export const getAppointmentSlipByAppointmentID = async (appointmentID, abortController) => {
  try {
    const response = await axiosInstance.get(`/Appointments/Slip?appointmentID=${appointmentID}`, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getPatientByMobileOrPatientID');
  }
};

export const getIPDSlipByAppointmentID = async (ipdRegistrationNumber, abortController) => {
  try {
    const response = await axiosInstance.get(`/ipd/Slip?ipdRegistrationNumber=${ipdRegistrationNumber}`, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getIPDSlipByAppointmentID');
  }
};

export const updateAppointmentByAppointmentID = async (payload) => {
  try {
    const response = await axiosInstance.post('/Appointments/Update', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error getPatientByMobileOrPatientID');
  }
};

export const updateAppointmentGeneralInfoByAppointmentID = async (payload) => {
  try {
    const response = await axiosInstance.post('/Appointments/Info/Update', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error updateAppointmentGeneralInfoByAppointmentID');
  }
};

export const getAppointmentByDoctorID = async (searchPayload, abortController) => {
  try {
    const response = await axiosInstance.post('/Appointments/By/Doctor', searchPayload, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getAppointmentByDoctorID');
  }
};

export const getAppointmentsByPatientID = async (searchTerm, abortController) => {
  try {
    const response = await axiosInstance.get(`/Appointments/By/Patient${searchTerm}`, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getPatientByMobileOrPatientID');
  }
};

export const getAppointmentsAll = async (searchPayload, abortController) => {
  try {
    const response = await axiosInstance.post('/Appointments/All', searchPayload, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getAppointmentsAll');
  }
};

export const getAppointmentForLab = async (searchPayload, abortController) => {
  try {
    const response = await axiosInstance.post('/Appointments/For/Lab', searchPayload, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error get appiintment for lab');
  }
};
