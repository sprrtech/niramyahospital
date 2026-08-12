import { Box, Button, Checkbox, FormControl, FormControlLabel, Grid, InputLabel, MenuItem, Select, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import WidgetCard from '../../components/Cards/WidgetCard/WidgetCard';
import DetailPageLayout from '../../components/layouts/DetailPageLayout/DetailPageLayout';
import { useMemo, useState } from 'react';
import * as Yup from 'yup';
import { useTranslation } from 'react-i18next';
import { BLOOD_GROUP_OPTIONS, GENDER_OPTIONS, MARITAL_STATUS_OPTIONS, NATIONAL_ID_TYPES, NATIONALITY_OPTIONS,
  PAYMENT_METHODS, REFERREL_SOURCE, REGISTRATION_FOR_OPTIONS, RELATIONSHIP_OPTIONS } from '../../utils/constants/FormOptions.Constants';
import FixedOptionsAutoComplete from '../../components/AutoComplete/CustomAutoComplete/FixedOptionsAutoComplete';
import { DatePicker, DateTimePicker } from '@mui/x-date-pickers';
import { Formik } from 'formik';
import toast from 'react-hot-toast';
import { LoadingButton } from '@mui/lab';
import { Search } from '@mui/icons-material';
import { getPatientByMobileOrPatientID, registerPatient } from '../../services/api/PatientApi';
import { autoCompleteDataFetcher, searchTypes } from '../../services/GenericService/GenericService';
import RemoteDataAutoComplete from '../../components/AutoComplete/CustomAutoComplete/RemoteDataAutoComplete';
import IF from '../../components/ui/IF';
import { isEmpty } from 'lodash';
import PaymentQRModalForIPD from './PaymentQRModalForIPD';

const IPDRegistration = () => {
  const [searchString, setSearchString] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [dataObject, setDataObject] = useState(null);
  const [opdInfo, setOpdInfo] = useState(null);
  const [openPaymentModal, setOpenPaymentModal] = useState(false);
  const [patientID, setPatientID] = useState(null);
  const [sameAsCurrentAddress, setSameAsCurrentAddress] = useState(false);
  const { t } = useTranslation();

  const breadcrumbsLinks = useMemo(
    () => (
      [
        { to: '/', text: t('Breadcrumb_Home') },
        { to: '/patients', text: 'Patients' },
        { text: 'IPD Registration' },
      ]
    ),
    [t]
  );

  const handleSearchStringChange = (evt) => {
    setSearchString(evt.target.value);
  };

  const searchPatient = async (setValues) => {
    setIsSearching(true);

    try {
      setIsSearching(false);
      const resp = await getPatientByMobileOrPatientID(searchString);
      if (!isEmpty(resp)) {
        setDataObject(resp);
        setValues(resp);
      } else {
        if (searchString.toLocaleUpperCase().indexOf('NH') === -1 && searchString.length === 10) {
          setDataObject((prev) => ({ ...prev, Mobile: searchString }));
        }
        toast.error('No record for this search');
      }
    } catch (err) {
      setIsSearching(false);
      console.log('Error', err);
    }
  };

  const handleSubmitForm = async (values, { setFieldValue }) => {
    const payload = {
      Mobile: values.Mobile,
      Name: values.Name,
      RegistrationFor: 'Self',
      Email: values.Email,
      Gender: values.Gender?.text,
      Age: values?.Age,
      CareOf: values?.CareOf ?? '',
      DateOfBirth: values.DateOfBirth ?? '1985-06-15 00:00:00',
      Occupation: values.Occupation,
      AltContact: values.AltContactNumber,
      MaritalStatus: values.MaritalStatus?.text0,
      CurrentAddress: values.CurrentAddress,
      PermanentAddress: values.PermanentAddress,
      NationalIDType: values.NationalIDType?.text,
      NationalIDNumber: values.NationalID,
      ReferrelSource: values.ReferrelSource?.text,
      PaymentMethod: values.PaymentMethod?.text,
      AyushmanNumber: values?.AyushmanNumber ?? '',
      EcName: values.EcName,
      EcRelationship: values.EcRelationship?.text,
      EcContactNumber: values.EcContactNumber,
      BloodGroup: values.BloodGroup?.text,
      KnownAllergies: values.KnownAllergies,
      ChronicConditions: values.ChronicDiseases,
      CurrentMedications: values.CurrentMedications,
      PastSurgeries: values.PastSurgeries,
      FamilyMedicalHistory: values.FamilyMedicalHistory,
      PreviousHospitalizationDate: null,
      PreviousHospitalizationDetails: '',
      // IPD Details

      AdmissionDateTime: values.AdmissionDateTime ?? null,
      AdmittingDoctorID: values.AdmittingDoctor?.id ?? null,
      ReferredBy: values.ReferredBy ?? '',
      RoomNo: values.RoomNo ?? '',
      DepartmentID: values.Department?.id,
      TypeOfAdmission: values.TypeOfAdmission ?? '',
      ModeOfAdmission: values.ModeOfAdmission ?? '',
      ReasonForAdmission: values.ReasonForAdmission ?? '',
    };

    try {
      const resp = await registerPatient(payload);
      if (resp) {
        setPatientID(resp.ID);
        toast.success('Patient registration successful');
        // resetForm();
        setFieldValue('Mobile', ''); // Clear to avoid duplicate entries
      }
      if (values.AdmittingDoctor && values.Department) {
        setOpdInfo({
          ...payload,
          PatientID: resp.ID,
          DepartmentID: values?.Department?.id,
          AdmittingDoctorID: values?.AdmittingDoctor?.id,
          AdmissionDateTime: values?.AdmissionDateTime,
        });
        setOpenPaymentModal(true);
      }
    } catch (err) {
      console.log('Error', err);
    }
  };

  const togglePaymentModal = () => {
    setOpenPaymentModal(!openPaymentModal);
  };

  const initialValues = {
    Mobile: dataObject?.Mobile ?? '',
    RegistrationFor: { id: 1, text: 'Self' },
    Name: dataObject?.Name ?? '',
    Age: dataObject?.Age ?? '',
    CareOf: dataObject?.CareOf ?? '',
    DateOfBirth: dataObject?.DateOfBirth ?? null,
    Gender: dataObject?.Gender ? {
      id: dataObject.Gender,
      text: dataObject.Gender
    } : null,
    Nationality: dataObject?.Nationality ? {
      id: dataObject.Nationality,
      text: dataObject.Nationality
    } : { id: 1, text: 'Indian' },
    Email: dataObject?.Email ?? '',
    Occupation: dataObject?.Occupation ?? '',
    AltContactNumber: dataObject?.AltContact ?? '',
    MaritalStatus: dataObject?.MaritalStatus ? { id: dataObject.MaritalStatus, text: dataObject.MaritalStatus } : { id: 1, text: 'Married' },
    CurrentAddress: dataObject?.CurrentAddress ?? '',
    PermanentAddress: dataObject?.PermanentAddress ?? '',
    NationalIDType: { id: 1, text: 'Aadhar' },
    NationalID: dataObject?.NationalIDNumber ?? '',
    ReferrelSource: dataObject?.ReferrelSource ? {
      id: dataObject.ReferrelSource,
      text: dataObject.ReferrelSource
    } : null,
    OtherReferralSource: dataObject?.OtherReferralSource ?? '',
    AyushmanNumber: dataObject?.AyushmanNumber ?? '',
    PaymentMethod: dataObject?.PaymentMethod ? { id: dataObject.PaymentMethod, text: dataObject.PaymentMethod } : { id: 1, text: 'Cash' },
    EcName: dataObject?.EcName ?? '',
    EcRelationship: dataObject?.EcRelationship ? { id: dataObject.EcRelationship, text: dataObject.EcRelationship } : null,
    EcContactNumber: dataObject?.EcContactNumber ?? '',
    BloodGroup: dataObject?.BloodGroup ? {
      id: dataObject.BloodGroup,
      text: dataObject.BloodGroup
    } : null,
    KnownAllergies: dataObject?.KnownAllergies ?? '',
    ChronicDiseases: dataObject?.ChronicDiseases ?? '',
    CurrentMedications: dataObject?.CurrentMedications ?? '',
    PastSurgeries: dataObject?.PastSurgeries ?? '',
    FamilyMedicalHistory: dataObject?.FamilyMedicalHistory ?? '',
    PreviousHospitalizationDate: dataObject?.PreviousHospitalizationDate ?? null,
    PreviousHospitalizationDetails: dataObject?.PreviousHospitalizationDetails ?? '',

    AdmissionDateTime: new Date(),
    AdmittingDoctor: null,
    ReferredBy: '',
    RoomNo: '',
    Department: null,
    TypeOfAdmission: '',
    ModeOfAdmission: '',
    ReasonForAdmission: '',
  };

  const validationSchema = Yup.object().shape({
    Mobile: Yup.string()
      .required('Mobile number is required')
      .matches(/^[6-9]{1}[0-9]{9}$/, 'Invalid Indian mobile number'),
    Name: Yup.string().required('Name is required'),
    Age: Yup.string().required('Age is required'),
    CareOf: Yup.string().required('CareOf is required'),
    Email: Yup.string().email('Invalid email format').nullable(),
    AltContactNumber: Yup.string().matches(/^[6-9]{1}[0-9]{9}$/, 'Invalid Indian mobile number').nullable(),
    CurrentAddress: Yup.string().required('Current address is required'),
    EcContactNumber: Yup.string()
      .matches(/^[6-9]{1}[0-9]{9}$/, 'Invalid Indian mobile number')
      .nullable(),
    Department: Yup.object().shape({
      id: Yup.number().integer(),
      text: Yup.string(),
    }).nullable().required('Department is Required'),
    Remarks: Yup.string().nullable(),
  });

  let formBody = null;
  console.log('validation', validationSchema);

  formBody = (
    <>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmitForm}
        // enableReinitialize
      >
        {({ values, handleChange, setFieldValue, handleSubmit, handleBlur, setValues, touched, errors, isSubmitting }) => (
          <form onSubmit={handleSubmit}>
            <WidgetCard
              title={
                <Box p={1}>
                  Search Patient
                </Box>
              }
              body={
                <>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6} lg={6} xl={6}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <TextField
                          fullWidth
                          size="small"
                          placeholder="Search with Mobile/PatientID"
                          label="Search with Mobile/PatientID"
                          value={searchString}
                          onChange={handleSearchStringChange}
                        />
                        <LoadingButton
                          loading={isSearching}
                          loadingPosition="start"
                          startIcon={<Search />}
                          size="medium"
                          variant="contained"
                          sx={{ ml: 1 }}
                          onClick={() => searchPatient(setValues)}
                        >
                          Search
                        </LoadingButton>
                      </Box>
                    </Grid>
                  </Grid>
                </>
              }
              bodyPadding={3}
            />
            <Box sx={{ height: '20px' }}>&nbsp;</Box>
            <IF condition={!isEmpty(dataObject)}>
              <WidgetCard
                expandable
                title={
                  <Box p={1}>
                    Admission Details (IPD Registration)
                  </Box>
                }
                bodyPadding={3}
                body={
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={3} lg={3}>
                      <DateTimePicker
                        label={t('Admission Date Time *')}
                        name="AdmissionDateTime"
                        shouldDisableTime={() => false}
                        onChange={(val) => setFieldValue('AdmissionDateTime', val)}
                        renderInput={(params) => <TextField
                          onBlur={handleBlur}
                          error={Boolean(touched.AdmissionDateTime && errors.AdmissionDateTime)}
                          helperText={touched.AdmissionDateTime && String(errors.AdmissionDateTime)}
                          {...params}
                          size="small"
                          fullWidth
                        />}
                        disableMaskedInput
                        disablePast
                        value={values.AdmissionDateTime}
                      />
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <RemoteDataAutoComplete
                        label={t('Admitting Doctor *')}
                        placeholder={t('Placeholder_Selectanoption')}
                        objectType={searchTypes.Doctors}
                        serverFilter
                        fetcher={autoCompleteDataFetcher}
                        name="AdmittingDoctor"
                        selectedItem={values.AdmittingDoctor}
                        onSelectedItemChanged={(val) => setFieldValue('AdmittingDoctor', val)}
                        error={Boolean(touched.AdmittingDoctor && errors.AdmittingDoctor)}
                        helperText={touched.AdmittingDoctor && String(errors.AdmittingDoctor)}
                      />
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Referred By"
                        label="Referred By"
                        name="ReferredBy"
                        onChange={handleChange}
                        value={values.ReferredBy}
                        onBlur={handleBlur}
                      />
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Ward/Room No"
                        label="Ward/Room No"
                        name="RoomNo"
                        type="number"
                        onChange={handleChange}
                        value={values.RoomNo}
                        onBlur={handleBlur}
                      />
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <RemoteDataAutoComplete
                        label={t('Department *')}
                        placeholder={t('Placeholder_Selectanoption')}
                        objectType={searchTypes.Departments}
                        serverFilter
                        fetcher={autoCompleteDataFetcher}
                        name="Department"
                        selectedItem={values.Department}
                        onSelectedItemChanged={(val) => setFieldValue('Department', val)}
                        error={Boolean(touched.Department && errors.Department)}
                        helperText={touched.Department && errors.Department}
                      />
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Type Of Admission</InputLabel>
                        <Select value={values.TypeOfAdmission} fullWidth size="small" label="Type of Admission" onChange={(evt) => setFieldValue('TypeOfAdmission', evt.target.value)}>
                          <MenuItem value="Emergency">Emergency</MenuItem>
                          <MenuItem value="Planned">Planned</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Mode Of Admission</InputLabel>
                        <Select value={values.ModeOfAdmission} fullWidth size="small" label="Mode of Admission" onChange={(evt) => setFieldValue('ModeOfAdmission', evt.target.value)}>
                          <MenuItem value="Self">Self</MenuItem>
                          <MenuItem value="Referred">Referred</MenuItem>
                          <MenuItem value="Ambulance">Ambulance</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={6} lg={6}>
                      <TextField
                        fullWidth
                        multiline
                        size="small"
                        minRows={3}
                        placeholder="Reason for Admission"
                        label="Reason for Admission"
                        name="ReasonForAdmission"
                        onChange={handleChange}
                        value={values.ReasonForAdmission}
                      />
                    </Grid>
                    <Grid item xs={12} sx={{ display: 'flex' }}>
                      <Button
                        size="small"
                        onClick={() => {
                          togglePaymentModal();
                          setOpdInfo({ ...values, PatientID: dataObject.ID, PatientUniqueID: dataObject.PatientID });
                        }}
                        variant="contained"
                        disabled={isEmpty(values.ReasonForAdmission) || isEmpty(values.Department) || values.AdmissionDateTime === null}
                      >
                        Register For IPD
                      </Button>
                    </Grid>
                  </Grid>
                }
              />
              <Box sx={{ height: '20px' }}>&nbsp;</Box>
            </IF>
            <WidgetCard
              expandable
              title={
                <Box p={1}>
                  Personal Information
                </Box>
              }
              bodyPadding={3}
              body={
                <Grid container spacing={2}>
                  <Grid item xs={12} md={3} lg={3}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Mobile"
                      label="Mobile *"
                      name="Mobile"
                      value={values.Mobile}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.Mobile && !!errors.Mobile}
                      helperText={errors.Mobile && String(errors.Mobile)}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <FixedOptionsAutoComplete
                      isOptionEqualToValue
                      label="Registration For"
                      name="RegistrationFor"
                      selectedItem={values.RegistrationFor}
                      onSelectedItemChanged={(newVal) => setFieldValue('RegistrationFor', newVal)}
                      options={REGISTRATION_FOR_OPTIONS.map((data, index) => ({ id: index + 1, text: data }))}
                      onBlur={handleBlur}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Full Name"
                      label="Full name *"
                      name="Name"
                      value={values.Name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.Name && !!errors.Name}
                      helperText={errors.Name && String(errors.Name)}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Care Of"
                      label="Care Of *"
                      name="CareOf"
                      value={values.CareOf}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.CareOf && errors.CareOf}
                      helperText={touched.CareOf && errors.CareOf}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Age"
                      label="Age *"
                      name="Age"
                      value={values.Age}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      type="number"
                      error={touched.Age && !!errors.Age}
                      helperText={errors.Age && String(errors.Age)}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <DatePicker
                      label="Date of Birth"
                      name="DateOfBirth"
                      value={values.DateOfBirth}
                      inputFormat="dd/MM/yyyy"
                      onChange={(val) => setFieldValue('DateOfBirth', val)}
                      onOpen={handleBlur}
                      disableFuture
                      renderInput={(params) => <TextField
                        fullWidth
                        {...params}
                        size="small"
                        name="DateOfBirth"
                        onBlur={handleBlur}
                        error={touched.DateOfBirth && errors.DateOfBirth}
                        helperText={touched.DateOfBirth && errors.DateOfBirth}
                      />}
                      disableMaskedInput={false}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <FixedOptionsAutoComplete
                      label="Gender"
                      name="Gender"
                      isOptionEqualToValue
                      selectedItem={values.Gender}
                      onSelectedItemChanged={(newVal) => setFieldValue('Gender', newVal)}
                      options={GENDER_OPTIONS.map((data, index) => ({ id: index + 1, text: data }))}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <FixedOptionsAutoComplete
                      label="Nationality"
                      name="Nationality"
                      isOptionEqualToValue
                      options={NATIONALITY_OPTIONS.map((data, index) => ({ id: index + 1, text: data }))}
                      selectedItem={values.Nationality}
                      onSelectedItemChanged={(newVal) => setFieldValue('Nationality', newVal)}
                    />
                  </Grid>

                  <Grid item xs={12} md={3} lg={3}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Email"
                      label="Email"
                      name="Email"
                      value={values.Email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.Email && !!errors.Email}
                      helperText={errors.Email && String(errors.Email)}
                    />
                  </Grid>

                  <Grid item xs={12} md={3} lg={3}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Occupation"
                      name="Occupation"
                      value={values.Occupation}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Alt Contact Number"
                      name="AltContactNumber"
                      value={values.AltContactNumber}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <FixedOptionsAutoComplete
                      label="Marital Status"
                      name="MaritalStatus"
                      options={MARITAL_STATUS_OPTIONS.map((data, index) => ({ id: index + 1, text: data }))}
                      selectedItem={values.MaritalStatus}
                      onSelectedItemChanged={(newVal) => setFieldValue('MaritalStatus', newVal)}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      minRows={3}
                      size="small"
                      name="CurrentAddress"
                      placeholder="Current Address"
                      label="Current Address"
                      value={values.CurrentAddress}
                      onChange={(e) => {
                        handleChange(e);
                        if (sameAsCurrentAddress) {
                          setFieldValue('PermanentAddress', e.target.value);
                        }
                      }}
                      onBlur={handleBlur}
                      error={touched.CurrentAddress && !!errors.CurrentAddress}
                      helperText={errors.CurrentAddress && String(errors.CurrentAddress)}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={sameAsCurrentAddress}
                          onChange={(e) => {
                            e.preventDefault();
                            setSameAsCurrentAddress(e.target.checked);
                            if (e.target.checked) {
                              setFieldValue('PermanentAddress', values.CurrentAddress ?? dataObject?.CurrentAddress);
                            } else {
                              setFieldValue('PermanentAddress', '');
                            }
                          }}
                        />
                                        }
                      label="Same as Current Address"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      size="small"
                      name="PermanentAddress"
                      multiline
                      minRows={3}
                      placeholder="Permanent Address"
                      label="Permanent Address"
                      disabled={sameAsCurrentAddress}
                      value={values.PermanentAddress}
                      onChange={handleChange}
                    />
                  </Grid>
                </Grid>
              }
            />
            <Box sx={{ height: '20px' }}>&nbsp;</Box>
            <WidgetCard
              expandable
              title={
                <Box p={1}>
                  Identification & Financial Details
                </Box>
              }
              bodyPadding={3}
              body={
                <Grid container spacing={2}>
                  <Grid item xs={12} md={3} lg={3}>
                    <FixedOptionsAutoComplete
                      label="ID Type"
                      name="NationalIDType"
                      options={NATIONAL_ID_TYPES.map((data, index) => ({ id: index + 1, text: data }))}
                      selectedItem={values.NationalIDType}
                      onSelectedItemChanged={(newVal) => setFieldValue('NationalIDType', newVal)}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <TextField
                      fullWidth
                      size="small"
                      name="NationalID"
                      placeholder="National ID / Passport Number"
                      label="National ID / Passport Number"
                      value={values.NationalID}
                      onChange={handleChange}
                      error={touched.NationalID && !!errors.NationalID}
                      helperText={errors.NationalID && String(errors.NationalID)}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <FixedOptionsAutoComplete
                      label="Referrel Source"
                      name="ReferrelSource"
                      selectedItem={values.ReferrelSource}
                      onSelectedItemChanged={(newVal) => setFieldValue('ReferrelSource', newVal)}
                      options={REFERREL_SOURCE.map((data) => ({ id: data, text: data }))}
                    />
                  </Grid>
                  <IF condition={['Doctor', 'Hospital'].includes(values.ReferrelSource?.text)}>
                    <Grid item xs={12} md={3} lg={3}>
                      <TextField
                        fullWidth
                        size="small"
                        name="OtherReferralSource"
                        placeholder="Other Referral Source"
                        label="Other Referral Source"
                        value={values?.OtherReferralSource}
                        onChange={handleChange}
                      />
                    </Grid>
                  </IF>
                  <Grid item xs={12} md={3} lg={3}>
                    <FixedOptionsAutoComplete
                      label="Payment Method"
                      name="PaymentMethod"
                      selectedItem={values.PaymentMethod}
                      onSelectedItemChanged={(newVal) => setFieldValue('PaymentMethod', newVal)}
                      options={PAYMENT_METHODS.map((data, index) => ({ id: index + 1, text: data }))}
                    />
                  </Grid>
                  <IF condition={values.PaymentMethod?.text === 'Ayushman'}>
                    <Grid item xs={12} md={3} lg={3}>
                      <TextField
                        size="small"
                        label="Ayushman Number"
                        name="AyushmanNumber"
                        value={values?.AyushmanNumber}
                        onChange={handleChange}
                      />
                    </Grid>
                  </IF>
                </Grid>
              }
            />
            <Box sx={{ height: '20px' }}>&nbsp;</Box>
            <WidgetCard
              expandable
              title={
                <Box p={1}>
                  Emergency Contact
                </Box>
              }
              bodyPadding={3}
              body={
                <Grid container spacing={2}>
                  <Grid item xs={12} md={3} lg={3}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Name"
                      label="Name"
                      name="EcName"
                      value={values.EcName}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <FixedOptionsAutoComplete
                      label="Relationship"
                      options={RELATIONSHIP_OPTIONS.map((data, index) => ({ id: index + 1, text: data }))}
                      selectedItem={values.EcRelationship}
                      onSelectedItemChanged={(newVal) => setFieldValue('EcRelationship', newVal)}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Contact Number"
                      label="Contact Number"
                      name="EcContactNumber"
                      value={values.EcContactNumber}
                      onChange={handleChange}
                    />
                  </Grid>
                </Grid>
              }
            />
            <Box sx={{ height: '20px' }}>&nbsp;</Box>
            <WidgetCard
              expandable
              title={
                <Box p={1}>
                  Medical History
                </Box>
              }
              bodyPadding={3}
              body={
                <Grid container spacing={2}>
                  <Grid item xs={12} md={3} lg={3}>
                    <FixedOptionsAutoComplete
                      label="Blood Group"
                      options={BLOOD_GROUP_OPTIONS.map((data, index) => ({ id: index + 1, text: data }))}
                      selectedItem={values.BloodGroup}
                      onSelectedItemChanged={(newVal) => setFieldValue('BloodGroup', newVal)}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Known Allergies"
                      label="Known Allergies"
                      name="KnownAllergies"
                      onChange={handleChange}
                      value={values.KnownAllergies}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Current Medications"
                      label="Current Medications"
                      name="CurrentMedications"
                      onChange={handleChange}
                      value={values.CurrentMedications}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Past Surgeries/Procedures"
                      label="Past Surgeries/Procedures"
                      name="PastSurgeries"
                      onChange={handleChange}
                      value={values.PastSurgeries}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Family Medical History"
                      label="Family Medical History"
                      name="FamilyMedicalHistory"
                      onChange={handleChange}
                      value={values.FamilyMedicalHistory}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      minRows={3}
                      size="small"
                      placeholder="Chronic Conditions/Diseases"
                      label="Chronic Conditions/Diseases"
                      name="ChronicConditions"
                      onChange={handleChange}
                      value={values.ChronicConditions}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Typography variant="subtitle1" color="GrayText">Previous Hospitalization</Typography>
                  </Grid>
                  <Grid item xs={12} md={6} lg={6}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Details"
                      label="Details"
                      name="PreviousHospitalizationDetails"
                      onChange={handleChange}
                      value={values.PreviousHospitalizationDetails}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <DatePicker
                      label={t('Date')}
                      name="PreviousHospitalizationDate"
                      inputFormat="dd/MM/yyyy"
                      renderInput={(params) => <TextField {...params} size="small" fullWidth />}
                      disableMaskedInput
                      onChange={(val) => setFieldValue('PreviousHospitalizationDate', val)}
                      value={values.PreviousHospitalizationDate}
                    />
                  </Grid>
                </Grid>
              }
            />
            <Box sx={{ height: '20px' }}>&nbsp;</Box>
            <IF condition={isEmpty(dataObject)}>
              <WidgetCard
                expandable
                title={
                  <Box p={1}>
                    Admission Details (IPD Registration)
                  </Box>
                }
                bodyPadding={3}
                body={
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={3} lg={3}>
                      <DateTimePicker
                        label={t('Admission Date Time *')}
                        name="AdmissionDateTime"
                        shouldDisableTime={() => false}
                        onChange={(val) => setFieldValue('AdmissionDateTime', val)}
                        renderInput={(params) => <TextField
                          onBlur={handleBlur}
                          error={Boolean(touched.AdmissionDateTime && errors.AdmissionDateTime)}
                          helperText={touched.AdmissionDateTime && String(errors.AdmissionDateTime)}
                          {...params}
                          size="small"
                          fullWidth
                        />}
                        disableMaskedInput
                        disablePast
                        value={values.AdmissionDateTime}
                      />
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <RemoteDataAutoComplete
                        label={t('Admitting Doctor *')}
                        placeholder={t('Placeholder_Selectanoption')}
                        objectType={searchTypes.Doctors}
                        serverFilter
                        fetcher={autoCompleteDataFetcher}
                        name="AdmittingDoctor"
                        selectedItem={values.AdmittingDoctor}
                        onSelectedItemChanged={(val) => setFieldValue('AdmittingDoctor', val)}
                        error={Boolean(touched.AdmittingDoctor && errors.AdmittingDoctor)}
                        helperText={touched.AdmittingDoctor && String(errors.AdmittingDoctor)}
                      />
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Referred By"
                        label="Referred By"
                        name="ReferredBy"
                        onChange={handleChange}
                        value={values.ReferredBy}
                        onBlur={handleBlur}
                      />
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Ward/Room No"
                        label="Ward/Room No"
                        name="RoomNo"
                        onChange={handleChange}
                        value={values.RoomNo}
                        onBlur={handleBlur}
                      />
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <RemoteDataAutoComplete
                        label={t('Department *')}
                        placeholder={t('Placeholder_Selectanoption')}
                        objectType={searchTypes.Departments}
                        serverFilter
                        fetcher={autoCompleteDataFetcher}
                        name="Department"
                        selectedItem={values.Department}
                        onSelectedItemChanged={(val) => setFieldValue('Department', val)}
                        error={Boolean(touched.Department && errors.Department)}
                        helperText={touched.Department && errors.Department}
                      />
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Type Of Admission</InputLabel>
                        <Select value={values.TypeOfAdmission} fullWidth size="small" label="Type of Admission" onChange={(evt) => setFieldValue('TypeOfAdmission', evt.target.value)}>
                          <MenuItem value="Emergency">Emergency</MenuItem>
                          <MenuItem value="Planned">Planned</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Mode Of Admission</InputLabel>
                        <Select value={values.ModeOfAdmission} fullWidth size="small" label="Mode of Admission" onChange={(evt) => setFieldValue('ModeOfAdmission', evt.target.value)}>
                          <MenuItem value="Self">Self</MenuItem>
                          <MenuItem value="Referred">Referred</MenuItem>
                          <MenuItem value="Ambulance">Ambulance</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={6} lg={6}>
                      <TextField
                        fullWidth
                        multiline
                        size="small"
                        minRows={3}
                        placeholder="Reason for Admission"
                        label="Reason for Admission"
                        name="ReasonForAdmission"
                        onChange={handleChange}
                        value={values.ReasonForAdmission}
                      />
                    </Grid>
                    {/* <Grid item xs={12} sx={{ display: 'flex' }}>
                      <Button
                        size="small"
                        onClick={() => {
                          togglePaymentModal();
                          setOpdInfo({ ...values, PatientID: dataObject.ID, PatientUniqueID: dataObject.PatientID });
                        }}
                        variant="contained"
                        disabled={isEmpty(values.ReasonForAdmission) || isEmpty(values.Department) || values.AdmissionDateTime === null}
                      >
                        Register For IPD
                      </Button>
                    </Grid> */}
                  </Grid>
                }
              />
            </IF>
            <Box sx={{ height: '20px' }}>&nbsp;</Box>
            <Box sx={{ textAlign: 'right', p: 1 }}>
              <Button variant="outlined" sx={{ mr: 1 }} size="small">Cancel</Button>
              <LoadingButton
                size="small"
                variant="contained"
                onClick={handleSubmit}
                loading={isSubmitting}
                loadingPosition="start"
                startIcon={<AddIcon fontSize="small" />}
                disabled={isSubmitting}
              >
                Register
              </LoadingButton>
            </Box>
          </form>
        )}

      </Formik>
      <IF condition={openPaymentModal}>
        <PaymentQRModalForIPD
          patientID={dataObject?.ID ?? patientID}
          open={openPaymentModal}
          onClose={togglePaymentModal}
          opdInfo={{ ...opdInfo, PatientID: dataObject?.ID ?? patientID }}
        />
      </IF>
    </>
  );

  return (
    <DetailPageLayout
      title="IPD Registration"
      headerText="IPD Registration"
      breadcrumbsLinks={breadcrumbsLinks}
      BodyComponent={formBody}
    />
  );
};

export default IPDRegistration;
