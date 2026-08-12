import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, TextField, Typography } from '@mui/material';
import React, { useCallback, useEffect, useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import { FileDropzone } from '../../ui/FileDropzone';
import { updateAppointmentByAppointmentID } from '../../../services/api/AppointmentApi';
import toast from 'react-hot-toast';
import { isEmpty } from 'lodash';
import { Add } from '@mui/icons-material';
import IF from '../../ui/IF';
import { getReportsByAppointmentID, uploadDocument } from '../../../services/api/DocumentApi';
import ReportTable from '../ReportTable/ReportTable';

const LabActionModal = ({ open, onClose, patientInfo }) => {
  const [fileContent, setFileContent] = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [reportName, setReportName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedReports, setUploadedReports] = useState([]);

  const updatePatientAction = async () => {
    try {
      const response = await updateAppointmentByAppointmentID({ ...patientInfo, LabTestDone: true });
      if (response.IsSuccess) {
        toast.success('Updated successfully');
        console.log('response', response);
      }
    } catch (err) {
      console.log('Error', err);
    }
  };

  const fetchReportsByAppointmentID = useCallback(async () => {
    if (!patientInfo?.AppointmentID) {
      return;
    }
    try {
      const response = await getReportsByAppointmentID(patientInfo?.AppointmentID);
      setUploadedReports(response.Data);
    } catch (err) {
      console.log('Error', err);
    }
  }, [patientInfo?.AppointmentID]);

  useEffect(() => {
    fetchReportsByAppointmentID();
  }, [fetchReportsByAppointmentID]);

  const onSelectFile = async ([file = null]) => {
    setFileContent([...fileContent, {
      name: file?.name,
      file,
      CreatedOn: new Date().toISOString(),
    }]);
  };

  const handleFileUpload = async () => {
    try {
      setIsUploading(true);
      const response = await uploadDocument(fileContent[0].file, {
        reportName, AppointmentID: patientInfo?.AppointmentID, PatientID: patientInfo.PatientID
      });
      if (response.IsSuccess) {
        toast.success('Report uploaded successfully');
        setUploadedReports([...uploadedReports, reportName]);
        setReportName('');
        setShowUpload(false);
        setFileContent([]);
        fetchReportsByAppointmentID();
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

  const toggleShowUpload = () => {
    setShowUpload(!showUpload);
  };

  const testNames = patientInfo.TestDetails ? JSON.parse(patientInfo.TestDetails) : [];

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
            Upload test report for : {patientInfo.PatientName}
          </Typography>
          <IconButton size="small" onClick={onClose}>
            <CloseIcon fontSize="medium" />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ overflowY: 'hidden' }}>
        <Typography sx={{ mb: 1 }} variant="body1">Test Requested: {isEmpty(testNames) ? 'No lab test found' : testNames?.map((m) => m.ListEntryName).join(', ')}</Typography>
        <Box p={1} sx={{ textAlign: 'right' }}>
          <Button size="small" onClick={toggleShowUpload} variant="outlined" startIcon={<Add size="small" />}>Upload New Report</Button>
        </Box>
        <IF condition={showUpload}>
          <Box>
            <TextField
              size="small" sx={{ mb: 1 }} fullWidth label="Report Name*" value={reportName}
              onChange={(evt) => setReportName(evt.target.value)}
            />
            <FileDropzone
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
        <IF condition={uploadedReports?.length > 0}>
          <Box p={1}>
            <Typography>Uploaded Report</Typography>
            <ReportTable appointmentID={patientInfo?.AppointmentID} />
          </Box>
        </IF>
      </DialogContent>
      <DialogActions>
        <Box onClick={onClose} px={1} sx={{ textAlign: 'right' }}>
          <Button sx={{ mr: 1 }} variant="outlined" size="small">
            Close
          </Button>
          <Button onClick={updatePatientAction} variant="contained" size="small">
            Done
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default LabActionModal;
