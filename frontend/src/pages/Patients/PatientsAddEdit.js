import { Box, Button, Checkbox, FormControlLabel, Grid, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import WidgetCard from '../../components/Cards/WidgetCard/WidgetCard';
import DetailPageLayout from '../../components/layouts/DetailPageLayout/DetailPageLayout';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BLOOD_GROUP_OPTIONS,
  GENDER_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  NATIONAL_ID_TYPES,
  NATIONALITY_OPTIONS,
  PAYMENT_METHODS,
  REFERREL_SOURCE,
  REGISTRATION_FOR_OPTIONS,
  RELATIONSHIP_OPTIONS
} from '../../utils/constants/FormOptions.Constants';
import FixedOptionsAutoComplete from '../../components/AutoComplete/CustomAutoComplete/FixedOptionsAutoComplete';
import { DatePicker, DateTimePicker } from '@mui/x-date-pickers';
import { Formik } from 'formik';
import toast from 'react-hot-toast';
import RemoteDataAutoComplete from '../../components/AutoComplete/CustomAutoComplete/RemoteDataAutoComplete';
import { autoCompleteDataFetcher, searchTypes } from '../../services/GenericService/GenericService';
import { registerPatient } from '../../services/api/PatientApi';
import { LoadingButton } from '@mui/lab';
import * as Yup from 'yup';
import PaymentQRModal from './PaymentQR';
import IF from '../../components/ui/IF';
// import { isEmpty } from 'lodash';

