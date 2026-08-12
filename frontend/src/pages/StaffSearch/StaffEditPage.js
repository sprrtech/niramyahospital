import { Box, Button, Grid, Skeleton, TextField, Typography } from '@mui/material';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DatePicker } from '@mui/x-date-pickers';
import DetailPageLayout from '../../components/layouts/DetailPageLayout/DetailPageLayout';
import FixedOptionsAutoComplete from '../../components/AutoComplete/CustomAutoComplete/FixedOptionsAutoComplete';
import { GENDER_OPTIONS, MARITAL_STATUS_OPTIONS, NATIONALITY_OPTIONS, RELATIONSHIP_OPTIONS } from '../../utils/constants/FormOptions.Constants';
import { useParams } from 'react-router-dom';
import { getStaffByStaffID, updateStaff } from '../../services/api/StaffApi';
import { LoadingButton } from '@mui/lab';
import { Add, Cancel, Save, Upload } from '@mui/icons-material';
import toast from 'react-hot-toast';
import { getImageBlobUrl, uploadPhoto } from '../../services/api/DocumentApi';
import { FileDropzone } from '../../components/ui/FileDropzone';
import IF from '../../components/ui/IF';
import { v4 as uuidv4 } from 'uuid';
import { getLinkTableData } from '../../services/api/MasterDataApi';
import { autoCompleteDataFetcher, searchTypes } from '../../services/GenericService/GenericService';
import RemoteDataAutoComplete from '../../components/AutoComplete/CustomAutoComplete/RemoteDataAutoComplete';

