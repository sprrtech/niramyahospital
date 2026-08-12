import * as Yup from 'yup';
import React from 'react';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Formik } from 'formik';
import toast from 'react-hot-toast';

import UserApi from '../../../../services/api/UserApi';

import { styled } from '@mui/system';
import { LoadingButton } from '@mui/lab';
import { Avatar, Box, Grid, Stack, Typography, TextField, InputAdornment, Autocomplete } from '@mui/material';
import AccountCircle from '@mui/icons-material/AccountCircle';
import EmailIcon from '@mui/icons-material/Email';
import DateRangeIcon from '@mui/icons-material/DateRange';
import SaveIcon from '@mui/icons-material/Save';

import useAuth from '../../../../hooks/useAuth';
import RemoteDataAutoComplete from '../../../../components/AutoComplete/CustomAutoComplete/RemoteDataAutoComplete';
import { autoCompleteDataFetcher, searchTypes } from '../../../../services/GenericService/GenericService';
import { authActions } from '../../../../store/slices/authSlice';

const AvatarWrapper = styled(Avatar)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  height: 100,
  width: 100,
}));

const dateFormatList = ['dd/MM/yyyy', 'MM/dd/yyyy'];
const dateTimeFormatList = ['dd/MM/yyyy HH:mm', 'MM/dd/yyyy HH:mm'];

const SignupSchema = Yup.object().shape({
  firstName: Yup.string().max(255).required('First Name is required'),
  lastName: Yup.string().max(255).required('Last Name is required'),
  email: Yup.string().email('Must be a valid email').max(255).required('Email is required'),
});

const AccountGeneralSettings = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { username, user } = useAuth();
  const { FirstName, LastName, Email, DateFormat, DateTimeFormat, UserType } = user || {};

  const avatarLetters = (FirstName || '').charAt(0) + (LastName || '').charAt(0);

  const generalContent = (
    <Formik
      initialValues={{
        firstName: FirstName || '',
        lastName: LastName || '',
        email: Email || '',
        dateFormat: DateFormat || '',
        dateTimeFormat: DateTimeFormat || '',
        timezone: user?.Timezone ? { id: user.Timezone, text: user.Timezone } : null,
      }}
      validationSchema={SignupSchema}
      onSubmit={async (values, { setSubmitting }) => {
        try {
          setSubmitting(true);

          const userInfo = {
            ...user,
            FirstName: values.firstName || '',
            LastName: values.lastName || '',
            DateFormat: values.dateFormat || '',
            DateTimeFormat: values.dateTimeFormat || '',
            Timezone: values.timezone?.id ?? '',
          };

          await UserApi.UpdateUserProfile({
            updateObjects: 'User',
            user: userInfo,
          });

          dispatch(
            authActions.updateProfileInfo({
              user: userInfo,
            })
          );

          setSubmitting(false);

          toast.success('Update profile sucessfully');
        } catch (error) {
          console.log(error);
          setSubmitting(false);
          toast.error('Oops something went wrong!');
        }
      }}
    >
      {({ errors, handleBlur, handleChange, handleSubmit, setFieldValue, isSubmitting, touched, values }) => (
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="center" alignItems="center" spacing={5}>
          <Box flex={1}>
            <Stack direction="column" justifyContent="center" alignItems="center" spacing={0.5}>
              <AvatarWrapper>{avatarLetters && <Typography variant="h4">{avatarLetters}</Typography>}</AvatarWrapper>

              <Typography variant="subtitle2" gutterBottom>
                {username}
              </Typography>

              <Typography variant="caption" gutterBottom>
                {UserType}
              </Typography>

              <LoadingButton
                color="primary"
                size="small"
                variant="contained"
                startIcon={<SaveIcon size="small" />}
                sx={{ ml: 'auto' }}
                loadingPosition="start"
                loading={isSubmitting}
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {t('Btn_Save')}
              </LoadingButton>
            </Stack>
          </Box>

          <Box flex={2}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} xl={4}>
                <TextField
                  required
                  fullWidth
                  size="small"
                  name="firstName"
                  variant="outlined"
                  label={t('Label_FirstName')}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <AccountCircle color="primary" fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                  onBlur={handleBlur}
                  onChange={handleChange}
                  value={values.firstName}
                  helperText={touched.firstName && errors.firstName}
                  error={Boolean(touched.firstName && errors.firstName)}
                />
              </Grid>

              <Grid item xs={12} sm={6} xl={4}>
                <TextField
                  required
                  fullWidth
                  size="small"
                  name="lastName"
                  variant="outlined"
                  label={t('Label_LastName')}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <AccountCircle color="primary" fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                  onBlur={handleBlur}
                  onChange={handleChange}
                  value={values.lastName}
                  helperText={touched.lastName && errors.lastName}
                  error={Boolean(touched.lastName && errors.lastName)}
                />
              </Grid>

              <Grid item xs={12} sm={6} xl={4}>
                <TextField
                  required
                  disabled
                  fullWidth
                  size="small"
                  name="email"
                  variant="outlined"
                  label={t('Label_Email')}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon color="primary" fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                  value={values.email}
                  helperText={touched.email && errors.email}
                  error={Boolean(touched.email && errors.email)}
                />
              </Grid>

              <Grid item xs={12} sm={6} xl={4}>
                <Autocomplete
                  freeSolo
                  fullWidth
                  size="small"
                  options={dateFormatList}
                  value={values.dateFormat}
                  onBlur={handleBlur}
                  onChange={(event, newValue) => {
                    setFieldValue('dateFormat', newValue || '');
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      autoFocus
                      label={t('Label_DateFormat')}
                      name="dateFormat"
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <>
                            <InputAdornment position="start">
                              <DateRangeIcon color="primary" fontSize="small" />
                            </InputAdornment>{' '}
                            {params.InputProps.startAdornment}
                          </>
                        ),
                      }}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6} xl={4}>
                <Autocomplete
                  freeSolo
                  fullWidth
                  size="small"
                  options={dateTimeFormatList}
                  value={values.dateTimeFormat}
                  onBlur={handleBlur}
                  onChange={(event, newValue) => {
                    setFieldValue('dateTimeFormat', newValue || '');
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      autoFocus
                      label={t('Label_DateTimeFormat')}
                      name="dateTimeFormat"
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <>
                            <InputAdornment position="start">
                              <DateRangeIcon color="primary" fontSize="small" />
                            </InputAdornment>{' '}
                            {params.InputProps.startAdornment}
                          </>
                        ),
                      }}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6} xl={4}>
                <RemoteDataAutoComplete
                  serverFilter
                  name="timezone"
                  label={`${t('Label_Timezone')}`}
                  pageSize={50}
                  onBlur={handleBlur}
                  objectType={searchTypes.TimeZoneListEntry}
                  fetcher={autoCompleteDataFetcher}
                  selectedItem={values.timezone}
                  onSelectedItemChanged={(newValue) => {
                    setFieldValue('timezone', newValue || null);
                  }}
                  error={Boolean(touched.timezone && errors.timezone)}
                  helperText={touched.timezone && errors.timezone}
                />
              </Grid>
            </Grid>
          </Box>
        </Stack>
      )}
    </Formik>
  );

  return <Box sx={{ p: 5 }}>{generalContent} </Box>;
};

export default AccountGeneralSettings;