const PatientAddEdit = () => {
  const [dataPayload, setDataPayload] = useState(null);
  const [openPaymentModal, setOpenPaymentModal] = useState(false);
  const [patientID, setPatientID] = useState(null);
  const [sameAsCurrentAddress, setSameAsCurrentAddress] = useState(false);

  const { t } = useTranslation();
  const breadcrumbsLinks = useMemo(
    () => (
      [
        { to: '/', text: t('Breadcrumb_Home') },
        { to: '/patients', text: 'Patients' },
        { text: 'Add Patient' },
      ]
    ),
    [t]
  );

  // const handleSubmitForm = async (values, { setErrors, setStatus, setSubmitting }) => {
  const handleSubmitForm = async (values, { resetForm }) => {
    const payload = {
      Mobile: values.Mobile,
      Name: values.Name,
      RegistrationFor: values.RegistrationFor?.text,
      Email: values.Email,
      Gender: values.Gender?.text,
      Age: values.Age,
      CareOf: values.CareOf ?? '',
      DateOfBirth: values.DateOfBirth ?? null,
      Occupation: values.Occupation,
      AltContact: values.AltContactNumber,
      MaritalStatus: values.MaritalStatus?.text0,
      CurrentAddress: values.CurrentAddress,
      PermanentAddress: values.PermanentAddress,
      NationalIDType: values.NationalIDType?.text,
      NationalIDNumber: values.NationalID,
      ReferrelSource: values.ReferrelSource?.text,
      OtherReferralSource: values?.OtherReferralSource ?? '',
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
        if (values.ReasonForVisit && values.AppointmentDateTime) {
          setPatientID(resp.ID);
          setDataPayload({ ...payload, PatientID: resp.ID });
          setOpenPaymentModal(true);
        } else {
          toast.success('Patient registration successful');
        }
        resetForm();
      }
    } catch (err) {
      console.log('Error', err);
    }
  };

  const togglePaymentModal = () => {
    setOpenPaymentModal(!openPaymentModal);
  };

  const initialValues = {
    Mobile: '',
    RegistrationFor: { id: 'Self', text: 'Self' },
    Name: '',
    Age: '',
    DateOfBirth: null,
    Gender: null,
    CareOf: '',
    Nationality: { id: 'Indian', text: 'Indian' },
    Email: '',
    Occupation: '',
    AltContactNumber: '',
    MaritalStatus: { id: 'Married', text: 'Married' },
    CurrentAddress: '',
    PermanentAddress: '',
    NationalIDType: { id: 'Aadhar', text: 'Aadhar' },
    NationalID: '',
    ReferrelSource: null,
    OtherReferralSource: '',
    PaymentMethod: { id: 'Cash', text: 'Cash' },
    EcName: '',
    EcRelationship: null,
    EcContactNumber: '',
    KnownAllergies: '',
    ChronicDiseases: '',
    CurrentMedications: '',
    PastSurgeries: '',
    FamilyMedicalHistory: '',
    PreviousHospitalizationDate: null,
    PreviousHospitalizationDetails: '',
    ReasonForVisit: '',
    Department: null,
    PreferredDoctor: null,
    AppointmentDateTime: new Date(),
    Remarks: ''
  };

  // const ID_VALIDATION_SCHEMAS = {
  //   aadhar: Yup.string()
  //     .matches(/^\d{12}$/, 'Aadhar number must be exactly 12 digits'),

  //   pan: Yup.string()
  //     .matches(/^[A-Z]{5}\d{4}[A-Z]{1}$/, 'PAN must be in the format XXXXX1234X'),

  //   drivingLicense: Yup.string()
  //     .matches(/^[A-Z0-9]{15,16}$/, 'Driving License must be 15-16 characters long and alphanumeric'),

  //   passport: Yup.string()
  //     .matches(/^[A-Z]{1}\d{7}$/, 'Passport must be in the format A1234567'),
  //   voterId: Yup.string()
  //     .matches(/^[A-Z0-9]{8,10}$/, 'Voter ID must be 8-10 alphanumeric characters')
  // };

  const validationSchema = Yup.object().shape({
    Mobile: Yup.string()
      .matches(/^[6-9]{1}[0-9]{9}$/, 'Invalid Indian mobile number')
      .length(10, 'Phone number must be 10 digits')
      .required('Phone number is required'),
    Name: Yup.string().required('Name is required'),
    Age: Yup.number().required('Age is required'),
    CareOf: Yup.string().required('Care Of is required'),
    // DateOfBirth: Yup.date()
    //   .max(new Date(), 'Date of birth cannot be in the future') // Ensures the date is not in the future
    //   .required('Date of birth is required'),
    Gender: Yup.object().shape({
      id: Yup.string(),
      text: Yup.string(),
    }).required('Gender is Required').nullable(),
    Email: Yup.string().email('Invalid email format').nullable(),
    AltContactNumber: Yup.string().matches(/^[6-9]{1}[0-9]{9}$/, 'Invalid Indian mobile number').nullable(),
    CurrentAddress: Yup.string().required('Current address is required'),
    EcContactNumber: Yup.string()
      .matches(/^[6-9]{1}[0-9]{9}$/, 'Invalid Indian mobile number')
      .nullable(),
    // NationalID: Yup.string()
    //   .when('NationalIDType', {
    //     is: (idType) => !isEmpty(idType),
    //     then: Yup.string()
    //       .when('NationalID', {
    //         is: (idNumber) => idNumber && idNumber.length > 0, // Only make required if user enters data
    //         then: Yup.string().required('ID number is required') // Only then make it required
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
    KnownAllergies: Yup.string().nullable(),
    ChronicDiseases: Yup.string().nullable(),
    CurrentMedications: Yup.string().nullable(),
    PastSurgeries: Yup.string().nullable(),
    FamilyMedicalHistory: Yup.string().nullable(),
    PreviousHospitalizationDate: Yup.date().nullable(),
    PreviousHospitalizationDetails: Yup.string().nullable(),
    Department: Yup.object().shape({
      id: Yup.number().integer(),
      text: Yup.string(),
    }).required('Department is required').nullable(),
    AppointmentDateTime: Yup.date().nullable(),
    Remarks: Yup.string().nullable(),
  });

  let formBody = null;

  formBody = (
    <>
      {/* <Typography sx={{ mb: 1 }} variant="h6">Add Patient Details</Typography> */}
      <Formik
        // enableReinitialize
        initialValues={initialValues}
        onSubmit={handleSubmitForm}
        validationSchema={validationSchema}
      >
        {({ values, handleChange, setFieldValue, handleSubmit, isSubmitting, handleBlur, errors, touched }) => {
          console.log('errr', errors);
          return (
            <form onSubmit={handleSubmit}>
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
                        placeholder="Mobile Number"
                        label="Mobile *"
                        name="Mobile"
                        value={values.Mobile}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={Boolean(touched.Mobile && errors.Mobile)}
                        helperText={touched.Mobile && errors.Mobile}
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
                        error={touched.Name && errors.Name}
                        helperText={touched.Name && errors.Name}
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
                        type="number"
                        value={values.Age}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.Age && errors.Age}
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
                          // error={touched.DateOfBirth && errors.DateOfBirth}
                          // helperText={touched.DateOfBirth && errors.DateOfBirth}
                        />}
                        disableMaskedInput={false}
                      />
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <FixedOptionsAutoComplete
                        required
                        label="Gender"
                        name="Gender"
                        selectedItem={values.Gender}
                        onSelectedItemChanged={(newVal) => setFieldValue('Gender', newVal)}
                        options={GENDER_OPTIONS.map((data) => ({ text: data }))}
                        onBlur={handleBlur}
                        error={Boolean(touched.Gender && errors.Gender)}
                        helperText={touched.Gender && errors.Gender}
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
                        error={Boolean(touched.Email && errors.Email)}
                        helperText={touched.Email && errors.Email}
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
                        onBlur={handleBlur}
                        error={touched.AltContactNumber && errors.AltContactNumber}
                        helperText={touched.AltContactNumber && errors.AltContactNumber}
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
                        error={Boolean(touched.CurrentAddress && errors.CurrentAddress)}
                        helperText={errors.CurrentAddress && errors.CurrentAddress}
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
                        disabled={sameAsCurrentAddress}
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
                        placeholder="ID Number"
                        label="National ID / Passport Number *"
                        value={values.NationalID}
                        onChange={handleChange}
                      />
                    </Grid>
                    <Grid item xs={12} md={3} lg={3}>
                      <FixedOptionsAutoComplete
                        label="Referral Source"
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
                        onBlur={handleBlur}
                        error={Boolean(touched.EcContactNumber && errors.EcContactNumber)}
                        helperText={touched.EcContactNumber && errors.EcContactNumber}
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
                        multiline
                        fullWidth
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
                    <Grid item xs={12} md={6} lg={6}>
                      <TextField
                        fullWidth
                        size="small"
                        placeholder="Reason for Visit"
                        label="Reason for Visit"
                        name="ReasonForVisit"
                        onChange={handleChange}
                        value={values.ReasonForVisit}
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
                        disablePast
                        onChange={(val) => setFieldValue('AppointmentDateTime', val)}
                        renderInput={(params) => <TextField {...params} size="small" fullWidth />}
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
              <Box sx={{ height: '20px' }}>&nbsp;</Box>
              <Box sx={{ textAlign: 'right', p: 1 }}>
                <Button variant="outlined" sx={{ mr: 1 }} size="small">Cancel</Button>
                <LoadingButton
                  size="small"
                  variant="contained"
                  onClick={handleSubmit}
                  loading={isSubmitting}
                  loadingPosition="start"
                  disabled={isSubmitting}
                  startIcon={<AddIcon fontSize="small" />}
                >
                  Create Profile
                </LoadingButton>
              </Box>
            </form>
          );
        }}

      </Formik>
      <IF condition={openPaymentModal}>
        <PaymentQRModal
          patientID={patientID}
          open={openPaymentModal}
          onClose={togglePaymentModal}
          opdInfo={{ ...dataPayload, PatientID: patientID }}
        />
      </IF>
    </>
  );

  return (
    <DetailPageLayout
      title="Add Patient"
      headerText="Add Patient"
      breadcrumbsLinks={breadcrumbsLinks}
      BodyComponent={formBody}
    />
  );
};

export default PatientAddEdit;
