import { Add } from '@mui/icons-material';
import { Box, Button, Grid, Paper, Typography } from '@mui/material';
import React, { useCallback, useEffect, useState } from 'react';
import PersonIcon from '@mui/icons-material/AccountCircle';
import { NavLink, useNavigate } from 'react-router-dom';
import { getDashboardData } from '../../services/api/MasterDataApi';
import '../common.css';

const AdminDashboard = () => {
  const [adminData, setAdminData] = useState({});
  const navigate = useNavigate();
  const handleNavigate = () => {
    navigate('/patients/add');
  };

  const getAdminDashboardData = useCallback(async (abortController) => {
    try {
      const resp = await getDashboardData(abortController);
      setAdminData(resp);
    } catch (err) {
      console.log('Error', err);
    }
  }, []);

  useEffect(() => {
    const abortController = new AbortController();
    getAdminDashboardData();

    return () => {
      abortController.abort();
    };
  }, [getAdminDashboardData]);

  return (
    <Box className="page-head" p={0}>
      <Paper className="page-body" sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h5">
            Dashboard
          </Typography>
          <Box>
            <Button
              variant="contained"
              size="large"
              onClick={handleNavigate}
              startIcon={<Add fontSize="medium" />}
            >
              Add Patient
            </Button>
          </Box>
        </Box>
      </Paper>
      <Box sx={{ height: '20px' }} />
      <Paper sx={{ p: 2 }} className="commonSection">
        <Grid container spacing={2}>
          <Grid item md={3} lg={3} xl={3}>
            <Box
              sx={{
                p: 2,
                height: '180px',
                borderRadius: '6px',
                background: '#E46E3C',
                boxShadow: '0 5px 20px rgba(#23D2FD,.3)'
              }}
              component="div"
            >
              <Typography sx={{ color: '#fff' }} variant="h6">Total Patients</Typography>

              <NavLink style={{ textDecoration: 'none' }} to="/patients">
                <Typography sx={{ color: '#fff' }} variant="h3">{adminData?.TotalPatients ?? 0}</Typography>
              </NavLink>
            </Box>
          </Grid>
          <Grid item md={3} lg={3} xl={3}>
            <Box
              sx={{
                p: 2,
                height: '180px',
                borderRadius: '6px',
                background: '#F5B128',
                boxShadow: '0 5px 20px rgba(#23D2FD,.3)'
              }}
              component="div"
            >
              <Typography sx={{ color: '#fff' }} variant="h6">OPD Patients</Typography>
              <NavLink style={{ textDecoration: 'none' }} to="/patients">
                <Typography sx={{ color: '#fff' }} variant="h3">{adminData?.TotalOPDPatents ?? 0}</Typography>
              </NavLink>
            </Box>
          </Grid>
          <Grid item md={3} lg={3} xl={3}>
            <Box
              sx={{
                p: 2,
                height: '180px',
                borderRadius: '6px',
                background: '#2B46B8',
                boxShadow: '0 5px 20px rgba(#23D2FD,.3)'
              }}
              component="div"
            >
              <Typography sx={{ color: '#fff' }} variant="h6">IPD Patients</Typography>
              <NavLink style={{ textDecoration: 'none' }} to="/patients">
                <Typography sx={{ color: '#fff' }} variant="h3">{(adminData?.TotalAdmittedCount + adminData?.TotalDischargedCount)}</Typography>
              </NavLink>
            </Box>
          </Grid>
          <Grid item md={3} lg={3} xl={3}>
            <Box
              sx={{
                p: 2,
                height: '180px',
                borderRadius: '6px',
                background: '#5DC5BA',
                boxShadow: '0 5px 20px rgba(#23D2FD,.3)'
              }}
              component="div"
            >
              <Typography sx={{ color: '#fff' }} variant="h6">Total Earnings</Typography>
              <Typography sx={{ color: '#fff' }} variant="h3">₹ {adminData.TotalEarnings ?? 0}</Typography>
            </Box>
          </Grid>
        </Grid>
        <Box sx={{ height: '20px' }} />
        <Grid container spacing={2}>
          <Grid item md={2} lg={2} xl={2}>
            <Box sx={{ height: '200px', background: '#E6E9F0', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                <PersonIcon fontSize="large" />
                <Typography variant="h6" sx={{ color: '#323132' }}>
                  Appointments
                </Typography>
                <NavLink style={{ textDecoration: 'none' }} to="/appointments">
                  <Typography sx={{ color: '#323132' }} variant="h3">{adminData?.TotalAppointments ?? 0}</Typography>
                </NavLink>
              </Box>
            </Box>
          </Grid>
          <Grid item md={2} lg={2} xl={2}>
            <Box sx={{ height: '200px', background: '#E6E9F0', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                <PersonIcon fontSize="large" />
                <Typography variant="h6" sx={{ color: '#323132' }}>
                  Doctors
                </Typography>
                <Typography variant="h3" color="#fff">
                  <NavLink style={{ textDecoration: 'none' }} to="/doctors">
                    <Typography sx={{ color: '#323132' }} variant="h3">{adminData?.TotalDoctorCount ?? 0}</Typography>
                  </NavLink>
                </Typography>
              </Box>
            </Box>
          </Grid>
          <Grid item md={2} lg={2} xl={2}>
            <Box sx={{ height: '200px', background: '#E6E9F0', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                <PersonIcon fontSize="large" />
                <Typography variant="h6" sx={{ color: '#323132' }}>
                  Staff
                </Typography>
                <Typography variant="h3" color="#323132">
                  0
                </Typography>
              </Box>
            </Box>
          </Grid>
          <Grid item md={2} lg={2} xl={2}>
            <Box sx={{ height: '200px', background: '#E6E9F0', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                <PersonIcon fontSize="large" />
                <Typography variant="h6" sx={{ color: '#323132' }}>
                  Operations
                </Typography>
                <Typography variant="h3" color="#323132">
                  0
                </Typography>
              </Box>
            </Box>
          </Grid>
          <Grid item md={2} lg={2} xl={2}>
            <Box sx={{ height: '200px', background: '#E6E9F0', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                <PersonIcon fontSize="large" />
                <Typography variant="h6" sx={{ color: '#323132' }}>
                  Admitted
                </Typography>
                <NavLink style={{ textDecoration: 'none' }} to="/ipd">
                  <Typography sx={{ color: '#323132' }} variant="h3">{adminData?.TotalAdmittedCount ?? 0}</Typography>
                </NavLink>
              </Box>
            </Box>
          </Grid>
          <Grid item md={2} lg={2} xl={2}>
            <Box sx={{ height: '200px', background: '#E6E9F0', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                <PersonIcon fontSize="large" />
                <Typography variant="h6" sx={{ color: '#323132' }}>
                  Discharged
                </Typography>
                <NavLink style={{ textDecoration: 'none' }} to="/ipd">
                  <Typography sx={{ color: '#323132' }} variant="h3">{adminData?.TotalDischargedCount ?? 0}</Typography>
                </NavLink>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default AdminDashboard;
