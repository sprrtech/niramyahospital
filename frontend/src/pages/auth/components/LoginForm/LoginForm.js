import { useState } from 'react';
import * as Yup from 'yup';
import { Formik } from 'formik';
import { Box, Button, CircularProgress, FormHelperText, IconButton, InputAdornment, TextField } from '@mui/material';
import LoginIcon from '@mui/icons-material/Login';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

import { alpha, styled } from '@mui/material/styles';
import { useDispatch } from 'react-redux';
import { login } from '../../../../store/actions/authActions';
import toast from 'react-hot-toast';

const textColor = '#1D1D1B';
const CustomTextField = styled(TextField)({
  '& input': {
    color: textColor,
  },
  '& label.Mui-focused': {
    color: textColor,
  },
  // "& label.Mui-error": {
  //   color: "#CF6679",
  // },
  '& .MuiInput-underline:after': {
    borderBottomColor: textColor,
  },
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: textColor,
    },

    // "& fieldset.Mui-error": {
    //   borderColor: "#CF6679!important",
    // },
    '&:hover fieldset': {
      borderColor: '#0099ff',
    },
    '&.Mui-focused fieldset': {
      borderColor: textColor,
    },
  },
});

const LoginForm = (props) => {
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);

  const onLoginHandler = async (values) => {
    try {
      await dispatch(login({ username: values.username, password: values.password }));
    } catch (err) {
      let errorMessage = 'Login failed. Please try again.';
      if (err.response) {
        errorMessage = err.response.data?.message || 'Invalid credentials';
      } else if (err.message) {
        errorMessage = err.message;
      }
      toast.error(errorMessage, {
        duration: 5000,
        position: 'top-center',
        style: {
          background: '#EF5350',
          color: '#fff',
        },
      });
    }
  };
  return (
    <Formik
      initialValues={{
        username: '',
        password: '',
        submit: null,
      }}
      validationSchema={Yup.object().shape({
        username: Yup.string().max(255).required('Username is required'),
        password: Yup.string().max(255).required('Password is required'),
      })}
      onSubmit={onLoginHandler}
    >
      {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
        <form noValidate onSubmit={handleSubmit} {...props}>
          <CustomTextField
            autoFocus
            error={Boolean(touched.username && errors.username)}
            fullWidth
            helperText={touched.username && errors.username}
            label="Username"
            margin="normal"
            name="username"
            autoComplete="username"
            onBlur={handleBlur}
            onChange={handleChange}
            type="username"
            value={values.username}
            variant="standard"
          />

          <CustomTextField
            error={Boolean(touched.password && errors.password)}
            fullWidth
            helperText={touched.password && errors.password}
            label="Password"
            margin="normal"
            name="password"
            autoComplete="current-password"
            onBlur={handleBlur}
            onChange={handleChange}
            type={showPassword ? 'text' : 'password'}
            value={values.password}
            variant="standard"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={() => setShowPassword((show) => !show)}
                    onMouseDown={(e) => e.preventDefault()}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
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
              disabled={isSubmitting}
              fullWidth
              size="large"
              type="submit"
              variant="contained"
              startIcon={
                isSubmitting ? (
                  <CircularProgress size={20} color="inherit" />
                ) : (
                  <LoginIcon />
                )
              }
              sx={{
                marginTop: 2,
                padding: '15px 20px',
                color: alpha('#ffffff', 1),
                background: '#2E9E4E',
                '&:hover': {
                  backgroundColor: '#15406E',
                  color: alpha('#fff', 1),
                }
              }}
            >
              {isSubmitting ? 'Logging in...' : 'Log In'}
            </Button>
          </Box>
        </form>
      )}
    </Formik>
  );
};

export default LoginForm;
