import * as Yup from 'yup';
import { Formik } from 'formik';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import toast from 'react-hot-toast';

import { Box, Button, FormHelperText, TextField, InputAdornment } from '@mui/material';
import { alpha, styled } from '@mui/material/styles';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import LockIcon from '@mui/icons-material/Lock';

import useMounted from '../../../../hooks/useMounted';
import UserApi from '../../../../services/api/UserApi';

// - Style(s) -
const textColor = alpha('#f4f5f7', 0.8);
const CustomTextField = styled(TextField)({
  '& input': {
    color: textColor,
  },
  '& label.Mui-focused': {
    color: textColor,
  },
  '& .MuiInput-underline:after': {
    borderBottomColor: textColor,
  },
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: textColor,
    },
    '&:hover fieldset': {
      borderColor: '#6b778c',
    },
    '&.Mui-focused fieldset': {
      borderColor: textColor,
    },
  },
});
// - Style(s) -

const SignupSchema = Yup.object().shape({
  newPassword: Yup.string()
    .required('No password provided')
    .matches(
      /^(?=.*\d)(?=.*[\\.!@#$%^&*\s])(?=.*[a-z])(?=.*[A-Z]).{8,}$/,
      'Minimum 8 characters, at least one uppercase letter, one lowercase letter, one number and one special character'
    ),
  confirmNewPassword: Yup.string().oneOf([Yup.ref('newPassword'), null], 'Passwords must match'),
});

const ClientPasswordForm = ({ tokenId, ...otherProps }) => {
  const mounted = useMounted();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const onLoginHandler = async (values, { setErrors, setStatus, setSubmitting }) => {
    try {
      if (!tokenId) {
        toast.error(t('Error_Message_ChangePasswordError'));
        return;
      }

      const isUpdateSuccess = await UserApi.resetClientPassword({
        tokenId,
        newPassword: values.newPassword,
      });

      if (mounted.current) {
        setStatus({ success: true });
        setSubmitting(false);

        if (isUpdateSuccess) {
          navigate('/');
        }
      }
    } catch (err) {
      const reason = err?.response?.data ? `. Reason: ${err.response.data}` : '';
      toast.error(t('Error_Message_ChangePasswordError') + reason);
      if (mounted.current) {
        setStatus({ success: false });
        setErrors({ submit: err.message });
        setSubmitting(false);
      }
    }
  };

  return (
    <Formik
      initialValues={{
        newPassword: '',
        confirmNewPassword: '',
        submit: null,
      }}
      validationSchema={SignupSchema}
      onSubmit={onLoginHandler}
    >
      {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
        <form noValidate onSubmit={handleSubmit} {...otherProps} style={{ opacity: 1 }}>
          <CustomTextField
            autoFocus
            fullWidth
            error={Boolean(touched.newPassword && errors.newPassword)}
            helperText={touched.newPassword && errors.newPassword}
            label={t('Label_NewPassword')}
            margin="normal"
            name="newPassword"
            onBlur={handleBlur}
            onChange={handleChange}
            type="password"
            value={values.newPassword}
            variant="outlined"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />

          <CustomTextField
            fullWidth
            error={Boolean(touched.confirmNewPassword && errors.confirmNewPassword)}
            helperText={touched.confirmNewPassword && errors.confirmNewPassword}
            label={t('Label_ConfirmNewPassword')}
            margin="normal"
            name="confirmNewPassword"
            onBlur={handleBlur}
            onChange={handleChange}
            type="password"
            value={values.confirmNewPassword}
            variant="outlined"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          {errors.submit && (
            <Box sx={{ mt: 3 }}>
              <FormHelperText error>{errors.submit}</FormHelperText>
            </Box>
          )}
          <Box sx={{ mt: 2 }}>
            <Button
              color="primary"
              disabled={isSubmitting}
              // fullWidth
              size="large"
              type="submit"
              variant="contained"
              startIcon={<VpnKeyIcon fontSize="small" />}
              sx={{ color: alpha('#FFFFFF', 0.8) }}
            >
              {t('Btn_ChangeMyPassword')}
            </Button>
          </Box>
        </form>
      )}
    </Formik>
  );
};

export default ClientPasswordForm;
