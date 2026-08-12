import apiConfig from '../apiConfig';
import { getAxiosInstance } from '../../utils/axiosApi';
import axios from 'axios';

const axiosInstance = getAxiosInstance({
  baseUrl: apiConfig.PTPAPIUrl,
});

const searchProgram = async ({
  programName,
  organization,
  programProducts,
  method,
  testItem,
  active,
  page,
  pageSize,
  sortBy,
}) => {
  const queryParams = [];

  if (programName && programName.trim() !== '') {
    queryParams.push(`ProgramName=${encodeURIComponent(programName.trim())}`);
    queryParams.push('ProgramName=Contains');
  }

  if (organization) {
    queryParams.push(`OrganizationID=${organization?.id}`);
  }

  if (programProducts) {
    queryParams.push(`ProductID=${programProducts?.id}`);
  }

  if (method) {
    queryParams.push(`TestMethodID=${method?.id}`);
  }

  if (testItem) {
    queryParams.push(`TestMethodItemName=${testItem?.id}`);
  }

  if (active != null) {
    queryParams.push(`Active=${!!active}`);
  }

  if (page) {
    queryParams.push(`currentPage=${page}`);
  }

  if (pageSize) {
    queryParams.push(`pageSize=${pageSize}`);
  }

  if (sortBy) {
    queryParams.push(`sortBy=${sortBy}`);
  }

  try {
    const response = await axiosInstance.get(
      `/Program/Search/By?${queryParams.join('&')}`
    );

    return response.data;
  } catch (e) {
    if (!axios.isCancel(e)) {
      throw e;
    }
  }

  return {};
};

const searchProgramById = async (programId) => {
  try {
    const response = await axiosInstance.get(
      `/Program/Program/${programId}`
    );

    return response.data;
  } catch (e) {
    if (!axios.isCancel(e)) {
      throw e;
    }
  }

  return {};
};

const insertProgram = async (requestPayload) => {
  try {
    const response = await axiosInstance.post(
      'Program/Insert',
      requestPayload
    );

    return response.data;
  } catch (e) {
    if (!axios.isCancel(e)) {
      throw e;
    }
  }

  return {};
};

const updateProgram = async ({
  ProgramID,
  ProgramName,
  OrganizationID,
  BusinessLineListEntryID,
  FrequencyPerYear,
  AutoImport,
  Comments,
  Active,
  Flags,
  ProductIDs,
  IsParameterBase
}) => {
  try {
    const response = await axiosInstance.post('Program/Update', {
      ProgramID,
      ProgramName,
      OrganizationID,
      BusinessLineListEntryID,
      FrequencyPerYear,
      AutoImport,
      Comments,
      Active,
      Flags,
      ProductIDs,
      IsParameterBase
    });

    return response.data;
  } catch (e) {
    if (!axios.isCancel(e)) {
      throw e;
    }
  }

  return {};
};

const searchTestMethod = async (methodName, productIds, page, pageSize) => {
  const queryParams = [];

  if (methodName && methodName.trim() !== '') {
    queryParams.push(`methodName=${encodeURIComponent(methodName.trim())}`);
    queryParams.push('methodName=Contains');
  }

  if (Array.isArray(productIds) && productIds.length > 0) {
    queryParams.push(`productIds=${productIds.join(',')}`);
  }

  if (page) {
    queryParams.push(`currentPage=${page}`);
  }

  if (pageSize) {
    queryParams.push(`pageSize=${pageSize}`);
  }

  try {
    const response = await axiosInstance.get(
      `/TestMethod/AutoComplete?${queryParams.join('&')}`
    );

    return response.data;
  } catch (e) {
    if (!axios.isCancel(e)) {
      throw e;
    }
  }

  return {};
};

const searchElementByMethod = async (testMethodID, page, pageSize, sortBy) => {
  const queryParams = [];

  if (testMethodID) {
    queryParams.push(`TestMethodID=${testMethodID}`);
  }

  if (page) {
    queryParams.push(`currentPage=${page}`);
  }

  if (pageSize) {
    queryParams.push(`pageSize=${pageSize}`);
  }

  if (sortBy) {
    queryParams.push(`sortBy=${sortBy}`);
  }

  try {
    const response = await axiosInstance.get(
      `/TestMethodElement/Search/By/?${queryParams.join('&')}`
    );

    return response.data;
  } catch (e) {
    if (!axios.isCancel(e)) {
      throw e;
    }
  }

  return {};
};

const searchProgramParameterByProgramID = async (programId) => {
  try {
    const response = await axiosInstance.get(
      `/ProgramParameter/ProgramID/${programId}`
    );

    return response.data;
  } catch (e) {
    if (!axios.isCancel(e)) {
      throw e;
    }
  }

  return {};
};

const saveProgramParameter = async ({
  ProgramID,
  UpdateNAList,
  DeleteReason,
  ProgramParameters,
}) => {
  try {
    const response = await axiosInstance.post('ProgramParameter/Save', {
      ProgramID,
      UpdateNAList,
      DeleteReason,
      ProgramParameters
    });

    return response.data;
  } catch (error) {
    throw new Error('Error update program parameter');
  }
};

const programApi = {
  searchProgram,
  searchProgramById,
  insertProgram,
  updateProgram,
  searchTestMethod,
  searchElementByMethod,
  saveProgramParameter,
  searchProgramParameterByProgramID
};

export default programApi;
