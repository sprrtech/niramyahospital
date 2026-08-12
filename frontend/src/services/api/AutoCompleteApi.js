import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';
import { httpGet } from '../../utils/apiUtils';

const axiosInstance = getAxiosInstance({
  baseUrl: apiConfig.PORTAL_API_URL,
});

// axiosInstance.interceptors.request.use((config) => {
//   config.headers = {
//     Authorization: `Bearer ${getAccessToken()}`,
//     // 'Accept': 'application/json',
//   };

//   return config;
// });

const commonFetch = async (baseUrl, queryValueObj) => {
  try {
    return httpGet(axiosInstance, baseUrl, queryValueObj);
  } catch (error) {
    throw new Error('Error fetch for auto complete');
  }
};

const searchListEntryForAutoComplete = async ({
  ListName, ListDisplayValue, page, pageSize, sortBy,
}) => commonFetch(`/ListEntry/ListName/${encodeURIComponent(ListName.trim())}`, { ListDisplayValue, currentPage: page, pageSize, sortBy });

const searchDoctorsForAutoComplete = async ({
  Name = '', page = 1, pageSize = 99999, sortBy,
}) => commonFetch('/Masterdata/Doctors/AutoComplete', { Name, currentPage: page, pageSize, sortBy });

const searchDepartmentsForAutoComplete = async ({
  Name, page = 1, pageSize = 99999, sortBy,
}) => commonFetch('/Masterdata/Departments/AutoComplete', { Name, currentPage: page, pageSize, sortBy });

const commonApi = {
  searchListEntryForAutoComplete,
  searchDoctorsForAutoComplete,
  searchDepartmentsForAutoComplete
};

export default commonApi;
