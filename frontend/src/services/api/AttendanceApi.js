import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: `${apiConfig.PORTAL_API_URL}`,
});

export const getAttendanceSheet = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/Attendance/GetAttendanceSheet', payload, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getAttendanceSheet');
  }
};

export const searchAttendance = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/Attendance/Search', payload, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error searchAttendance');
  }
};

export const recordAttendance = async (payload) => {
  try {
    const response = await axiosInstance.post('/Attendance/Insert', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error recordAttendance');
  }
};

export const bulkRecordAttendance = async (payload) => {
  try {
    const response = await axiosInstance.post('/Attendance/BulkInsert', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error bulkRecordAttendance');
  }
};

export const updateAttendance = async (payload) => {
  try {
    const response = await axiosInstance.post('/Attendance/Update', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error updateAttendance');
  }
};

export const deleteAttendanceByID = async (attendanceID) => {
  try {
    const response = await axiosInstance.post('/Attendance/DeleteByID', { AttendanceID: attendanceID });
    return response.data;
  } catch (e) {
    throw new Error('Error deleteAttendanceByID');
  }
};

export const getAttendanceSummary = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/Attendance/Summary', payload, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getAttendanceSummary');
  }
};
