import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: `${apiConfig.PORTAL_API_URL}`,
});

export const getDoctorsList = async (abortController) => {
  try {
    const response = await axiosInstance.get('/Doctors/search/All', {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getDoctorsList');
  }
};

export const addNewDoctor = async (payload) => {
  try {
    const response = await axiosInstance.post('/Doctors/Insert', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error addNewDoctor');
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

export const updateDoctor = async (payload) => {
  try {
    const response = await axiosInstance.post('/Doctor/Update', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error deleteDoctorByDoctorID');
  }
};
