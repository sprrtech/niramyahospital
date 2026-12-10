import {
  Box,
  Button,
  Grid,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { DateTimePicker } from '@mui/x-date-pickers';
import toast from 'react-hot-toast';
import { LabCategory } from '../../components/Table/AppointmentTable/DoctorActionModal';
import { insertLabOnlyPatient } from '../../services/api/LabPatientApi';
import IF from '../../components/ui/IF';
import PageHeader, { PageContainer } from '../../components/ui/PageHeader';
import { Card as HCCard } from '@mui/material';
import { isEmpty } from 'lodash';
import { getPatientByMobileOrPatientID } from '../../services/api/PatientApi';
import { LoadingButton } from '@mui/lab';
import { v4 as uuidv4 } from 'uuid';
import html2pdf from 'html2pdf.js';
import { format } from 'date-fns';
import { numberToWords } from '../../utils';
// import { useNavigate } from 'react-router-dom';
import PDFGenerator from './components/BillPdf';

const initialState = {
  PatientID: '',
  PatientName: '',
  Mobile: '',
  Age: '',
  Sex: '',
  ReferredBy: '',
  IdentificationDocType: '',
  IdentificationDocNumber: '',
  SampleCollectedOn: new Date(),
};

export const PATIENT_TYPE = {
  INTERNAL: 'Internal',
  EXTERNAL: 'External',
};

const BookLabTestPage = ({ onSuccess }) => {
  // const navigate = useNavigate();
  const [searchString, setSearchString] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [dataObject, setDataObject] = useState(null);
  const [formData, setFormData] = useState(initialState);
  const [selectedTests, setSelectedTests] = useState([]);
  const [bookingDone, setBookingDone] = useState(false);
  const [patientType, setPatientType] = useState(PATIENT_TYPE.INTERNAL);
  const [errors, setErrors] = useState({});

  const handleSearchStringChange = (evt) => {
    setSearchString(evt.target.value);
  };

  const searchPatient = async () => {
    setIsSearching(true);

    try {
      setIsSearching(false);
      const resp = await getPatientByMobileOrPatientID(searchString);
      if (!isEmpty(resp)) {
        setDataObject(resp);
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

  useEffect(() => {
    if (dataObject) {
      setFormData({ ...dataObject,
        PatientName: dataObject.Name,
        IdentificationDocType: dataObject?.NationalIDType,
        IdentificationDocNumber: dataObject?.NationalIDNumber,
        Sex: dataObject?.Gender
      });
    }
  }, [dataObject]);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error on change
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleChangePatientType = (evt, newVal) => {
    setPatientType(newVal);
    setFormData(initialState);
    setErrors({});
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.PatientName?.trim()) newErrors.PatientName = 'Patient Name is required';
    if (!formData.Mobile?.trim()) newErrors.Mobile = 'Mobile is required';
    else if (!/^\d{10}$/.test(formData.Mobile.trim())) newErrors.Mobile = 'Enter a valid 10-digit mobile number';
    if (!selectedTests || selectedTests.length === 0) newErrors.tests = 'Please select at least one test';
    return newErrors;
  };

  const generateRadiologySlip = async (bookingData) => {
    try {
      const response = await fetch('/templates/radiologySlip.html');
      let text = await response.text();

      const bookedOn = bookingData.SampleCollectedOn
        ? format(new Date(bookingData.SampleCollectedOn), 'dd-MM-yyyy HH:mm:ss')
        : format(new Date(), 'dd-MM-yyyy HH:mm:ss');

      const tests = Array.isArray(bookingData.selectedTests) ? bookingData.selectedTests : [];
      const totalAmount = tests.reduce((acc, t) => acc + (t?.Cost ?? 0), 0);
      const testRows = tests
        .map((t, i) => `<tr><td>${i + 1}</td><td>${t.ListEntryName}</td><td style="text-align:right;">&#8377; ${t.Cost ?? 0}</td></tr>`)
        .join('');

      text = text
        .replace('{{patientName}}', bookingData.PatientName ?? '')
        .replace('{{patientAge}}', bookingData.Age ?? '')
        .replace('{{patientSex}}', bookingData.Sex ?? '')
        .replace('{{patientMobile}}', bookingData.Mobile ?? '')
        .replace('{{bookingID}}', bookingData.PatientIdentifier ?? '')
        .replace('{{bookedOn}}', bookedOn)
        .replace('{{patientType}}', bookingData.PatientType ?? '')
        .replace('{{referredBy}}', bookingData.ReferredBy ?? 'NA')
        .replace('{{testRows}}', testRows)
        .replace('{{totalAmount}}', totalAmount)
        .replace('{{totalAmountWords}}', numberToWords(totalAmount));

      const options = {
        margin: [0, 10, 10, 10],
        filename: 'radiology-booking-slip.pdf',
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      };

      html2pdf()
        .set(options)
        .from(text)
        .output('blob')
        .then((pdfBlob) => {
          const pdfUrl = URL.createObjectURL(pdfBlob);
          const printWindow = window.open(pdfUrl, '_blank');
          // eslint-disable-next-line func-names
          printWindow.onload = function () {
            printWindow.print();
          };
        })
        .catch((err) => console.error('Error generating PDF:', err));
    } catch (err) {
      console.error('Error generating radiology slip:', err);
    }
  };

  const handleSubmit = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error('Please fix the errors before submitting');
      return;
    }
    const {
      PatientName,
      Mobile,
      Age,
      Sex,
      ReferredBy,
      IdentificationDocType,
      IdentificationDocNumber,
      SampleCollectedOn,
    } = formData;
    try {
      const paymentAmount = selectedTests?.reduce((acc, curr) => acc + curr?.Cost, 0);
      const patientIdentifier = uuidv4();
      const payload = {
        PatientIDText: '',
        PatientName,
        Mobile,
        Age,
        Sex,
        ReferredBy,
        IdentificationDocType,
        IdentificationDocNumber,
        PatientIdentifier: patientIdentifier,
        PatientType: patientType,
        SampleCollectedOn: SampleCollectedOn ? new Date(SampleCollectedOn).toISOString() : new Date().toISOString(),
        TestDetails: JSON.stringify(selectedTests),
        TestType: 'Radiology',
        PaymentAmount: paymentAmount,
      };
      try {
        const response = await insertLabOnlyPatient(payload);
        if (response.IsSuccess) {
          toast.success('Booking successful');
          setBookingDone(true);
          generateRadiologySlip({ ...payload, selectedTests });
          // navigate('/lab/booked-test');
        }
      } catch (err) {
        console.log('Error', err);
      }
      onSuccess?.();
    } catch (err) {
      toast.error('Something went wrong');
      console.error(err);
    }
  };

  const data = [
    { id: 1, name: 'John Doe', email: 'john@example.com', phone: '123-456-7890' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', phone: '098-765-4321' },
    // Add more data as needed
  ];

  return (
    <>
      {bookingDone && <PDFGenerator data={data} />}
      <PageContainer>
        <PageHeader
          title="Book Test for Radiology"
          subtitle="Find an existing patient or enter details for a walk-in, then choose the tests."
          breadcrumbs={[{ to: '/', text: 'Home' }, { text: 'Radiology' }, { text: 'Book a Test' }]}
        />
        <HCCard sx={{ p: { xs: 2, sm: 3 } }}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <ToggleButtonGroup
              color="primary"
              value={patientType}
              exclusive
              size="small"
              onChange={handleChangePatientType}
              aria-label="patient type"
            >
              <ToggleButton size="small" value="Internal">Internal</ToggleButton>
              <ToggleButton size="small" value="External">External</ToggleButton>
            </ToggleButtonGroup>
          </Grid>
          <IF condition={patientType === 'Internal'}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                label="Patient ID *"
                value={searchString}
                onChange={handleSearchStringChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <LoadingButton
                loading={isSearching} loadingPosition="start" onClick={searchPatient} size="small" sx={{ ml: 1 }}
                variant="contained"
              >
                Search
              </LoadingButton>
            </Grid>
          </IF>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              size="small"
              label="Patient Name *"
              value={formData?.PatientName}
              onChange={(e) => handleFieldChange('PatientName', e.target.value)}
              error={!!errors.PatientName}
              helperText={errors.PatientName}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              size="small"
              label="Mobile *"
              value={formData?.Mobile}
              onChange={(e) => handleFieldChange('Mobile', e.target.value)}
              error={!!errors.Mobile}
              helperText={errors.Mobile}
            />
          </Grid>
          <Grid item xs={6} md={2}>
            <TextField
              fullWidth
              size="small"
              label="Age"
              type="number"
              value={formData.Age}
              onChange={(e) => handleFieldChange('Age', e.target.value)}
            />
          </Grid>
          <Grid item xs={6} md={2}>
            <TextField
              fullWidth
              size="small"
              label="Sex"
              placeholder="M / F / O"
              value={formData.Sex}
              onChange={(e) => handleFieldChange('Sex', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label="Referred By"
              value={formData.ReferredBy}
              onChange={(e) => handleFieldChange('ReferredBy', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              label="ID Document Type"
              value={formData.IdentificationDocType}
              onChange={(e) => handleFieldChange('IdentificationDocType', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              label="ID Document Number"
              value={formData.IdentificationDocNumber}
              onChange={(e) => handleFieldChange('IdentificationDocNumber', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <DateTimePicker
              label="Sample Collected On"
              value={formData.SampleCollectedOn}
              onChange={(date) => handleFieldChange('SampleCollectedOn', date)}
              renderInput={(params) => <TextField fullWidth size="small" {...params} />}
            />
          </Grid>
          <Grid item xs={12}>
            <Typography variant="overline" color="text.secondary">Lab Tests</Typography>
          </Grid>
          <Grid item xs={12}>
            <LabCategory testType="Radiology" selectedTests={selectedTests} setSelectedTests={(tests) => { setSelectedTests(tests); if (errors.tests) setErrors((prev) => ({ ...prev, tests: '' })); }} />
            <TextField
              multiline
              fullWidth
              disabled
              minRows={3}
              label="Lab Tests"
              value={Array.isArray(selectedTests) ? selectedTests?.map((x) => x.ListEntryName).join(', ') : selectedTests}
              error={!!errors.tests}
              helperText={errors.tests}
            />
          </Grid>
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', p: 2, borderRadius: 2, bgcolor: 'background.subtle', border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="body2" color="text.secondary">Total</Typography>
              <Typography variant="h5" className="tabular-nums">₹ {selectedTests?.reduce((acc, curr) => acc + curr?.Cost, 0)}</Typography>
            </Box>
          </Grid>
        </Grid>
        <Box sx={{ mt: 3, pt: 2.5, borderTop: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" size="large" onClick={handleSubmit}>
            Submit
          </Button>
        </Box>
        </HCCard>
      </PageContainer>
    </>
  );
};

export default BookLabTestPage;
