import { useState } from 'react';
import * as Yup from 'yup';
import { Formik } from 'formik';
import { Box, Button, CircularProgress, FormHelperText, IconButton, InputAdornment, TextField } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

import { useDispatch } from 'react-redux';
import { login } from '../../../../store/actions/authActions';
import toast from 'react-hot-toast';

// Plain themed field: works in light and dark mode.
const CustomTextField = (props) => <TextField size="medium" {...props} />;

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
            variant="outlined"
            placeholder="Enter your username"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PersonOutlineRoundedIcon fontSize="small" sx={{ color: 'text.tertiary' }} />
                </InputAdornment>
              ),
            }}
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
            variant="outlined"
            placeholder="Enter your password"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockOutlinedIcon fontSize="small" sx={{ color: 'text.tertiary' }} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={() => setShowPassword((show) => !show)}
                    onMouseDown={(e) => e.preventDefault()}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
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
              endIcon={
                isSubmitting ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <ArrowForwardRoundedIcon />
                )
              }
              sx={{
                height: 48,
                fontSize: '0.9375rem',
                color: '#FFFFFF',
                background: 'linear-gradient(110deg, #0F52AE 0%, #1478B8 60%, #1E9A55 120%)',
                boxShadow: '0 8px 20px -8px rgba(15, 82, 174, 0.55)',
                '&:hover': { background: 'linear-gradient(110deg, #0B418E 0%, #11679E 60%, #17834A 120%)' },
                '&.Mui-disabled': { color: '#FFFFFF', opacity: 0.7 },
              }}
            >
              {isSubmitting ? 'Signing in…' : 'Sign in to HospitalCare'}
            </Button>
          </Box>
        </form>
      )}
    </Formik>
  );
};

export default LoginForm;