const StaffEditPage = () => {
  const { id: staffID } = useParams();
  const [isUpdating, setIsUpdating] = useState(false);
  const [fileContent, setFileContent] = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [photoName, setPhotoName] = useState('');
  const [isLoadingContent, setIsLoadingContent] = useState(true);
  const [showUploadButton, setShowUploadButton] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const [staffObject, setStaffObject] = useState({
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
  });

  const breadcrumbsLinks = useMemo(
    () => (
      [
        { to: '/', text: 'Home' },
        { to: '/staff', text: 'Staffs' },
        { text: 'Staff Edit' },
      ]
    ),
    []
  );

  const getStaffInfoByStaffID = useCallback(async (abortController) => {
    if (!staffID) {
      return;
    }

    try {
      const response = await getStaffByStaffID(staffID, abortController);
      if (response) {
        setStaffObject({
          ...response,
          Gender: response?.Gender ? { id: response?.Gender, text: response?.Gender } : null,
          Department: response?.Department ? { id: response?.Department, text: response?.Department } : null,
          Nationality: response?.Nationality ? { id: response?.Nationality, text: response?.Nationality } : null,
          MaritalStatus: response?.MaritalStatus ? { id: response?.MaritalStatus, text: response?.MaritalStatus } : null,
          EcRelationship: response?.EcRelationship ? { id: response?.EcRelationship, text: response?.EcRelationship } : null,
        });
      }
    } catch (err) {
      console.log('Error', err);
    }
  }, [staffID]);

  const fetchLinkTableData = useCallback(async (abortController) => {
    if (!staffID) {
      return;
    }
    try {
      const response = await getLinkTableData({
        Source: 'Staff',
        SourceID: staffID,
        Target: 'Photo',
      }, abortController);
      if (response) {
        setPhotoName(response?.TargetValue);
        setIsLoadingContent(false);
      }
    } catch (err) {
      console.log('Error', err);
    }
  }, [staffID]);

  useEffect(() => {
    const abortController = new AbortController();
    if (photoName) {
      getImageBlobUrl(photoName, abortController)
        .then(setImageSrc)
        .catch(console.error);
      setIsLoadingContent(false);
    }

    return () => abortController.abort();
  }, [photoName]);

  useEffect(() => {
    const abortController = new AbortController();
    getStaffInfoByStaffID(abortController);
    fetchLinkTableData(abortController);
  }, [fetchLinkTableData, getStaffInfoByStaffID]);

  const handleUpdateRecord = async () => {
    try {
      const updatePayload = {
        ...staffObject,
        MaritalStatus: staffObject?.MaritalStatus?.text,
        Department: staffObject?.Department?.text,
        EcRelationship: staffObject?.EcRelationship?.text,
        Gender: staffObject?.Gender?.text,
        EmploymentType: staffObject?.EmploymentType?.text,
        Nationality: staffObject?.Nationality?.text,
      };
      setIsUpdating(true);

      const response = await updateStaff(updatePayload);
      if (response.IsSuccess) {
        toast.success('Updated successfully');
      }
      setIsUpdating(false);
    } catch (err) {
      setIsUpdating(false);
      toast.error('Something went wrong');
      console.log('Error', err);
    }
  };

  const handleFieldChange = (fieldName, value) => {
    setStaffObject((prev) => ({ ...prev, [fieldName]: value }));
  };

  const onSelectFile = async ([file = null]) => {
    if (file && file?.type?.startsWith('image/')) {
      const imageURL = URL.createObjectURL(file);
      setImageSrc(imageURL);
    } else {
      setImageSrc(null);
    }
    setShowUploadButton(true);
    setFileContent([...fileContent, {
      name: file?.name,
      file,
      CreatedOn: new Date().toISOString(),
    }]);
  };

  const toggleShowUpload = () => {
    setShowUpload(!showUpload);
  };

  const handleFileUpload = async () => {
    try {
      setIsUploading(true);
      const response = await uploadPhoto(fileContent[0].file, {
        StaffID: staffID,
        FileName: uuidv4()
      });
      if (response.IsSuccess) {
        toast.success('Report uploaded successfully');
        setFileContent([]);
        setShowUpload(false);
      }
      setIsUploading(false);
    } catch (err) {
      setIsUploading(false);
      toast.error('Something went wrong!');
      console.log('Error', err);
    }
  };

  const handleRemoveFile = (fileToDelete) => {
    const newList = fileContent.filter((_file) => _file.name !== fileToDelete.name);
    setFileContent(newList);
  };

  return (
    <DetailPageLayout
      title="Staff Edit"
      headerText="Staff Edit"
      breadcrumbsLinks={breadcrumbsLinks}
      BodyComponent={
        <>
          <Grid container padding={2} spacing={2}>
            <Grid container>
              <Grid item xs={9}>
                <Grid container spacing={2} padding={2}>
                  <Grid item xs={12}>
                    <Typography variant="h6">Personal Information</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Full Name"
                      name="Name"
                      size="small"
                      value={staffObject.Name}
                      onChange={(evt) => handleFieldChange('Name', evt.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <DatePicker
                      label="Date of Birth"
                      name="DateOfBirth"
                      value={staffObject.JoinDate}
                      inputFormat="dd/MM/yyyy"
                      onChange={(val) => handleFieldChange('DateOfBirth', val)}
                      disableFuture
                      renderInput={(params) => <TextField
                        fullWidth
                        {...params}
                        size="small"
                        name="DateOfBirth"
                      />}
                      disableMaskedInput={false}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <FixedOptionsAutoComplete
                      required
                      label="Gender"
                      name="Gender"
                      selectedItem={staffObject.Gender}
                      onSelectedItemChanged={(newVal) => handleFieldChange('Gender', newVal)}
                      options={GENDER_OPTIONS.map((data) => ({ text: data }))}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <FixedOptionsAutoComplete
                      label="Marital Status"
                      name="MaritalStatus"
                      options={MARITAL_STATUS_OPTIONS.map((data) => ({ id: data, text: data }))}
                      selectedItem={staffObject.MaritalStatus}
                      onSelectedItemChanged={(newVal) => handleFieldChange('MaritalStatus', newVal)}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <FixedOptionsAutoComplete
                      label="Nationality"
                      name="Nationality"
                      options={NATIONALITY_OPTIONS.map((data) => ({ id: data, text: data }))}
                      selectedItem={staffObject.Nationality}
                      onSelectedItemChanged={(newVal) => handleFieldChange('Nationality', newVal)}
                    />
                  </Grid>
                </Grid>
              </Grid>
              <Grid item xs={3}>
                <Grid container spacing={2} padding={2}>
                  <Grid item xs={12}>
                    <Typography sx={{ textAlign: 'center' }} variant="h6">Photo</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <IF condition={showUpload && !showUploadButton}>
                      <Box>
                        <FileDropzone
                          hideFileList
                          files={fileContent ?? []}
                          onDrop={onSelectFile}
                          maxSize={5242880}
                          hideRemoveAll
                          onRemove={handleRemoveFile}
                          onUpload={handleFileUpload}
                          uploading={isUploading}
                        />
                      </Box>
                    </IF>
                    <IF condition={!showUpload || showUploadButton}>
                      <Box sx={{ textAlign: 'center' }}>
                        {!isLoadingContent && <Box
                          component="img"
                          src={imageSrc}
                          alt="hello"
                          height="180"
                          width="120"
                          sx={{ minHeight: 180, minWidth: 120, height: 180, width: 160, border: '1px solid red' }}
                        />}
                        {isLoadingContent && <Skeleton animation="wave" sx={{ height: 180, width: 120 }} />}
                      </Box>
                    </IF>
                    {!showUploadButton && (
                      <Box sx={{ textAlign: 'center', pt: 0.5 }}>
                        <Button size="small" onClick={toggleShowUpload} variant="outlined" startIcon={showUpload ? <Cancel fontSize="small" /> : <Add fontSize="small" />}>{showUpload ? 'Cancel Upload' : 'Edit Photo' }</Button>
                      </Box>
                    )}
                    {showUploadButton && (
                      <Box sx={{ textAlign: 'center', pt: 0.5 }}>
                        <Button size="small" onClick={handleFileUpload} variant="outlined" startIcon={<Upload fontSize="small" />}>Upload</Button>
                      </Box>
                    )}
                  </Grid>
                </Grid>
              </Grid>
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
                value={staffObject.Phone}
                onChange={(evt) => handleFieldChange('Phone', evt.target.value)}
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                fullWidth
                label="Email"
                name="Email"
                size="small"
                value={staffObject.Email}
                onChange={(evt) => handleFieldChange('Email', evt.target.value)}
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
                value={staffObject.Address}
                onChange={(evt) => handleFieldChange('Address', evt.target.value)}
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
                value={staffObject.JobTitle}
                onChange={(evt) => handleFieldChange('JobTitle', evt.target.value)}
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
                selectedItem={staffObject.Department}
                onSelectedItemChanged={(val) => handleFieldChange('Department', val)}
              />
            </Grid>
            <Grid item xs={3}>
              <DatePicker
                label="Join Date"
                name="JoinDate"
                value={staffObject.JoinDate}
                inputFormat="dd/MM/yyyy"
                onChange={(val) => handleFieldChange('JoinDate', val)}
                disableFuture
                renderInput={(params) => <TextField
                  fullWidth
                  {...params}
                  size="small"
                  name="JoinDate"
                />}
                disableMaskedInput={false}
              />
            </Grid>
            <Grid item xs={3}>
              <FixedOptionsAutoComplete
                label="EmploymentType"
                name="EmploymentType"
                options={['Full Time', 'Part Time', 'Contract'].map((data) => ({ id: data, text: data }))}
                selectedItem={staffObject.EmploymentType}
                onSelectedItemChanged={(newVal) => handleFieldChange('EmploymentType', newVal)}
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                fullWidth
                label="Manager/Supervisor"
                name="Manager"
                size="small"
                value={staffObject.Manager}
                onChange={(evt) => handleFieldChange('Manager', evt.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="h6">Emergncy Contact Information</Typography>
            </Grid>
            <Grid item xs={12} md={3} lg={3}>
              <TextField
                fullWidth
                size="small"
                placeholder="Name"
                label="EcName"
                name="EcName"
                value={staffObject.EcName}
                onChange={(evt) => handleFieldChange('EcName', evt.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={3} lg={3}>
              <FixedOptionsAutoComplete
                label="Relationship"
                options={RELATIONSHIP_OPTIONS.map((data) => ({ id: data, text: data }))}
                selectedItem={staffObject.EcRelationship}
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
                value={staffObject.EcContact}
                onChange={(evt) => handleFieldChange('EcContact', evt.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <Box p={1}>
                <LoadingButton
                  size="small"
                  startIcon={<Save fontSize="small" />}
                  onClick={handleUpdateRecord}
                  variant="contained"
                  loading={isUpdating}
                  loadingPosition="start"
                >Update
                </LoadingButton>
              </Box>
            </Grid>
          </Grid>
        </>
      }
    />
  );
};

export default StaffEditPage;
