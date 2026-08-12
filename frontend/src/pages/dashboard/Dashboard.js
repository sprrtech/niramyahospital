import 'gridstack/dist/gridstack.min.css';
import 'gridstack/dist/h5/gridstack-dd-native';
import AdminDashboard from './AdminDashboard';
import DoctorDashboard from './DoctorDashboard';
import LabDashboard from './LabDashboard';
import RadiologyDashboard from './RadiologyDashboard';
import useAuth from '../../hooks/useAuth';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { initialize } from '../../store/actions/authActions';

const Dashboard = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const abortController = new AbortController();

    dispatch(initialize(abortController));

    return () => {
      abortController.abort();
    };
  }, [dispatch]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  if (user?.roleID === 1) {
    return <AdminDashboard />;
  }
  if (user?.roleID === 3) {
    return <DoctorDashboard />;
  }
  if (user?.roleID === 2) {
    return <LabDashboard />;
  }
  if (user?.roleID === 4) {
    return <RadiologyDashboard pageType="Radiology" />;
  }
  return null;
};

export default Dashboard;
