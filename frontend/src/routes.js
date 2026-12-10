import { lazy } from 'react';
import MainLayout from './components/layouts/MainLayout';
import Loadable from './components/ui/Loadable';
import { Navigate } from 'react-router-dom';
import AuthGuard from './components/Guards/AuthGuard/AuthGuard';
import PermissionGuard, { PermissionCodes, PermissionRights as Rights, } from './components/Guards/PermissionGuard/PermissionGuard';
import Dashboard from './pages/dashboard/Dashboard';
import PatientSummary from './pages/Patients/PatientSummary';
import IPDPatients from './pages/Patients/IPDPatients';
import IPDPatientDetails from './pages/Patients/IPDPatientDetails';
import AppointmentsSearch from './pages/Appointments/AppointmentsSearch';
import AttendanceSearch from './pages/AttendanceSearch/AttendanceSearch';
import StaffEditPage from './pages/StaffSearch/StaffEditPage';
import AnalyticsSearch from './pages/Analytics/AnalyticsSearch';

// Authentication pages
const Login = Loadable(lazy(() => import('./pages/auth/Login')));
const ForgotPassword = Loadable(lazy(() => import('./pages/auth/components/ForgotPassword/ForgotPassword')));
const ClientPassword = Loadable(lazy(() => import('./pages/User/components/ClientPassword')));

const PatientsAddForm = Loadable(
  lazy(() => import(
    './pages/Patients/PatientsAddEdit'
  ))
);

const OPDRegistrationForm = Loadable(
  lazy(() => import(
    './pages/Patients/OPDRegistration'
  ))
);

const IPDRegistrationForm = Loadable(
  lazy(() => import(
    './pages/Patients/IPDRegistration'
  ))
);

const EmergencyVisit = Loadable(
  lazy(() => import(
    './pages/Patients/EmergencyVisit'
  ))
);

const DoctorSearch = Loadable(
  lazy(() => import(
    './pages/Doctor/DoctorSearch'
  ))
);

const ListSearch = Loadable(
  lazy(() => import(
    './pages/List/ListSearch'
  ))
);

const RadiologySearch = Loadable(
  lazy(() => import(
    './pages/List/RadiologySearch'
  ))
);

const ListEditPage = Loadable(
  lazy(() => import(
    './pages/List/ListEditPage'
  ))
);

const RadiologyEdit = Loadable(
  lazy(() => import(
    './pages/List/RadiologyEdit'
  ))
);

const PaymentSearch = Loadable(
  lazy(() => import(
    './pages/Payments/PaymentSearch'
  ))
);

const DepartmentSearch = Loadable(
  lazy(() => import(
    './pages/Department/DepartmentSearch'
  ))
);

const ReportSearch = Loadable(
  lazy(() => import(
    './pages/ReportSearch/ReportSearch'
  ))
);

const LabPatientSearch = Loadable(
  lazy(() => import(
    './pages/ReportSearch/LabReportTable'
  ))
);

const BookTest = Loadable(
  lazy(() => import(
    './pages/ReportSearch/BookTest'
  ))
);

const BookRadiologyTest = Loadable(
  lazy(() => import(
    './pages/Radiology/BookTest'
  ))
);

const RadiologyReportTable = Loadable(
  lazy(() => import(
    './pages/Radiology/RadiologyReportTable'
  ))
);

const StaffSearch = Loadable(
  lazy(() => import(
    './pages/StaffSearch/StaffSearch'
  ))
);

const StockSearch = Loadable(
  lazy(() => import(
    './pages/StockSearch/StockSearch'
  ))
);

const StockEdit = Loadable(
  lazy(() => import(
    './pages/StockSearch/StockEditPage'
  ))
);

const PayrollSearch = Loadable(
  lazy(() => import(
    './pages/PayrollSearch/PayrollSearch'
  ))
);

const QueueManagement = Loadable(
  lazy(() => import(
    './pages/Queue/QueueManagement'
  ))
);

const BloodBankPage = Loadable(
  lazy(() => import(
    './pages/BloodBank/BloodBankPage'
  ))
);

const QueueDisplayBoard = Loadable(
  lazy(() => import(
    './pages/Queue/QueueDisplayBoard'
  ))
);

const NotFound = Loadable(lazy(() => import('./pages/error/NotFound')));
const ServerError = Loadable(lazy(() => import('./pages/error/ServerError')));
const AccountSetting = Loadable(lazy(() => import('./pages/AccountSetting/AccountSetting')));

