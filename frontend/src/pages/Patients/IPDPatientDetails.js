import React, { useCallback, useEffect, useMemo, useState } from 'react';
import DetailPageLayout from '../../components/layouts/DetailPageLayout/DetailPageLayout';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { GetIPDPatientTreatmentSummaryByPatientID } from '../../services/api/PatientApi';
import { Card, Grid, CardContent, Typography, Button, Box, Divider } from '@mui/material';
import AddTreatmentModal from './components/AddTreatmentModal';
import IF from '../../components/ui/IF';
import { format, parseISO } from 'date-fns';

const IPDPatientDetail = () => {
  const { t } = useTranslation();
  const params = useParams();
  const [patientHistory, setPatientHistory] = useState([]);
  const [openAddTreatmentModal, setOpenAddTreatmentModal] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const breadcrumbsLinks = useMemo(
    () => (
      [
        { to: '/', text: t('Breadcrumb_Home') },
        { to: '/ipd', text: 'IPD Patients' },
        { text: 'Treatment Summary' },
      ]
    ),
    [t]
  );

  const fetchIPDDetails = useCallback(async () => {
    if (!params.id) {
      return;
    }
    try {
      setIsFetching(true);
      const response = await GetIPDPatientTreatmentSummaryByPatientID(params.id);
      setPatientHistory(response.Data);
      setIsFetching(false);
    } catch (err) {
      setIsFetching(false);
      console.log('Error', err);
    }
  }, [params.id]);

  console.log('hllo', isFetching);

  useEffect(() => {
    fetchIPDDetails();
  }, [fetchIPDDetails]);

  const openAddTreamentModal = () => {
    setOpenAddTreatmentModal(true);
  };

  const closeAddTreatmentModal = () => {
    setOpenAddTreatmentModal(false);
  };

  const handleSuccess = () => {
    fetchIPDDetails();
  };

  return (
    <DetailPageLayout
      title="Treatment Summary"
      headerText="Treatment Summary"
      breadcrumbsLinks={breadcrumbsLinks}
      BodyComponent={
        <>
          <Box p={1} sx={{ textAlign: 'right' }}>
            <Button onClick={openAddTreamentModal} size="small" variant="contained">
              Add Treatment
            </Button>
          </Box>
          {!patientHistory?.length && (
            <Typography>No treatment history</Typography>)}
          {patientHistory?.length > 0 && (
            <Grid container spacing={2}>
              {patientHistory?.map((_his) => (
                <Grid item xs={12} key={_his.ID}>
                  <Card elevation={4}>
                    <Typography sx={{ p: 1, textAlign: 'right' }} variant="h6">
                      {format(parseISO(_his.PrescriptionDate), 'dd-MM-yyyy HH:mm:ss')}
                    </Typography>
                    <Divider />
                    <CardContent>
                      <Typography><strong>Treatment Details:</strong> {_his?.PrescriptionDetails}</Typography>
                      <Typography><strong>Additional Comments:</strong> {_his?.AdditionalComments}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
          <IF condition={openAddTreatmentModal}>
            <AddTreatmentModal
              open={openAddTreatmentModal}
              onClose={closeAddTreatmentModal}
              onSuccess={handleSuccess}
              patientInfo={{}}
              ipdRegistrationNumber={params.id}
            />
          </IF>
        </>
      }
    />
  );
};

export default IPDPatientDetail;
