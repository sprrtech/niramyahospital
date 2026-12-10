import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';

const axiosInstance = getAxiosInstance({
  baseUrl: `${apiConfig.PORTAL_API_URL}`,
});

export const getDashboardData = async (abortController) => {
  try {
    const response = await axiosInstance.get('/masterdata/dashboard', {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getDashboardData');
  }
};

// Monthly OPD / IPD / revenue, gender split, top departments, emergency count.
// year: number to show Jan–Dec of that year; omit for the last 13 months.
export const getDashboardCharts = async (year, abortController) => {
  try {
    const response = await axiosInstance.get('/masterdata/dashboard/charts', {
      params: year ? { year } : {},
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getDashboardCharts');
  }
};

export const getLinkTableData = async (payload, abortController) => {
  const { Source,
    SourceID,
    Target } = payload;
  try {
    const response = await axiosInstance.post('/masterdata/GetLinkTableData', {
      Source,
      SourceID,
      Target
    }, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getDashboardData');
  }
};

export const getAllMasterData = async ({ MDType }, abortController) => {
  try {
    const response = await axiosInstance.post('/masterdata/getAllMasterData', {
      MDType,
    }, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getDepartmentList');
  }
};

export const getMasterDataItemByMDID = async ({ MDID }, abortController) => {
  try {
    const response = await axiosInstance.post('/masterdata/GetMasterDataItemByMDID', {
      MDID,
    }, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getDepartmentList');
  }
};

export const insertMasterData = async (payload) => {
  try {
    const response = await axiosInstance.post('/masterdata/InsertMasterData', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error insertList');
  }
};

export const updateMasterData = async (payload) => {
  try {
    const response = await axiosInstance.post('/masterdata/updateMasterData', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error insertList');
  }
};

export const insertMasterDataItem = async (payload) => {
  try {
    const response = await axiosInstance.post('/masterdata/InsertMasterDataItem', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error insertList');
  }
};

export const addMoreQuantityToMasterDataItem = async (payload) => {
  try {
    const response = await axiosInstance.post('/masterdata/AddMoreQuantityToMasterDataItem', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error insertList');
  }
};

export const addReturnEntryForMasterDataItem = async (payload) => {
  try {
    const response = await axiosInstance.post('/masterdata/AddReturnEntryForMasterDataItem', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error addReturnEntryForMasterDataItem');
  }
};

export const addOutEntryForMasterDataItem = async (payload) => {
  try {
    const response = await axiosInstance.post('/masterdata/AddOutEntryForMasterDataItem', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error addOutEntryForMasterDataItem');
  }
};

export const updateMasterDataItem = async (payload) => {
  try {
    const response = await axiosInstance.post('/masterdata/updateMasterDataItem', payload);
    return response.data;
  } catch (e) {
    throw new Error('Error insertList');
  }
};

export const getAuditRecordByRecordID = async ({ recordID }, abortController) => {
  try {
    const response = await axiosInstance.post('/masterdata/GetAuditRecordByRecordID', {
      RecordID: recordID,
    }, {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getDepartmentList');
  }
};

export const getAnyaliticalDataForAppointments = async (abortController) => {
  try {
    const response = await axiosInstance.get('/masterdata/getAnyaliticalDataForAppointments', {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getAnyaliticalDataForAppointments');
  }
};

export const getAnyaliticalDataForIPD = async (abortController) => {
  try {
    const response = await axiosInstance.get('/masterdata/getAnyaliticalDataForIPD', {
      signal: abortController?.signal
    });
    return response.data;
  } catch (e) {
    throw new Error('Error getAnyaliticalDataForIPD');
  }
};

// ─── Export APIs ─────────────────────────────────────────────────────────────

export const exportAppointments = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/export/appointments', payload, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error exportAppointments');
  }
};

export const exportPayments = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/export/payments', payload, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error exportPayments');
  }
};

export const exportPathology = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/export/pathology', payload, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error exportPathology');
  }
};

export const exportRadiology = async (payload, abortController) => {
  try {
    const response = await axiosInstance.post('/export/radiology', payload, {
      signal: abortController?.signal,
    });
    return response.data;
  } catch (e) {
    throw new Error('Error exportRadiology');
  }
};
