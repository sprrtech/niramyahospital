import {
  Box,
  TextField,
  Grid,
  Container,
  Card,
  CardContent,
  useMediaQuery,
  Typography,
} from '@mui/material';
import * as Yup from 'yup';
import { Formik } from 'formik';
import { LoadingButton } from '@mui/lab';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import useMounted from '../../../../hooks/useMounted';
import AuthApi from '../../../../services/api/AuthApi';

const CustomTextField = (props) => <TextField size="medium" {...props} />;

const ForgotPassword = (props) => {
  const smUp = useMediaQuery((theme) => theme.breakpoints.up('sm'));
  const flexDirection = 'column';
  const minHeightForm = smUp ? '567px' : '520px';
  const { t } = useTranslation();

  const mounted = useMounted();
  const forgotPasswordHandler = async (values, { setSubmitting }) => {
    try {
      setSubmitting(true);
      await AuthApi.forgotPassword({ username: values.username });
      if (mounted.current) {
        toast.success(
          'An email has been sent to your email to reset your password'
        );
      }
    } catch (err) {
      if (mounted.current) {
        if (err?.response?.data) {
          toast.error(err?.response?.data);
        } else {
          toast.error('Unable to reset password.');
        }
      }
    }

    if (mounted.current) {
      setSubmitting(false);
    }
  };

  return (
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
            <Typography component="h1" sx={{ fontSize: '1.375rem', fontWeight: 650, letterSpacing: '-0.02em' }}>
              {t('Label_ForgotPassword')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Enter your username and we’ll send you reset instructions.
            </Typography>
              <Box
                sx={{
                  flexGrow: 1,
                  mt: 1,
                }}
              >
                <Formik
                  initialValues={{
                    username: '',
                    submit: null,
                  }}
                  validationSchema={Yup.object().shape({
                    username: Yup.string()
                      .max(255)
                      .required('Username is required'),
                  })}
                  onSubmit={forgotPasswordHandler}
                >
                  {({
                    errors,
                    handleBlur,
                    handleChange,
                    handleSubmit,
                    isSubmitting,
                    touched,
                    values,
                  }) => (
                    <form
                      noValidate
                      onSubmit={handleSubmit}
                      {...props}
                      style={{ opacity: 1 }}
                    >
                      <Grid container spacing={2}>
                        <Grid item xs={12}>
                          <CustomTextField
                            autoFocus
                            error={Boolean(touched.username && errors.username)}
                            fullWidth
                            helperText={touched.username && errors.username}
                            label="Username"
                            margin="normal"
                            name="username"
                            onBlur={handleBlur}
                            onChange={handleChange}
                            type="username"
                            value={values.username}
                            variant="outlined"
                          />
                        </Grid>
                        <Grid item xs={12}>
                          <Box sx={{ mt: 1 }}>
                            <LoadingButton
                              color="primary"
                              size="large"
                              fullWidth
                              variant="contained"
                              type="submit"
                              loading={isSubmitting}
                            >
                              {t('Btn_Submit')}
                            </LoadingButton>
                          </Box>
                        </Grid>
                      </Grid>
                    </form>
                  )}
                </Formik>
              </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default ForgotPassword;
