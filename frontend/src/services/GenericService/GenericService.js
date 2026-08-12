import autoCompleteApi from '../api/AutoCompleteApi';

export const listNames = {
  Doctors: 'Doctors',
  Departments: 'Departments'
};

export const searchTypes = {
  Doctors: 'Doctors',
  Departments: 'Departments'
};

/*
 * Param Factory for producing Param Values for mapping objects
 */

// const listEntryParamFactory = (listName, text) => (
//   {
//     ListName: listName,
//     ListDisplayValue: text,
//   });

const filterParamsFactory = {
  [searchTypes.Doctors]: (text) => ({ Name: text, }),
  [searchTypes.Departments]: (text) => ({ Name: text, }),
};

const dataSourceFetcherFactory = {
  [searchTypes.Doctors]: autoCompleteApi.searchDoctorsForAutoComplete,
  [searchTypes.Departments]: autoCompleteApi.searchDepartmentsForAutoComplete,
};

const defaultTransformer = (data) => (data ? data.Data.map((x) => ({ id: x.ID, text: x.Text })) : []);

// dataSourceTransformationFactory: This is to transform each item in the response of AutoComplete data
const dataSourceTransformationFactory = {
  [searchTypes.Doctors]: (data) => data.Data.map((x) => ({ id: x.DoctorID, text: x.Name })),
  [searchTypes.Departments]: (data) => data.Data.map((x) => ({ id: x.DepartmentID, text: x.DepartmentName })),
};

export const autoCompleteDataFetcher = async (
  // eslint-disable-next-line no-unused-vars
  [url = '',
    objectType,
    pageSize = 20,
    page = 1,
    text = '',
    extraFilter]
) => {
  let filterParams = {
    page,
    pageSize,
  };

  if (filterParamsFactory[objectType]) {
    filterParams = {
      ...filterParams,
      ...filterParamsFactory[objectType](text, extraFilter),
    };
  }

  const fetcher = dataSourceFetcherFactory[objectType];

  if (fetcher) {
    const data = await fetcher(filterParams);
    const transformer = dataSourceTransformationFactory[objectType] ?? defaultTransformer;
    return transformer(data) ?? [];
  }

  return [];
};
