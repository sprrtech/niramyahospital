import { Box, Button, Checkbox, FormControlLabel, Grid, TextField, Typography } from '@mui/material';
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
import PaymentQRModal from './PaymentQR';
import { checkIsValidAppointment } from '../../services/api/AppointmentApi';

const OPDRegistration = () => {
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
        { text: 'OPD Registration' },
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

  const handleSubmitForm = async (values, { resetForm }) => {
    const payload = {
      Mobile: values.Mobile,
      Name: values.Name,
      RegistrationFor: 'Self',
      Age: values?.Age,
      CareOf: values?.CareOf ?? '',
      Email: values.Email,
      Gender: values.Gender?.text,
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
      ReasonForVisit: values.ReasonForVisit,
      Department: values.Department?.id,
      PreferredDoctor: values.PreferredDoctor?.id,
      AppointmentDateTime: values.AppointmentDateTime ?? null,
      Remarks: values.Remarks ?? ''
    };

    try {
      const resp = await registerPatient(payload);
      if (resp) {
        setPatientID(resp.ID);
        setOpdInfo({ ...payload, PatientID: resp.ID });
        setOpenPaymentModal(true);
        resetForm();
      }
    } catch (err) {
      console.log('Error', err);
    }
  };

  const togglePaymentModal = () => {
    setOpenPaymentModal(!openPaymentModal);
  };

  // eslint-disable-next-line consistent-return
  const checkPreviousApointment = async (_patientID) => {
    try {
      const response = await checkIsValidAppointment({
        PatientID: _patientID
      });

      return {
        PreviousAppointmentDate: response.LatestAppointmentDate,
        IsValidAppointment: response.ValidityStatus === 'Valid'
      };
    } catch (err) {
      console.log('Error', err);
    }
  };

  const handleOnClickOPDBook = async (_values) => {
    const prevAppointment = await checkPreviousApointment(dataObject.PatientID);

    togglePaymentModal();
    setOpdInfo({ ..._values,
      PatientID: dataObject.ID,
      PatientUniqueID: dataObject.PatientID,
      PreviousAppointmentDate: prevAppointment.PreviousAppointmentDate,
      IsValidAppointment: prevAppointment.IsValidAppointment
    });
  };

  const initialValues = {
    Mobile: dataObject?.Mobile ?? '',
    RegistrationFor: { id: 'Self', text: 'Self' },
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
    } : { id: 'Indian', text: 'Indian' },
    Email: dataObject?.Email ?? '',
    Occupation: dataObject?.Occupation ?? '',
    AltContactNumber: dataObject?.AltContact ?? '',
    MaritalStatus: dataObject?.MaritalStatus ? { id: dataObject.MaritalStatus, text: dataObject.MaritalStatus } : { id: 'Married', text: 'Married' },
    CurrentAddress: dataObject?.CurrentAddress ?? '',
    PermanentAddress: dataObject?.PermanentAddress ?? '',
    NationalIDType: { id: 'Aadhar', text: 'Aadhar' },
    NationalID: dataObject?.NationalIDNumber ?? '',
    ReferrelSource: dataObject?.ReferrelSource ? {
      id: dataObject.ReferrelSource,
      text: dataObject.ReferrelSource
    } : null,
    OtherReferralSource: dataObject?.OtherReferralSource ?? '',
    PaymentMethod: dataObject?.PaymentMethod ? { id: dataObject.PaymentMethod, text: dataObject.PaymentMethod } : { id: 'Cash', text: 'Cash' },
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
    ReasonForVisit: '',
    Department: null,
    PreferredDoctor: null,
    AppointmentDateTime: new Date(),
    Remarks: ''
  };

  const validationSchema = Yup.object().shape({
    Mobile: Yup.string()
      .required('Mobile number is required')
      .matches(/^[6-9]{1}[0-9]{9}$/, 'Invalid Indian mobile number'),
    Name: Yup.string().required('Name is required'),
    Age: Yup.number().required('Age is required'),
    CareOf: Yup.string().required('CareOf is required'),
    // DateOfBirth: Yup.date()
    //   .max(new Date(), 'Date of birth cannot be in the future') // Ensures the date is not in the future
    //   .required('Date of birth is required'),
    Email: Yup.string().email('Invalid email format').nullable(),
    AltContactNumber: Yup.string().matches(/^[6-9]{1}[0-9]{9}$/, 'Invalid Indian mobile number').nullable(),
    CurrentAddress: Yup.string().required('Current address is required'),
    EcContactNumber: Yup.string()
      .matches(/^[6-9]{1}[0-9]{9}$/, 'Invalid Indian mobile number')
      .nullable(),
    // NationalID: Yup.string()
    //   .when('NationalIDType.text', {
    //     is: 'Aadhar', // only validate if idType is 'Aadhar'
    //     then: Yup.string()
    //       .required('ID number is required')
    //       .matches(
    //         /^[2-9]{1}[0-9]{3}[0-9]{4}[0-9]{4}$/,
    //         'Please enter a valid Aadhar number'
    //       ),
    //     otherwise: Yup.string(), // no validation if idType is not 'Aadhar'
    //   }),
    // NationalID: Yup.string()
    //   .when('NationalIDType', {
    //     is: (idType) => !isEmpty(idType.text), // Check if text in NationalIDType is not empty
    //     then: Yup.string()
    //       .when('NationalID', {
    //         is: (idNumber) => idNumber && idNumber.length > 0, // Only make required if user enters data
    //         then: Yup.string().required('ID number is required')
    //       })
    //   })
    //   .when('NationalIDType.text', {
    //     is: 'Aadhar',
    //     then: ID_VALIDATION_SCHEMAS.aadhar
    //   })
    //   .when('NationalIDType.text', {
    //     is: 'PAN',
    //     then: ID_VALIDATION_SCHEMAS.pan
    //   })
    //   .when('NationalIDType.text', {
    //     is: 'Driving License',
    //     then: ID_VALIDATION_SCHEMAS.drivingLicense
    //   })
    //   .when('NationalIDType.text', {
    //     is: 'Voter ID',
    //     then: ID_VALIDATION_SCHEMAS.voterId
    //   })
    //   .when('NationalIDType.text', {
    //     is: 'Passport',
    //     then: ID_VALIDATION_SCHEMAS.passport
    //   }),
    Department: Yup.object().shape({
      id: Yup.number().integer(),
      text: Yup.string(),
    }).nullable().required('Department is Required'),
    AppointmentDateTime: Yup.date().nullable().required('Appointment DateTime required'),
    ReasonForVisit: Yup.string().nullable().required('Reason for visit is required'),
    Remarks: Yup.string().nullable(),
  });

  let formBody = null;

  formBody = (
    <>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmitForm}
        // enableReinitialize
      >
        {({ values, handleChange, setFieldValue, handleSubmit, setValues, handleBlur, touched, errors }) => (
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
                    Visit Details (OPD Registration)
                  </Box>
                }
                bodyPadding={3}
                body={
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={3} lg={3}>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Reason for Visit"
                        label="Reason for Visit *"
                        name="ReasonForVisit"
                        onChange={handleChange}
                        value={values.ReasonForVisit}
                        onBlur={handleBlur}
                        error={Boolean(touched.ReasonForVisit && errors.ReasonForVisit)}
                        helperText={touched.ReasonForVisit && errors.ReasonForVisit}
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
                      <RemoteDataAutoComplete
                        label={t('Preferred Doctor')}
                        placeholder={t('Placeholder_Selectanoption')}
                        objectType={searchTypes.Doctors}
                        serverFilter
                        fetcher={autoCompleteDataFetcher}
                        name="PreferredDoctor"
                        selectedItem={values.PreferredDoctor}
                        onSelectedItemChanged={(val) => setFieldValue('PreferredDoctor', val)}
                      />
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <DateTimePicker
                        label={t('Appointment Date Time *')}
                        name="AppointmentDateTime"
                        shouldDisableTime={() => false}
                        onChange={(val) => setFieldValue('AppointmentDateTime', val)}
                        renderInput={(params) => <TextField
                          onBlur={handleBlur}
                          error={Boolean(touched.AppointmentDateTime && errors.AppointmentDateTime)}
                          helperText={touched.AppointmentDateTime && String(errors.AppointmentDateTime)}
                          {...params}
                          size="small"
                          fullWidth
                        />}
                        disableMaskedInput
                        disablePast
                        value={values.AppointmentDateTime}
                      />
                    </Grid>
                    <Grid item xs={12} md={6} lg={6}>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Remarks"
                        label="Remarks"
                        name="Remarks"
                        onChange={handleChange}
                        value={values.Remarks}
                      />
                    </Grid>
                    <Grid item xs={12} sx={{ display: 'flex' }}>
                      <Button
                        size="small"
                        onClick={() => handleOnClickOPDBook(values)}
                        variant="contained"
                        disabled={isEmpty(values.ReasonForVisit) || isEmpty(values.Department) || values.AppointmentDateTime === null}
                      >
                        Book Appointment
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
                      label="Registration For"
                      name="RegistrationFor"
                      selectedItem={values.RegistrationFor}
                      onSelectedItemChanged={(newVal) => setFieldValue('RegistrationFor', newVal)}
                      options={REGISTRATION_FOR_OPTIONS.map((data) => ({ text: data }))}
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
                      onChange={handleChange}
                      value={values.Age}
                      onBlur={handleBlur}
                      error={Boolean(touched.Age && errors.Age)}
                      helperText={touched.Age && errors.Age}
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
                      selectedItem={values.Gender}
                      onSelectedItemChanged={(newVal) => setFieldValue('Gender', newVal)}
                      options={GENDER_OPTIONS.map((data) => ({ id: data, text: data }))}
                    />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <FixedOptionsAutoComplete
                      label="Nationality"
                      name="Nationality"
                      options={NATIONALITY_OPTIONS.map((data) => ({ id: data, text: data }))}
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
                      options={MARITAL_STATUS_OPTIONS.map((data) => ({ id: data, text: data }))}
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
                              setFieldValue('PermanentAddress', values.CurrentAddress);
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
                      options={NATIONAL_ID_TYPES.map((data) => ({ id: data, text: data }))}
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
                      options={PAYMENT_METHODS.map((data) => ({ id: data, text: data }))}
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
                      options={RELATIONSHIP_OPTIONS.map((data) => ({ id: data, text: data }))}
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
                      options={BLOOD_GROUP_OPTIONS.map((data) => ({ id: data, text: data }))}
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
                    Visit Details (OPD Registration)
                  </Box>
                }
                bodyPadding={3}
                body={
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={3} lg={3}>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Reason for Visit"
                        label="Reason for Visit"
                        name="ReasonForVisit"
                        onChange={handleChange}
                        value={values.ReasonForVisit}
                        onBlur={handleBlur}
                        error={Boolean(touched.ReasonForVisit && errors.ReasonForVisit)}
                        helperText={touched.ReasonForVisit && errors.ReasonForVisit}
                      />
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <RemoteDataAutoComplete
                        label={t('Department')}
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
                      <RemoteDataAutoComplete
                        label={t('Preferred Doctor')}
                        placeholder={t('Placeholder_Selectanoption')}
                        objectType={searchTypes.Doctors}
                        serverFilter
                        fetcher={autoCompleteDataFetcher}
                        name="PreferredDoctor"
                        selectedItem={values.PreferredDoctor}
                        onSelectedItemChanged={(val) => setFieldValue('PreferredDoctor', val)}
                      />
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <DateTimePicker
                        label={t('Appointment Date Time')}
                        name="AppointmentDateTime"
                        shouldDisableTime={() => false}
                        onChange={(val) => setFieldValue('AppointmentDateTime', val)}
                        disablePast
                        renderInput={(params) => <TextField
                          onBlur={handleBlur}
                          error={Boolean(touched.AppointmentDateTime && errors.AppointmentDateTime)}
                          helperText={touched.AppointmentDateTime && errors.AppointmentDateTime}
                          {...params}
                          size="small"
                          fullWidth
                        />}
                        disableMaskedInput
                        value={values.AppointmentDateTime}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        multiline
                        minRows={3}
                        size="small"
                        placeholder="Remarks"
                        label="Remarks"
                        name="Remarks"
                        onChange={handleChange}
                        value={values.Remarks}
                      />
                    </Grid>
                  </Grid>
                }
              />
            </IF>
            <Box sx={{ height: '20px' }}>&nbsp;</Box>
            <Box sx={{ textAlign: 'right', p: 1 }}>
              <Button variant="outlined" sx={{ mr: 1 }} size="small">Cancel</Button>
              <Button
                size="small"
                variant="contained"
                onClick={handleSubmit}
                startIcon={<AddIcon fontSize="small" />}
              >
                Book Appointment
              </Button>
            </Box>
          </form>
        )}

      </Formik>
      <IF condition={openPaymentModal}>
        <PaymentQRModal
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
      title="OPD Registration"
      headerText="OPD Registration"
      breadcrumbsLinks={breadcrumbsLinks}
      BodyComponent={formBody}
    />
  );
};

export default OPDRegistration;