const routes = [
  {
    path: 'login',
    element: <Login />,
  },
  {
    path: 'dashboard',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '',
        element: <Dashboard />,
      },
    ],
  },
  {
    path: 'account',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '',
        element: <AccountSetting />,
      },
    ],
  },
  {
    path: 'patients',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '',
        element: (
          <PermissionGuard permission={PermissionCodes.Cycle} right={Rights.Search}>
            <PatientSummary />
          </PermissionGuard>
        ),
      },
      {
        path: 'add',
        element: (
          <PermissionGuard permission={PermissionCodes.Cycle} right={Rights.Add}>
            <PatientsAddForm />
          </PermissionGuard>
        ),
      },
      {
        path: ':id/edit',
        element: (
          <PermissionGuard permission={PermissionCodes.Cycle} right={Rights.Add}>
            <PatientsAddForm />
          </PermissionGuard>
        ),
      },
      {
        path: 'OPDRegistration',
        element: (
          <PermissionGuard permission={PermissionCodes.Cycle} right={Rights.Add}>
            <OPDRegistrationForm />
          </PermissionGuard>
        ),
      },
      {
        path: 'Emergency',
        element: (
          <PermissionGuard permission={PermissionCodes.Cycle} right={Rights.Add}>
            <EmergencyVisit />
          </PermissionGuard>
        ),
      },
      {
        path: 'IPDRegistration',
        element: (
          <PermissionGuard permission={PermissionCodes.Cycle} right={Rights.Add}>
            <IPDRegistrationForm />
          </PermissionGuard>
        ),
      },
      {
        path: 'Summary',
        element: (
          <PermissionGuard permission={PermissionCodes.Cycle} right={Rights.Add}>
            <PatientSummary />
          </PermissionGuard>
        ),
      },
      // {
      //   path: 'ipd',
      //   element: (
      //     <PermissionGuard permission={PermissionCodes.Cycle} right={Rights.Add}>
      //       <IPDPatients />
      //     </PermissionGuard>
      //   ),
      // },
    ],
  },
  {
    path: 'ipd',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '',
        element: <IPDPatients />,
      },
      {
        path: ':id/edit',
        element: <IPDPatientDetails />,
      },
    ],
  },
  {
    path: 'doctors',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '',
        element: <DoctorSearch />,
      },
    ],
  },
  {
    path: 'staff',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '',
        element: <StaffSearch />,
      },
      {
        path: ':id/edit',
        element: <StaffEditPage />,
      },
    ],
  },
  {
    path: 'stock',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '',
        element: <StockSearch />,
      },
      {
        path: ':id/edit',
        element: <StockEdit />,
      },
    ],
  },
  {
    path: 'attendance',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '',
        element: <AttendanceSearch />,
      },
    ],
  },
  {
    path: 'payroll',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '',
        element: <PayrollSearch />,
      },
      {
        path: 'attendance',
        element: <AttendanceSearch />,
      },
    ],
  },
  // {
  //   path: 'lists',
  //   element: (
  //     <AuthGuard>
  //       <MainLayout />
  //     </AuthGuard>
  //   ),
  //   children: [
  //     {
  //       path: '',
  //       element: <ListSearch />,
  //     },
  //     {
  //       path: ':id/edit',
  //       element: <ListEditPage />,
  //     },
  //   ],
  // },
  {
    path: 'payments',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '',
        element: <PaymentSearch />,
      },
    ],
  },
  {
    path: 'departments',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '',
        element: <DepartmentSearch />,
      },
    ],
  },
  {
    path: 'appointments',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '',
        element: (
          <PermissionGuard permission={PermissionCodes.Cycle} right={Rights.Search}>
            <AppointmentsSearch />
          </PermissionGuard>
        ),
      },
    ],
  },
  {
    path: 'pathology',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: 'booked-test',
        element: <LabPatientSearch page="pathology" />,
      },
      {
        path: 'reports',
        element: <ReportSearch />,
      },
      {
        path: 'book',
        element: <BookTest />,
      },
      {
        path: 'tests',
        element: <ListSearch />,
      },
      {
        path: 'test/:id/edit',
        element: <ListEditPage />,
      },
    ],
  },
  {
    path: 'radiology',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: 'booked-test',
        element: <RadiologyReportTable page="radiology" />,
      },
      {
        path: 'reports',
        element: <ReportSearch />,
      },
      {
        path: 'book',
        element: <BookRadiologyTest />,
      },
      {
        path: 'tests',
        element: <RadiologySearch />,
      },
      {
        path: 'test/:id/edit',
        element: <RadiologyEdit />,
      },
    ],
  },
  {
    path: 'blood-bank',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '',
        element: <BloodBankPage />,
      },
    ],
  },
  // ── Public full-screen display board for TV screens — no auth required ──
  {
    path: 'queue/tv',
    element: <QueueDisplayBoard fullScreen />,
  },
  {
    path: 'queue',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '',
        element: <QueueManagement />,
      },
      {
        path: 'display',
        element: <QueueDisplayBoard />,
      },
    ],
  },
  {
    path: 'analytics',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '',
        element: <AnalyticsSearch />,
      },
    ],
  },
  {
    path: '*',
    children: [
      {
        path: '',
        exact: true,
        element: <Navigate to="/dashboard" />,
      },
      {
        path: 'login',
        element: <Login />,
      },
      {
        path: 'Auth/forgot',
        element: <ForgotPassword />,
      },
      {
        path: '500',
        element: <ServerError />,
      },
      {
        path: '404',
        element: <NotFound />,
      },
      {
        path: 'changepassword/:tokenId',
        element: <ClientPassword />,
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
];

export default routes;
