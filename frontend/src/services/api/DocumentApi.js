import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: `${apiConfig.PORTAL_API_URL}`,
});

export const getReportsByAppointmentID = async (appointmentID, abortController) => {
  try {
    const response = await axiosInstance.get(`/Report/GetReports/${appointmentID}`, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getReportsByAppointmentID');
  }
};

export const getReportsSearchBy = async (searchPayload, abortController) => {
  try {
    const response = await axiosInstance.post('/Report/Search/By', searchPayload, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getReportsByAppointmentID');
  }
};

export const uploadDocument = async (file, metadata, abortController) => {
  try {
    const formData = new FormData();
    formData.append('file', file); // 'file' is the key your backend expects
    Object.keys(metadata).forEach((_key) => {
      formData.append(_key, metadata[_key]);
    });

    const response = await axiosInstance.post('/Report/upload', formData, {
      signal: abortController?.signal,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error) {
    throw new Error('Error uploading file');
  }
};

export const uploadPhoto = async (file, metadata, abortController) => {
  try {
    const formData = new FormData();
    formData.append('file', file); // 'file' is the key your backend expects
    Object.keys(metadata).forEach((_key) => {
      formData.append(_key, metadata[_key]);
    });

    const response = await axiosInstance.post('/File/upload', formData, {
      signal: abortController?.signal,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error) {
    throw new Error('Error uploading file');
  }
};

export const downloadDocument = async (filename, abortController) => {
  try {
    const response = await axiosInstance.get(`/File/Download/${filename}`, {
      responseType: 'blob', // 👈 ensures binary data is handled correctly
      signal: abortController?.signal,
    });

    // Create a blob URL and download
    const blobUrl = window.URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();

    // Clean up
    link.remove();
    window.URL.revokeObjectURL(blobUrl);

    return true;
  } catch (error) {
    throw new Error('Error downloading file');
  }
};

export const getImageBlobUrl = async (filename, abortController) => {
  try {
    const response = await axiosInstance.get(`/File/Download/${filename}`, {
      responseType: 'blob',
      signal: abortController?.signal,
    });

    // Create a blob URL to use as image src
    const blobUrl = window.URL.createObjectURL(response.data);
    return blobUrl;
  } catch (error) {
    throw new Error('Error fetching image');
  }
};
