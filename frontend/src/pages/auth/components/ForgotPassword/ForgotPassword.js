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
import { alpha, styled } from '@mui/material/styles';
import { LoadingButton } from '@mui/lab';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import useMounted from '../../../../hooks/useMounted';
import AuthApi from '../../../../services/api/AuthApi';

const textColor = alpha('#f4f5f7', 0.8);
const CustomTextField = styled(TextField)({
  '& input': {
    color: textColor,
  },
  '& label.Mui-focused': {
    color: textColor,
  },
  '& .MuiInput-underline:after': {
    borderBottomColor: '#000000',
  },
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: textColor,
    },

    // "& fieldset.Mui-error": {
    //   borderColor: "#CF6679!important",
    // },
    '&:hover fieldset': {
      borderColor: '#000000',
    },
    '&.Mui-focused fieldset': {
      borderColor: textColor,
    },
  },
});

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
      {smUp && <Box sx={{ flexGrow: 1 }} />}

      <Box
        sx={{
          // marginTop: 15,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          alignItems: 'center',
        }}
      >
        <Container
          maxWidth="xs"
          sx={{ minHeight: minHeightForm, mr: 10, mb: 10, mt: 15 }}
        >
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
              <Typography variant="h6" sx={{ color: textColor }}>
                {t('Label_ForgotPassword')}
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
                        <Grid item xs={8}>
                          <Box sx={{ mt: 2 }}>
                            <LoadingButton
                              color="primary"
                              size="small"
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

        {/* {lgUp && <Box sx={{ flexGrow: 1 }} />} */}
      </Box>

      <Box sx={{ flexGrow: 2 }} />
    </Box>
  );
};

export default ForgotPassword;
