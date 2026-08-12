import { useFormikContext } from 'formik';
import { useTranslation } from 'react-i18next';

import { Grid } from '@mui/material';
/// import CheckBoxIcon from '@mui/icons-material/CheckBox';
// import DeleteIcon from '@mui/icons-material/Delete';
import PermDataSettingIcon from '@mui/icons-material/PermDataSetting';

import WidgetCard from '../../../../components/Cards/WidgetCard/WidgetCard';
import FormikRemoteDataAutoComplete from '../../../../components/AutoComplete/CustomAutoComplete/FormikRemoteDataAutoComplete';
import {
  searchTypes,
  autoCompleteDataFetcher,
} from '../../../../services/GenericService/GenericService';
import { useMemo } from 'react';

const UserRoleAndAccessForm = () => {
  const { errors, values, touched, handleBlur, setFieldValue } = useFormikContext();
  const { t } = useTranslation();

  const locationItemFilter = useMemo(() => {
    const locationFilter = {};

    if (Array.isArray(values.countries)) {
      locationFilter.countryCodes = values.countries.map((x) => x.id);
    }

    if (Array.isArray(values.regions)) {
      locationFilter.regionCodes = values.regions.map((x) => x.id);
    }

    return locationFilter;
  }, [values.countries, values.regions]);

  const regionItemFilter = useMemo(() => {
    const locationFilter = {};

    if (Array.isArray(values.countries)) {
      locationFilter.countryCodes = values.countries.map((x) => x.id);
    }

    return locationFilter;
  }, [values.countries]);

  const userRoleAndAccessContent = (
    <Grid container spacing={2} padding={1}>
      <Grid item xs={12} sm={6} md={4}>
        <FormikRemoteDataAutoComplete
          label={t('Label_Roles')}
          placeholder={t('Placeholder_Selectanoption')}
          objectType={searchTypes.Role}
          serverFilter
          fetcher={autoCompleteDataFetcher}
          required
          multiple
          name="role"
          onBlur={handleBlur}
          selectedItem={values.role}
          error={Boolean(touched.role && errors.role)}
          helperText={touched.role && errors.role}
          setFieldValue={setFieldValue}
        />
      </Grid>

      <Grid item xs={12} sm={6} md={4}>
        <FormikRemoteDataAutoComplete
          label={t('Label_Countries')}
          placeholder={t('Placeholder_Selectanoption')}
          objectType={searchTypes.Country}
          serverFilter
          fetcher={autoCompleteDataFetcher}
          multiple
          name="countries"
          onBlur={handleBlur}
          selectedItem={values.countries}
          setFieldValue={setFieldValue}
        />
      </Grid>

      <Grid item xs={12} sm={6} md={4}>
        <FormikRemoteDataAutoComplete
          label={t('Label_Regions')}
          placeholder={t('Placeholder_Selectanoption')}
          objectType={searchTypes.Region}
          serverFilter
          fetcher={autoCompleteDataFetcher}
          multiple
          name="regions"
          onBlur={handleBlur}
          selectedItem={values.regions}
          setFieldValue={setFieldValue}
          parameter={regionItemFilter}
        />
      </Grid>

      <Grid item xs={12} sm={6} md={4}>
        <FormikRemoteDataAutoComplete
          label={t('Label_Locations')}
          placeholder={t('Placeholder_Selectanoption')}
          objectType={searchTypes.Location}
          serverFilter
          fetcher={autoCompleteDataFetcher}
          multiple
          name="locations"
          onBlur={handleBlur}
          selectedItem={values.locations}
          setFieldValue={setFieldValue}
          parameter={locationItemFilter}
        />
      </Grid>
      <Grid item xs={12} sm={6} md={4}>
        <FormikRemoteDataAutoComplete
          label={t('Label_BusinessLines')}
          placeholder={t('Placeholder_Selectanoption')}
          objectType={searchTypes.BusinessLineListEntry}
          serverFilter
          fetcher={autoCompleteDataFetcher}
          multiple
          name="businessLines"
          onBlur={handleBlur}
          selectedItem={values.businessLines}
          setFieldValue={setFieldValue}
        />
      </Grid>
    </Grid>
  );
  // - Form Content -

  return (
    <WidgetCard
      title={t('Header_RoleAndAccess')}
      icon={<PermDataSettingIcon color="action" />}
      body={userRoleAndAccessContent}
    />
  );
};

export default UserRoleAndAccessForm;
