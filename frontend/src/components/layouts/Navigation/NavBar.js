import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { matchPath, useLocation } from 'react-router-dom';
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import ViewSidebarOutlinedIcon from '@mui/icons-material/ViewSidebarOutlined';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import { format } from 'date-fns';
import AccountPopover from '../../Popovers/AccountPopover/AccountPopover';
import ThemeIcon from '../ThemeIcon';
import SearchDialog from './SearchDialog';
import IF from '../../ui/IF';
import useAuth from '../../../hooks/useAuth';
import useNavSections, { navSecForNonAdmin } from './SidebarConfig';

export const openDrawerWidth = 264;
export const closeDrawerWidth = 72;
export const navBarHeight = 60;
export const drawerWidth = openDrawerWidth;

// Finds the menu entry for the current route, to title the top bar.
const useCurrentPage = (pathname) => {
  const { user } = useAuth();
  const adminSections = useNavSections();
  const sections = user?.roleID !== 1 ? navSecForNonAdmin : adminSections;

  return useMemo(() => {
    let best = null;
    sections.forEach((section) => {
      (section.items || []).forEach((item) => {
        if (item.path && matchPath({ path: item.path, end: false }, pathname)) {
          if (!best || item.path.length > best.item.path.length) best = { section, item };
        }
      });
    });
    return best;
  }, [sections, pathname]);
};

const Navbar = (props) => {
  const { onSidebarMobileOpen, open } = props;
  const { pathname } = useLocation();
  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const current = useCurrentPage(pathname);
  const [openDialog, setOpenDialog] = useState(false);

  const sectionTitle = current?.section?.title;
  const pageTitle = current?.item?.title || 'HospitalCare';
  const showSection = sectionTitle && sectionTitle !== pageTitle;

  return (
    <>
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: (theme) => theme.zIndex.appBar,
          height: navBarHeight,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: { xs: 1.5, sm: 2.5 },
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(9,12,12,0.72)' : 'rgba(255,255,255,0.78)'),
          backdropFilter: 'saturate(180%) blur(12px)',
        }}
      >
        <Tooltip title={lgUp ? (open ? 'Collapse sidebar' : 'Expand sidebar') : 'Open menu'}>
          <IconButton onClick={onSidebarMobileOpen} aria-label="Toggle sidebar" sx={{ color: 'text.secondary' }}>
            {lgUp ? <ViewSidebarOutlinedIcon fontSize="small" sx={{ transform: 'scaleX(-1)' }} /> : <MenuRoundedIcon fontSize="small" />}
          </IconButton>
        </Tooltip>

        <Box sx={{ width: '1px', height: 20, bgcolor: 'divider', mx: 0.5, display: { xs: 'none', sm: 'block' } }} />

        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ minWidth: 0, flexGrow: 1 }}>
          {showSection && (
            <>
              <Typography
                variant="body2"
                noWrap
                sx={{ color: 'text.secondary', fontWeight: 500, display: { xs: 'none', md: 'block' } }}
              >
                {sectionTitle}
              </Typography>
              <ChevronRightRoundedIcon sx={{ fontSize: 16, color: 'text.tertiary', display: { xs: 'none', md: 'block' } }} />
            </>
          )}
          <Typography variant="body2" noWrap sx={{ color: 'text.primary', fontWeight: 600 }}>
            {pageTitle}
          </Typography>
        </Stack>

        <Stack
          direction="row"
          alignItems="center"
          spacing={0.75}
          sx={{
            display: { xs: 'none', md: 'flex' },
            color: 'text.secondary',
            px: 1.25,
            height: 30,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            bgcolor: 'background.paper',
          }}
        >
          <CalendarTodayOutlinedIcon sx={{ fontSize: 14 }} />
          <Typography variant="caption" sx={{ fontWeight: 500, whiteSpace: 'nowrap' }}>
            {format(new Date(), 'EEE, d MMM yyyy')}
          </Typography>
        </Stack>

        <ThemeIcon />

        <Box sx={{ ml: 0.5 }}>
          <AccountPopover />
        </Box>
      </Box>
      <IF condition={openDialog}>
        <SearchDialog toggleDrawer={() => setOpenDialog((prev) => !prev)} />
      </IF>
    </>
  );
};

Navbar.propTypes = {
  onSidebarMobileOpen: PropTypes.func,
  open: PropTypes.bool,
};

export default Navbar;
