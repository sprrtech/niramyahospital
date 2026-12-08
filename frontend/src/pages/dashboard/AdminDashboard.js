import { Add } from '@mui/icons-material';
import { Box, Button, Grid, Paper, Typography } from '@mui/material';
import React, { useCallback, useEffect, useState } from 'react';
import GroupIcon from '@mui/icons-material/Groups';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import PaidIcon from '@mui/icons-material/Paid';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import BadgeIcon from '@mui/icons-material/Badge';
import HealingIcon from '@mui/icons-material/Healing';
import HotelIcon from '@mui/icons-material/Hotel';
import LogoutIcon from '@mui/icons-material/Logout';
import { NavLink, useNavigate } from 'react-router-dom';
import { getDashboardData } from '../../services/api/MasterDataApi';
import '../common.css';

const StatCard = ({ title, value, to, gradient, icon }) => {
  const content = (
    <Box
      sx={{
        position: 'relative',
        p: 2.5,
        height: '150px',
        borderRadius: '14px',
        background: gradient,
        color: '#fff',
        overflow: 'hidden',
        boxShadow: '0 10px 24px rgba(21, 64, 110, 0.18)',
        transition: 'transform .2s ease, box-shadow .2s ease',
        '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 16px 32px rgba(21, 64, 110, 0.28)' },
      }}
    >
      <Box
        sx={{
          position: 'absolute', top: 16, right: 16,
          width: 48, height: 48, borderRadius: '12px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(255,255,255,0.18)',
        }}
      >
        {icon}
      </Box>
      <Typography sx={{ color: 'rgba(255,255,255,0.92)', fontWeight: 600 }} variant="subtitle1">
        {title}
      </Typography>
      <Typography sx={{ color: '#fff', fontWeight: 700, mt: 2 }} variant="h3">
        {value}
      </Typography>
    </Box>
  );
  return to ? (
    <NavLink style={{ textDecoration: 'none' }} to={to}>{content}</NavLink>
  ) : content;
};

const MiniCard = ({ title, value, to, icon, color }) => {
  const content = (
    <Box
      sx={{
        height: '150px',
        background: '#fff',
        border: '1px solid #ECEFF4',
        borderRadius: '14px',
        p: 2,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 4px 14px rgba(23, 41, 62, 0.06)',
        transition: 'transform .2s ease, box-shadow .2s ease',
        '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 10px 22px rgba(23, 41, 62, 0.12)' },
      }}
    >
      <Box
        sx={{
          width: 54, height: 54, borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: `${color}1A`, color, mb: 1,
        }}
      >
        {icon}
      </Box>
      <Typography variant="subtitle1" sx={{ color: '#5B6B7C', fontWeight: 600 }}>
        {title}
      </Typography>
      <Typography variant="h4" sx={{ color: '#17293E', fontWeight: 700 }}>
        {value}
      </Typography>
    </Box>
  );
  return to ? (
    <NavLink style={{ textDecoration: 'none' }} to={to}>{content}</NavLink>
  ) : content;
};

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

  const admitted = Number(adminData?.TotalAdmittedCount ?? 0);
  const discharged = Number(adminData?.TotalDischargedCount ?? 0);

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
      <Paper sx={{ p: 2.5 }} className="commonSection">
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Patients" to="/patients"
              value={adminData?.TotalPatients ?? 0}
              gradient="linear-gradient(135deg, #15406E 0%, #2E6CB0 100%)"
              icon={<GroupIcon sx={{ color: '#fff' }} />}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="OPD Patients" to="/patients"
              value={adminData?.TotalOPDPatents ?? 0}
              gradient="linear-gradient(135deg, #1F7A3A 0%, #2E9E4E 100%)"
              icon={<PersonAddAlt1Icon sx={{ color: '#fff' }} />}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="IPD Patients" to="/patients"
              value={admitted + discharged}
              gradient="linear-gradient(135deg, #0E7C86 0%, #22A7B0 100%)"
              icon={<LocalHospitalIcon sx={{ color: '#fff' }} />}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Earnings"
              value={`₹ ${adminData?.TotalEarnings ?? 0}`}
              gradient="linear-gradient(135deg, #C9711A 0%, #F3A32C 100%)"
              icon={<PaidIcon sx={{ color: '#fff' }} />}
            />
          </Grid>
        </Grid>
        <Box sx={{ height: '22px' }} />
        <Grid container spacing={2.5}>
          <Grid item xs={6} sm={4} md={2}>
            <MiniCard title="Appointments" to="/appointments" value={adminData?.TotalAppointments ?? 0}
              icon={<CalendarMonthIcon />} color="#2E6CB0" />
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <MiniCard title="Doctors" to="/doctors" value={adminData?.TotalDoctorCount ?? 0}
              icon={<MedicalServicesIcon />} color="#2E9E4E" />
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <MiniCard title="Staff" value={adminData?.TotalStaffCount ?? 0}
              icon={<BadgeIcon />} color="#6A4FB3" />
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <MiniCard title="Operations" value={adminData?.TotalOperationCount ?? 0}
              icon={<HealingIcon />} color="#D14343" />
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <MiniCard title="Admitted" to="/ipd" value={admitted}
              icon={<HotelIcon />} color="#0E7C86" />
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <MiniCard title="Discharged" to="/ipd" value={discharged}
              icon={<LogoutIcon />} color="#C9711A" />
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default AdminDashboard;
