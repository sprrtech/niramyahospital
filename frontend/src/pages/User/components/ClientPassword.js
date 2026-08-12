import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { useTheme, Box, Card, CardContent, Container, useMediaQuery, Typography, Stack } from '@mui/material';

import ClientPasswordForm from './ClientPasswordForm/ClientPasswordForm';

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
        <title>{t('Tab_Title_AppName')} | Login</title>
      </Helmet>

      <Box
        sx={{
          background: "url('/static/images/bg-login-2.jpg')",
          backgroundPosition: 'center bottom',
          backgroundAttachment: 'fixed',
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover',
          display: 'flex',
          flexDirection: { flexDirection },
          minHeight: '100vh',
        }}
      >
        {/* <Box sx={{ maxWidth: '400px' }}>
          <img alt="Access BV Logo" src="/static/images/bv-transport1.png" style={{ width: '100%' }} />
        </Box> */}

        {smUp && <Box sx={{ flexGrow: 1 }} />}

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Container maxWidth="xs" sx={{ minHeight: minHeightForm }}>
            <Card
              sx={{
                backdropFilter: 'blur(10px)',
                backgroundColor: 'rgba(21, 21, 21, .6)',
              }}
            >
              <CardContent
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  p: 4,
                }}
              >
                <Box
                  sx={{
                    alignItems: 'center',
                    display: 'flex',
                    justifyContent: 'space-between',
                    m: -4,
                    mb: 3,
                  }}
                >
                  <Box
                    sx={{
                      backgroundImage: "url('/static/images/bg-login-form.png')",
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: 'cover',
                      height: 150,
                      width: '100%',
                      opacity: 1,
                      pt: 0.5,
                    }}
                  >
                    <Stack direction="column" justifyContent="center" alignItems="center" spacing={2}>
                      <img alt="BV Logo" src="/static/images/BVLogoTrans.png" />

                      <Typography variant="caption" color={theme.palette.background.default} gutterBottom sx={{ mb: 0 }}>
                        Enter your new password
                      </Typography>
                    </Stack>
                  </Box>
                </Box>

                <Box sx={{ flexGrow: 1 }}>
                  <ClientPasswordForm tokenId={tokenId} />
                </Box>
              </CardContent>
            </Card>
          </Container>
        </Box>

        <Box sx={{ flexGrow: 2 }} />
      </Box>
    </>
  );
};

export default ClientPassword;
