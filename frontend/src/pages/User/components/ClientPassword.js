import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { useTheme, Box, Card, CardContent, Container, useMediaQuery, Typography, Stack } from '@mui/material';

import ClientPasswordForm from './ClientPasswordForm/ClientPasswordForm';
import Logo from '../../../components/ui/Logo';

const ClientPassword = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { tokenId } = useParams();

  // - Style(s) -
  const smUp = useMediaQuery((themeMedia) => themeMedia.breakpoints.up('sm'));
  const minHeightForm = smUp ? '567px' : '520px';
  const flexDirection = 'column';
  // - Style(s) -

  return (
    <>
      <Helmet>
        <title>{t('Tab_Title_AppName')} | Set password</title>
      </Helmet>

      <Box
        sx={{
          display: 'flex',
          flexDirection,
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          px: 2,
          bgcolor: 'background.default',
        }}
      >
        <Container maxWidth="xs" sx={{ minHeight: smUp ? 0 : minHeightForm, display: 'flex', alignItems: 'center' }}>
          <Card sx={{ width: '100%', animation: 'hcFadeUp 320ms cubic-bezier(0.2, 0, 0, 1)' }}>
            <CardContent sx={{ display: 'flex', flexDirection: 'column', p: { xs: 3, sm: 4 } }}>
              <Stack spacing={1} sx={{ mb: 3 }}>
                <Box sx={{ mb: 1 }}>
                  <Logo height="40px" />
                </Box>
                <Typography component="h1" sx={{ fontSize: '1.375rem', fontWeight: 650, letterSpacing: '-0.02em', color: theme.palette.text.primary }}>
                  Set a new password
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Enter your new password
                </Typography>
              </Stack>

              <Box sx={{ flexGrow: 1 }}>
                <ClientPasswordForm tokenId={tokenId} />
              </Box>
            </CardContent>
          </Card>
        </Container>
      </Box>
    </>
  );
};

export default ClientPassword;
