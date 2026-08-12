import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: `${apiConfig.PORTAL_API_URL}`,
});

export const getBloodBankAvailability = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/BloodBank/Availability', payload ?? {}, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getBloodBankAvailability');
  }
};

export const addBloodStock = async (payload) => {
  try {
    const response = await axiosInstance.post('/BloodBank/Stock/Add', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error addBloodStock');
  }
};

export const updateBloodStock = async (payload) => {
  try {
    const response = await axiosInstance.post('/BloodBank/Stock/Update', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error updateBloodStock');
  }
};

export const deleteBloodStock = async (payload) => {
  try {
    const response = await axiosInstance.post('/BloodBank/Stock/Delete', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error deleteBloodStock');
  }
};

export const searchBloodStock = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/BloodBank/Stock/Search', payload, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error searchBloodStock');
  }
};

export const assignBlood = async (payload) => {
  try {
    const response = await axiosInstance.post('/BloodBank/Assign', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error assignBlood');
  }
};

export const updateBloodAssignment = async (payload) => {
  try {
    const response = await axiosInstance.post('/BloodBank/Assignment/Update', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error updateBloodAssignment');
  }
};

export const deleteBloodAssignment = async (payload) => {
  try {
    const response = await axiosInstance.post('/BloodBank/Assignment/Delete', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error deleteBloodAssignment');
  }
};

export const searchBloodAssignments = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/BloodBank/Assignment/Search', payload, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error searchBloodAssignments');
  }
};

export const getBloodStockSummary = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/BloodBank/Summary/Stock', payload ?? {}, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getBloodStockSummary');
  }
};

export const getBloodAssignmentSummary = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/BloodBank/Summary/Assignments', payload ?? {}, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getBloodAssignmentSummary');
  }
};

export const getPatientBloodHistory = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/BloodBank/Summary/Patient', payload, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getPatientBloodHistory');
  }
};
