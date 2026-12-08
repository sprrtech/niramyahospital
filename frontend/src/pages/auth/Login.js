import { Helmet } from 'react-helmet-async';
import { Box, Card, CardContent, Container, Stack, useMediaQuery } from '@mui/material';

import styles from './Login.module.css';

import { LoginForm } from './components';
import { useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import Logo from '../../components/ui/Logo';

const welcomeTextStyleProps = {
  background: 'linear-gradient(to right, #15406E 20%, #2E9E4E 100%)',
  backgroundClip: 'text',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  fontWeight: '400' };

const Login = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const smUp = useMediaQuery((theme) => theme.breakpoints.up('sm'));
  const minHeightForm = smUp ? '567px' : '520px';

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  return (
    <>
      <Helmet>
        <title>HospitalCare | Login</title>
      </Helmet>

      <Stack
        sx={{
          background: 'url(\'/static/images/recp-bg.png\')',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover',
          minHeight: '100vh',
        }}
        alignItems="center"
        justifyContent="center"
      >
        <Container maxWidth="xs" sx={{ minHeight: minHeightForm }}>
          <Card
            sx={{
              backdropFilter: 'blur(10px)',
              background: '#ffffff'
            }}
            elevation={12}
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
                  mt: -2,
                }}
              >
                <Box sx={{ textAlign: 'center' }}>
                  <Logo collapsed={false} height="100px" />
                </Box>
                <div className={styles.content} style={{ marginTop: 15 }}>
                  <div className={styles.content__container}>
                    <Stack className={styles.content__container__list} justifyContent="center" alignItems="center">
                      <div style={{ ...welcomeTextStyleProps }}>Welcome to</div>
                    </Stack>
                  </div>
                </div>

                <div style={{ color: '#15406E', marginTop: 4, textAlign: 'center', fontWeight: '700', fontSize: '26px' }}>
                  HospitalCare
                </div>
              </Box>
              <Box
                sx={{
                  flexGrow: 1,
                  mb: 3
                }}
              >
                <LoginForm />
              </Box>
            </CardContent>
          </Card>
        </Container>

      </Stack>
    </>
  );
};

export default Login;
