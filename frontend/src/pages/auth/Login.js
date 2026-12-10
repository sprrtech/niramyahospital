import { Helmet } from 'react-helmet-async';
import { Box, Stack, Typography } from '@mui/material';
import LocalHospitalOutlinedIcon from '@mui/icons-material/LocalHospitalOutlined';
import BiotechOutlinedIcon from '@mui/icons-material/BiotechOutlined';
import TvOutlinedIcon from '@mui/icons-material/TvOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';

import { LoginForm } from './components';
import { useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import logoFull from '../../assets/logo-tight.png';
import { displayFontFamily, logoColors } from '../../theme/tokens';

const features = [
  { icon: <LocalHospitalOutlinedIcon />, title: 'OPD, IPD & Emergency', text: 'Register, admit and discharge patients in one flow.' },
  { icon: <BiotechOutlinedIcon />, title: 'Pathology & Radiology', text: 'Book tests, track samples and publish reports.' },
  { icon: <TvOutlinedIcon />, title: 'Live Token Queue', text: 'Waiting-room screens that update as doctors call.' },
];

const highlights = [
  { value: '24×7', label: 'Emergency ready' },
  { value: '1 place', label: 'For every record' },
  { value: 'Live', label: 'Queue & billing' },
];

// Heartbeat line from the logo, drawn across the brand panel.
const Heartbeat = () => (
  <Box
    component="svg"
    viewBox="0 0 600 80"
    preserveAspectRatio="none"
    aria-hidden
    sx={{ position: 'absolute', left: 0, right: 0, top: '46%', width: '100%', height: 80, opacity: 0.22, pointerEvents: 'none' }}
  >
    <polyline
      points="0,40 210,40 232,40 248,14 266,70 284,6 300,52 314,40 600,40"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </Box>
);

// Large medical cross, the logo's main shape.
const Cross = ({ sx }) => (
  <Box
    aria-hidden
    sx={{
      position: 'absolute',
      pointerEvents: 'none',
      '&::before, &::after': { content: '""', position: 'absolute', bgcolor: 'currentColor', borderRadius: '22%/22%' },
      '&::before': { left: '33%', top: 0, width: '34%', height: '100%' },
      '&::after': { top: '33%', left: 0, height: '34%', width: '100%' },
      ...sx,
    }}
  />
);

const Login = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  return (
    <>
      <Helmet>
        <title>Sign in · HospitalCare</title>
      </Helmet>

      {/* Page background: soft brand wash */}
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 0,
          bgcolor: 'background.default',
          backgroundImage: (t) => (t.palette.mode === 'dark'
            ? 'radial-gradient(800px 500px at 0% 0%, rgba(31,111,209,0.18), transparent 60%), radial-gradient(700px 500px at 100% 100%, rgba(30,154,85,0.14), transparent 60%)'
            : 'radial-gradient(800px 500px at 0% 0%, rgba(31,111,209,0.12), transparent 60%), radial-gradient(700px 500px at 100% 100%, rgba(30,154,85,0.12), transparent 60%)'),
        }}
      >
        {/* Card */}
        <Box
          sx={{
            width: '100%',
            maxWidth: "none",
            minHeight: "100vh",
            display: 'grid',
            gridTemplateColumns: { xs: "1fr", md: "1.15fr 1fr" },
            bgcolor: 'background.paper',
            borderRadius: 0,
            overflow: 'hidden',
            border: "none",
            boxShadow: "none",
            animation: 'hcFadeUp 360ms cubic-bezier(0.2, 0, 0, 1)',
          }}
        >
          {/* Form side */}
          <Stack sx={{ order: { xs: 1, md: 2 }, px: { xs: 3, sm: 6, lg: 8 }, py: { xs: 4, sm: 5 } }}>
            <Box sx={{ my: 'auto', py: 4, width: '100%', maxWidth: 400, alignSelf: { xs: 'stretch', md: 'center' } }}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 4,
                  width: 'fit-content',
                  bgcolor: '#FFFFFF',
                  borderRadius: 3,
                  p: (t) => (t.palette.mode === 'dark' ? 1.5 : 0),
                }}
              >
                <img src={logoFull} alt="HospitalCare" style={{ display: 'block', width: 260, maxWidth: '100%', height: 'auto' }} />
              </Box>
              <Typography
                component="h1"
                sx={{ textAlign: 'center', fontFamily: displayFontFamily, fontSize: { xs: '1.75rem', sm: '2rem' }, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.2 }}
              >
                Welcome back
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 1, mb: 2.5 }}>
                Sign in to your HospitalCare account to manage patients, appointments and reports.
              </Typography>

              <LoginForm />

              <Stack direction="row" spacing={1} alignItems="center" justifyContent="center" sx={{ mt: 3, color: 'text.tertiary' }}>
                <VerifiedUserOutlinedIcon sx={{ fontSize: 16 }} />
                <Typography variant="caption">Secure access · Authorized hospital staff only</Typography>
              </Stack>
            </Box>

            <Typography variant="caption" color="text.tertiary">
              © {new Date().getFullYear()} SPRR Technologies Pvt Ltd
            </Typography>
          </Stack>

          {/* Brand side */}
          <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              flexDirection: 'column',
              justifyContent: 'center',
              order: { md: 1 },
              '& > .MuiBox-root, & > .MuiStack-root': { maxWidth: 620 },
              position: 'relative',
              overflow: 'hidden',
              m: 0,
              borderRadius: 0,
              p: { md: 5, lg: 7 },
              color: '#FFFFFF',
              background: `linear-gradient(150deg, ${logoColors.navy} 0%, ${logoColors.royal} 45%, #1478B8 70%, ${logoColors.green} 100%)`,
            }}
          >
            <Cross sx={{ width: 150, height: 150, right: 40, top: 40, color: 'rgba(255,255,255,0.09)' }} />
            <Heartbeat />

            <Box sx={{ position: 'relative' }}>
              <Box
                component="span"
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 1.5,
                  height: 28,
                  borderRadius: '14px',
                  bgcolor: 'rgba(255,255,255,0.14)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}
              >
                <Box component="span" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: logoColors.leaf }} />
                Hospital Management Software
              </Box>

              <Typography sx={{ mt: 3, fontFamily: displayFontFamily, fontSize: { md: '2.25rem', lg: '2.625rem' }, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.12 }}>
                Smarter care,
                <Box component="span" sx={{ display: 'block', color: '#A8E07F' }}>smoother days.</Box>
              </Typography>
              <Typography sx={{ mt: 2, maxWidth: 420, color: 'rgba(255,255,255,0.78)', fontSize: '0.9375rem', lineHeight: 1.6 }}>
                From the front desk to the ward, every patient record, bill and report stays connected.
              </Typography>
            </Box>

            <Stack spacing={1.25} sx={{ position: 'relative', mt: 3.5 }}>
              {features.map((f) => (
                <Stack
                  key={f.title}
                  direction="row"
                  spacing={1.75}
                  alignItems="center"
                  sx={{
                    p: 1.25,
                    borderRadius: '14px',
                    bgcolor: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    backdropFilter: 'blur(6px)',
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      flexShrink: 0,
                      borderRadius: '11px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: '#FFFFFF',
                      color: logoColors.royal,
                      '& svg': { fontSize: 21 },
                    }}
                  >
                    {f.icon}
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 600, fontSize: '0.9375rem' }}>{f.title}</Typography>
                    <Typography sx={{ color: 'rgba(255,255,255,0.72)', fontSize: '0.8125rem' }}>{f.text}</Typography>
                  </Box>
                </Stack>
              ))}
            </Stack>

            <Stack direction="row" sx={{ position: 'relative', mt: 3.5, pt: 2.5, borderTop: '1px solid rgba(255,255,255,0.16)' }}>
              {highlights.map((h) => (
                <Box key={h.label} sx={{ flex: 1 }}>
                  <Typography sx={{ fontFamily: displayFontFamily, fontWeight: 700, fontSize: '1.375rem', lineHeight: 1.2 }}>{h.value}</Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.8125rem' }}>{h.label}</Typography>
                </Box>
              ))}
            </Stack>
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default Login;
