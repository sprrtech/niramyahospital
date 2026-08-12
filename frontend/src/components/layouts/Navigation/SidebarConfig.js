import HomeIcon from '@mui/icons-material/Home';
import useAuth from '../../../hooks/useAuth';
import { useCallback, useEffect, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { PermissionCodes, PermissionRights } from '../../Guards/PermissionGuard/PermissionGuard';

import AppRegistrationIcon from '@mui/icons-material/AppRegistration';
import SosIcon from '@mui/icons-material/Sos';
import SearchIcon from '@mui/icons-material/Search';
import SettingsIcon from '@mui/icons-material/Settings';
import SummarizeIcon from '@mui/icons-material/Summarize';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import AirlineSeatFlatIcon from '@mui/icons-material/AirlineSeatFlat';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import BarChartIcon from '@mui/icons-material/BarChart';
import EventIcon from '@mui/icons-material/Event';
import PrintIcon from '@mui/icons-material/Print';
import TodayIcon from '@mui/icons-material/Today';
import GroupIcon from '@mui/icons-material/Group';
import InventoryIcon from '@mui/icons-material/Inventory';
import PaymentIcon from '@mui/icons-material/Payment';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import QueueIcon from '@mui/icons-material/Queue';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';

export const navSecForNonAdmin = [
  {
    title: 'Home',
    path: '/',
    icon: <HomeIcon fontSize="small" />,
    items: [
      {
        title: 'Dashboard',
        icon: <HomeIcon />,
        path: '/dashboard',
        permission: PermissionCodes.Dashboard,
      }
    ],
  },
];

const useNavSections = () => {
  const { t } = useTranslation();
  const sections = useMemo(
    () => [
      {
        title: t('Home'),
        path: '/',
        icon: <HomeIcon fontSize="small" />,
        items: [
          {
            title: 'Dashboard',
            icon: <HomeIcon />,
            path: '/dashboard',
            permission: PermissionCodes.Dashboard,
          }
        ],
      },
      {
        title: t('Patients'),
        path: '/',
        icon: <AirlineSeatFlatIcon fontSize="small" />,
        items: [
          {
            title: 'Add Patient',
            icon: <AppRegistrationIcon />,
            path: '/patients/add',
            permission: PermissionCodes.Location,
          },
          {
            title: 'OPD Registration',
            icon: <AppRegistrationIcon />,
            path: '/patients/OPDRegistration',
            permission: PermissionCodes.Location,
          },
          {
            title: 'IPD Registration',
            icon: <AppRegistrationIcon />,
            path: '/patients/IPDRegistration',
            permission: PermissionCodes.Location,
          },
          {
            title: 'Emergency Registration',
            icon: <SosIcon />,
            path: '/patients/Emergency',
            permission: PermissionCodes.Location,
          },
          {
            title: 'OPD Patients Summary',
            icon: <SummarizeIcon />,
            path: '/patients/summary',
            permission: PermissionCodes.Location,
          },
          {
            title: 'IPD Patients Summary',
            icon: <SummarizeIcon />,
            path: '/ipd',
            permission: PermissionCodes.Location,
          },

        ],
      },
      {
        title: 'Appointments',
        icon: <SettingsIcon fontSize="small" />,
        items: [
          {
            title: 'Appointment List',
            icon: <EventIcon />,
            path: '/appointments',
          },
          {
            title: 'Queue Management',
            icon: <QueueIcon />,
            path: '/queue',
          },
          {
            title: 'Queue Display',
            icon: <QueueIcon />,
            path: '/queue/display',
          },
        ],
      },
      // },
      {
        title: 'Pathology',
        icon: <SettingsIcon fontSize="small" />,
        items: [
          {
            title: t('Book a Test'),
            icon: <AddCircleOutlineIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/pathology/book',
          },
          {
            title: 'Booked Tests',
            icon: <FormatListNumberedIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/pathology/booked-test',
          },
          {
            title: t('Lab Test / Package'),
            icon: <SearchIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/pathology/tests',
          },
          {
            title: t('Report Search'),
            icon: <PrintIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/pathology/reports',
          },
        ],
      },
      {
        title: 'Radiology',
        icon: <SettingsIcon fontSize="small" />,
        items: [
          {
            title: t('Book a Test'),
            icon: <AddCircleOutlineIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/radiology/book',
          },
          {
            title: 'Booked Tests',
            icon: <FormatListNumberedIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/radiology/booked-test',
          },
          {
            title: t('Radiology Test / Package'),
            icon: <SearchIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/radiology/tests',
          },
          {
            title: t('Report Search'),
            icon: <PrintIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/radiology/reports',
          },
        ],
      },
      {
        title: t('Doctors'),
        path: '/',
        icon: <PrecisionManufacturingIcon fontSize="small" />,
        items: [
          {
            title: 'Doctor Profile',
            icon: <PeopleAltIcon />,
            path: '/doctors',
            permission: PermissionCodes.Enrollment,
          },
        ],
      },
      {
        title: t('Staff'),
        path: '/',
        icon: <SummarizeIcon fontSize="small" />,
        items: [
          {
            title: t('Staff Members'),
            icon: <GroupIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/staff',
          }
        ],
      },
      {
        title: 'Departments',
        icon: <ManageAccountsIcon fontSize="small" />,
        items: [
          {
            title: t('Department List'),
            icon: <SearchIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/departments',
          }
        ],
      },
      {
        title: 'Stock',
        icon: <SettingsIcon fontSize="small" />,
        items: [
          {
            title: t('Stock Search'),
            icon: <InventoryIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/stock',
          }
        ],
      },
      // {
      //   title: 'List',
      //   icon: <ManageAccountsIcon fontSize="small" />,
      //   items: [
      //     {
      //       title: t('List'),
      //       icon: <SearchIcon />,
      //       permission: PermissionCodes.LabSummaryReport,
      //       path: '/lists',
      //     }
      //   ],
      {
        title: 'Payroll',
        icon: <SettingsIcon fontSize="small" />,
        items: [
          {
            title: t('Search'),
            icon: <PaymentIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/payroll',
          },
          {
            title: t('Attendance'),
            icon: <TodayIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/attendance',
          }
        ],
      },
      {
        title: 'Blood Bank',
        icon: <BloodtypeIcon fontSize="small" />,
        items: [
          {
            title: 'Blood Bank',
            icon: <BloodtypeIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/blood-bank',
          },
        ],
      },
      {
        title: 'Accounting & Billing',
        icon: <SettingsIcon fontSize="small" />,
        items: [
          {
            title: t('Search'),
            icon: <CurrencyRupeeIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/payments',
          }
        ],
      },
      {
        title: 'Analytics',
        icon: <SettingsIcon fontSize="small" />,
        items: [
          {
            title: t('Search'),
            icon: <BarChartIcon />,
            permission: PermissionCodes.LabSummaryReport,
            path: '/analytics',
          }
        ],
      },
    ],
    [t]
  );

  // const useNavSections = () => {
  // console.log(sections);
  const { isAuthorized, assignedDivisions } = useAuth();

  const [authorizedSections, setAuthorizedSections] = useState([]);

  const updateNavStatus = useCallback(
    (navItem) => {
      if (!navItem) {
        return;
      }

      const { children } = navItem;
      if (!Array.isArray(children) || children.length === 0) {
        if (navItem.permission) {
          navItem.isAuthorized = isAuthorized({
            permissionCode: navItem.permission,
            right: PermissionRights.Search
          });

          if (navItem.isAuthorized && navItem.divisionId) {
            navItem.isAuthorized = !Array.isArray(assignedDivisions)
              || assignedDivisions.length === 0
              || assignedDivisions.includes(navItem.divisionId);
          }
        } else {
          navItem.isAuthorized = true;
        }

        return;
      }

      children.forEach((childNavItem) => updateNavStatus(childNavItem));

      navItem.isAuthorized = children.findIndex((x) => !!x.isAuthorized) >= 0;
    },
    [assignedDivisions, isAuthorized]
  );

  useEffect(() => {
    sections.forEach((navSection) => {
      if (!Array.isArray(navSection.items)) {
        return;
      }

      navSection.items.forEach((item) => updateNavStatus(item));
      navSection.isAuthorized = navSection.items.findIndex((x) => !!x.isAuthorized) >= 0;
    });

    setAuthorizedSections(sections);
  }, [sections, updateNavStatus]);

  return authorizedSections;
};

export default useNavSections;
