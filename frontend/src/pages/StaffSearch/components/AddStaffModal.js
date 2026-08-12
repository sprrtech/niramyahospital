import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, TextField, Typography } from '@mui/material';
import React, { useState } from 'react';
import { Add, Close as CloseIcon } from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers';
import { addNewStaff } from '../../../services/api/StaffApi';
import toast from 'react-hot-toast';
import { LoadingButton } from '@mui/lab';
import FixedOptionsAutoComplete from '../../../components/AutoComplete/CustomAutoComplete/FixedOptionsAutoComplete';
import { GENDER_OPTIONS, MARITAL_STATUS_OPTIONS, NATIONALITY_OPTIONS, RELATIONSHIP_OPTIONS } from '../../../utils/constants/FormOptions.Constants';
import { useNavigate } from 'react-router-dom';
import RemoteDataAutoComplete from '../../../components/AutoComplete/CustomAutoComplete/RemoteDataAutoComplete';
import { autoCompleteDataFetcher, searchTypes } from '../../../services/GenericService/GenericService';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const AddStaffModal = ({ open, onClose, onSuccess }) => {
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);

  const validationSchema = Yup.object().shape({
    Name: Yup.string().required('Name is required'),
    Gender: Yup.object().shape({
      text: Yup.string().required('Gender is required'),
    }),
    Email: Yup.string().email('Invalid email').required('Email is required'),
    Phone: Yup.string()
      .matches(/^[6-9]{1}[0-9]{9}$/, 'Invalid Indian mobile number')
      .length(10, 'Phone number must be 10 digits')
      .required('Phone number is required'),
  });

  const formik = useFormik({
    initialValues: {
      Name: '',
      Phone: '',
      DateOfBirth: null,
      Gender: null,
      MaritalStatus: null,
      Nationality: null,
      Email: '',
      Address: '',
      EcName: '',
      EcRelationship: null,
      EcContact: '',
      JobTitle: '',
      Department: null,
      JoinDate: new Date(),
      EmploymentType: null,
      Manager: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        const {
          Name,
          Phone,
          DateOfBirth,
          Gender,
          MaritalStatus,
          Nationality,
          Email,
          Address,
          EcName,
          EcRelationship,
          EcContact,
          JobTitle,
          Department,
          JoinDate,
          EmploymentType,
          Manager,
        } = values;

        const staffPayload = {
          Name,
          Phone,
          DateOfBirth,
          Gender: Gender?.text,
          MaritalStatus: MaritalStatus?.text,
          Nationality: Nationality?.text,
          Email,
          Address,
          EcName,
          EcRelationship: EcRelationship?.text,
          EcContact,
          JobTitle,
          Department: Department?.text,
          JoinDate,
          EmploymentType: EmploymentType?.text,
          Manager,
        };

        setIsProcessing(true);
        const response = await addNewStaff(staffPayload);
        if (response) {
          toast.success('Staff added successfully');
          setIsProcessing(false);
          onClose();
          onSuccess();
          navigate(`/staff/${response}/edit`);
        }
      } catch (err) {
        setIsProcessing(false);
        console.log('Error', err);
      }
    },
  });

  const handleFieldChange = (fieldName, value) => {
    formik.setFieldValue(fieldName, value);
  };

  return (
    <Dialog
      sx={{
        '& .MuiDialog-paper': { width: '60%', maxHeight: 600, minHeight: 500 },
      }}
      maxWidth="lg"
      fullWidth
      open={open}
      onClose={onClose}
    >
      <DialogTitle>
        <Box sx={{ justifyContent: 'space-between', display: 'flex' }}>
          <Typography color="textPrimary" variant="h6">
            Add New Staff
          </Typography>
          <IconButton size="small" onClick={onClose}>
            <CloseIcon fontSize="medium" />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        <form onSubmit={formik.handleSubmit}>
          <Grid container padding={2} spacing={2}>
            <Grid item xs={12}>
              <Typography variant="h6">Personal Information</Typography>
            </Grid>
            <Grid item xs={3}>
              <TextField
                fullWidth
                label="Full Name"
                name="Name"
                size="small"
                value={formik.values.Name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.Name && Boolean(formik.errors.Name)}
                helperText={formik.touched.Name && formik.errors.Name}
              />
            </Grid>
            <Grid item xs={3}>
              <DatePicker
                label="Date of Birth"
                name="DateOfBirth"
                value={formik.values.DateOfBirth}
                inputFormat="dd/MM/yyyy"
                onChange={(val) => handleFieldChange('DateOfBirth', val)}
                disableFuture
                renderInput={(params) => (
                  <TextField
                    fullWidth
                    {...params}
                    size="small"
                    name="DateOfBirth"
                  />
                )}
                disableMaskedInput={false}
              />
            </Grid>
            <Grid item xs={3}>
              <FixedOptionsAutoComplete
                required
                label="Gender"
                name="Gender"
                selectedItem={formik.values.Gender}
                onSelectedItemChanged={(newVal) => handleFieldChange('Gender', newVal)}
                options={GENDER_OPTIONS.map((data) => ({ text: data }))}
                error={formik.touched.Gender && Boolean(formik.errors.Gender)}
                helperText={formik.touched.Gender && formik.errors.Gender}
              />
            </Grid>
            <Grid item xs={3}>
              <FixedOptionsAutoComplete
                label="Marital Status"
                name="MaritalStatus"
                options={MARITAL_STATUS_OPTIONS.map((data) => ({ id: data, text: data }))}
                selectedItem={formik.values.MaritalStatus}
                onSelectedItemChanged={(newVal) => handleFieldChange('MaritalStatus', newVal)}
              />
            </Grid>
            <Grid item xs={3}>
              <FixedOptionsAutoComplete
                label="Nationality"
                name="Nationality"
                options={NATIONALITY_OPTIONS.map((data) => ({ id: data, text: data }))}
                selectedItem={formik.values.Nationality}
                onSelectedItemChanged={(newVal) => handleFieldChange('Nationality', newVal)}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6">Contact Information</Typography>
            </Grid>
            <Grid item xs={3}>
              <TextField
                fullWidth
                label="Phone"
                name="Phone"
                size="small"
                value={formik.values.Phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.Phone && Boolean(formik.errors.Phone)}
                helperText={formik.touched.Phone && formik.errors.Phone}
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                fullWidth
                label="Email"
                name="Email"
                size="small"
                value={formik.values.Email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.Email && Boolean(formik.errors.Email)}
                helperText={formik.touched.Email && formik.errors.Email}
              />
            </Grid>
            <Grid item xs={6}>
              &nbsp;
            </Grid>
            <Grid item xs={6}>
              <TextField
                multiline
                minRows={3}
                fullWidth
                label="Address"
                name="Address"
                size="small"
                value={formik.values.Address}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="h6">Employment Information</Typography>
            </Grid>
            <Grid item xs={3}>
              <TextField
                fullWidth
                label="Job Title"
                name="JobTitle"
                size="small"
                value={formik.values.JobTitle}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={3}>
              <RemoteDataAutoComplete
                label="Department"
                placeholder="Select an option"
                objectType={searchTypes.Departments}
                serverFilter
                fetcher={autoCompleteDataFetcher}
                name="Department"
                selectedItem={formik.values.Department}
                onSelectedItemChanged={(val) => handleFieldChange('Department', val)}
              />
            </Grid>
            <Grid item xs={3}>
              <DatePicker
                label="Join Date"
                name="JoinDate"
                value={formik.values.JoinDate}
                inputFormat="dd/MM/yyyy"
                onChange={(val) => handleFieldChange('JoinDate', val)}
                disableFuture
                renderInput={(params) => (
                  <TextField
                    fullWidth
                    {...params}
                    size="small"
                    name="JoinDate"
                  />
                )}
                disableMaskedInput={false}
              />
            </Grid>
            <Grid item xs={3}>
              <FixedOptionsAutoComplete
                label="EmploymentType"
                name="EmploymentType"
                options={['Full Time', 'Part Time', 'Contract'].map((data) => ({ id: data, text: data }))}
                selectedItem={formik.values.EmploymentType}
                onSelectedItemChanged={(newVal) => handleFieldChange('EmploymentType', newVal)}
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                fullWidth
                label="Manager/Supervisor"
                name="Manager"
                size="small"
                value={formik.values.Manager}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="h6">Emergency Contact Information</Typography>
            </Grid>
            <Grid item xs={12} md={3} lg={3}>
              <TextField
                fullWidth
                size="small"
                placeholder="Name"
                label="Name"
                name="EcName"
                value={formik.values.EcName}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12} md={3} lg={3}>
              <FixedOptionsAutoComplete
                label="Relationship"
                options={RELATIONSHIP_OPTIONS.map((data) => ({ id: data, text: data }))}
                selectedItem={formik.values.EcRelationship}
                onSelectedItemChanged={(newVal) => handleFieldChange('EcRelationship', newVal)}
              />
            </Grid>
            <Grid item xs={12} md={3} lg={3}>
              <TextField
                fullWidth
                size="small"
                placeholder="Contact Number"
                label="Contact Number"
                name="EcContact"
                value={formik.values.EcContact}
                onChange={formik.handleChange}
              />
            </Grid>
          </Grid>
          <DialogActions>
            <Box px={1} sx={{ textAlign: 'right' }}>
              <Button sx={{ mr: 1 }} variant="outlined" size="small" onClick={onClose}>
                Close
              </Button>
              <LoadingButton
                size="small"
                variant="contained"
                type="submit"
                startIcon={<Add fontSize="small" />}
                loading={isProcessing}
                loadingPosition="start"
              >
                Add Staff
              </LoadingButton>
            </Box>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddStaffModal;
