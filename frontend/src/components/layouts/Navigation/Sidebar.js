import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Avatar, Box, Drawer, IconButton, InputAdornment, InputBase, Tooltip, Typography } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import KeyboardDoubleArrowLeftRoundedIcon from '@mui/icons-material/KeyboardDoubleArrowLeftRounded';
import KeyboardDoubleArrowRightRoundedIcon from '@mui/icons-material/KeyboardDoubleArrowRightRounded';
import NavSection from './NavSection';
import { openDrawerWidth, closeDrawerWidth, navBarHeight } from './NavBar';
import useNavSections, { navSecForNonAdmin } from './SidebarConfig';
import logoFull from '../../../assets/logo-tight.png';
import logoMark from '../../../assets/logo-mark.png';
import useAuth from '../../../hooks/useAuth';
import { getDashboardData } from '../../../services/api/MasterDataApi';
import { motion, radius } from '../../../theme/tokens';

export const ROLE_NAMES = { 1: 'Administrator', 2: 'Pathology Lab', 3: 'Doctor', 4: 'Radiology' };

export const PTPLogoLink = ({ collapsed }) => (
  <Box
    component={RouterLink}
    to="/"
    aria-label="HospitalCare home"
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
      px: collapsed ? 1 : 1.5,
    }}
  >
    {/* The logo artwork has a white background, so it sits on a white tile (visible in dark mode). */}
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        borderRadius: '10px',
        overflow: 'hidden',
        bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#FFFFFF' : 'transparent'),
        p: (theme) => (theme.palette.mode === 'dark' ? 0.75 : 0),
      }}
    >
      <img
        src={collapsed ? logoMark : logoFull}
        alt="HospitalCare"
        style={{ display: 'block', width: collapsed ? 40 : '100%', maxWidth: collapsed ? 40 : 230, height: 'auto' }}
      />
    </Box>
  </Box>
);

// Menu paths that show a live count badge, and the dashboard field for each.
const BADGE_FIELDS = {
  '/appointments': (d) => d.TotalAppointments,
  '/ipd': (d) => d.TotalAdmittedCount,
  '/doctors': (d) => d.TotalDoctorCount,
  '/staff': (d) => d.TotalStaffCount,
};

const nf = new Intl.NumberFormat('en-IN');

const withBadges = (sections, counts) => {
  if (!counts) return sections;
  return sections.map((section) => ({
    ...section,
    items: section.items.map((item) => {
      const get = BADGE_FIELDS[item.path];
      const n = get ? Number(get(counts)) : NaN;
      if (!get || !Number.isFinite(n) || n <= 0) return item;
      return { ...item, info: <span className="nav-badge">{nf.format(n)}</span> };
    }),
  }));
};

const filterSections = (sections, query) => {
  const q = query.trim().toLowerCase();
  if (!q) return sections;
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter((x) => x.title.trim().toLowerCase().includes(q)),
    }))
    .filter((section) => section.items.length > 0);
};

const Sidebar = (props) => {
  const { onSidebarClose, isSidebarOpen, onToggleCollapse } = props;
  const { user } = useAuth();
  const { pathname } = useLocation();
  const adminSections = useNavSections();
  const isAdmin = user?.roleID === 1;
  const [counts, setCounts] = useState(null);
  const sections = useMemo(
    () => (isAdmin ? withBadges(adminSections, counts) : navSecForNonAdmin),
    [isAdmin, adminSections, counts]
  );
  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const [query, setQuery] = useState('');

  const collapsed = lgUp && !isSidebarOpen;

  // Counts for the menu badges (admins only; same endpoint as the dashboard).
  useEffect(() => {
    if (!isAdmin) return undefined;
    const abortController = new AbortController();
    getDashboardData(abortController)
      .then((data) => setCounts(data || null))
      .catch(() => {});
    return () => abortController.abort();
  }, [isAdmin]);
  const visibleSections = useMemo(() => filterSections(sections, query), [sections, query]);

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.username || 'User';
  const initials = ((user?.firstName || '').charAt(0) + (user?.lastName || '').charAt(0)).toUpperCase() || 'U';

  const onNavigateHandler = (path) => {
    if (!lgUp && isSidebarOpen && pathname !== path) {
      onSidebarClose();
    }
  };

  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: 'background.sidebar',
        borderRight: '1px solid',
        borderColor: 'divider',
      }}
    >
      {/* Brand */}
      <Box sx={{ minHeight: navBarHeight, py: collapsed ? 1.5 : 2, flexShrink: 0, display: 'flex', alignItems: 'center' }}>
        <PTPLogoLink collapsed={collapsed} />
      </Box>

      {/* Menu search */}
      <Box sx={{ px: collapsed ? 1.25 : 1.5, pb: 1.5, flexShrink: 0 }}>
        {collapsed ? (
          <Tooltip title="Search menu" placement="right">
            <IconButton onClick={onToggleCollapse} sx={{ width: '100%', borderRadius: `${radius.sm}px` }} aria-label="Search menu">
              <SearchRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        ) : (
          <InputBase
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search menu"
            inputProps={{ 'aria-label': 'Search menu' }}
            startAdornment={(
              <InputAdornment position="start" sx={{ ml: 0.25 }}>
                <SearchRoundedIcon sx={{ fontSize: 17, color: 'text.tertiary' }} />
              </InputAdornment>
            )}
            endAdornment={query ? (
              <IconButton size="small" onClick={() => setQuery('')} aria-label="Clear search" sx={{ p: 0.25 }}>
                <CloseRoundedIcon sx={{ fontSize: 16 }} />
              </IconButton>
            ) : null}
            sx={{
              width: '100%',
              height: 34,
              px: 1,
              fontSize: '0.8125rem',
              borderRadius: `${radius.sm}px`,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              transition: `box-shadow ${motion.base} ${motion.ease}, border-color ${motion.base}`,
              '&.Mui-focused': { borderColor: 'primary.main', boxShadow: (theme) => `0 0 0 3px ${theme.tokens.ring}` },
            }}
          />
        )}
      </Box>

      {/* Navigation */}
      <Box
        sx={{
          flex: '1 1 auto',
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          px: collapsed ? 1.25 : 1.5,
          pb: 2,
          '&::-webkit-scrollbar': { width: 6 },
        }}
      >
        {visibleSections.map((section) => (
          <NavSection
            key={section.title}
            collapsed={collapsed ? 1 : 0}
            pathname={pathname}
            onNavigate={onNavigateHandler}
            forceExpanded={!!query}
            {...section}
          />
        ))}
        {visibleSections.length === 0 && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', px: 1.25, py: 2 }}>
            No menu items match “{query}”.
          </Typography>
        )}
      </Box>

      {/* User + collapse */}
      <Box
        sx={{
          flexShrink: 0,
          borderTop: '1px solid',
          borderColor: 'divider',
          p: collapsed ? 1.25 : 1.5,
          display: 'flex',
          flexDirection: collapsed ? 'column' : 'row',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Tooltip title={collapsed ? fullName : ''} placement="right">
          <Box
            component={RouterLink}
            to="/account"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              flex: collapsed ? '0 0 auto' : '1 1 auto',
              minWidth: 0,
              p: 0.5,
              borderRadius: `${radius.sm}px`,
              color: 'inherit',
              textDecoration: 'none',
              transition: `background-color ${motion.fast}`,
              '&:hover': { bgcolor: 'action.hover' },
            }}
          >
            <Avatar
              sx={{
                width: 30,
                height: 30,
                fontSize: '0.75rem',
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
              }}
            >
              {initials}
            </Avatar>
            {!collapsed && (
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600, lineHeight: 1.3, color: 'text.primary' }}>
                  {fullName}
                </Typography>
                <Typography variant="caption" noWrap sx={{ display: 'block', color: 'text.secondary', lineHeight: 1.3 }}>
                  {ROLE_NAMES[user?.roleID] || user?.email || ''}
                </Typography>
              </Box>
            )}
          </Box>
        </Tooltip>
        {lgUp && (
          <Tooltip title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} placement="right">
            <IconButton size="small" onClick={onToggleCollapse} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
              {collapsed
                ? <KeyboardDoubleArrowRightRoundedIcon fontSize="small" />
                : <KeyboardDoubleArrowLeftRoundedIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        )}
      </Box>
    </Box>
  );

  if (lgUp) {
    return (
      <Box
        component="aside"
        sx={{
          width: collapsed ? closeDrawerWidth : openDrawerWidth,
          flexShrink: 0,
          height: '100%',
          overflow: 'hidden',
          transition: `width ${motion.slow} ${motion.ease}`,
        }}
      >
        <Box sx={{ width: collapsed ? closeDrawerWidth : openDrawerWidth, height: '100%', transition: `width ${motion.slow} ${motion.ease}` }}>
          {content}
        </Box>
      </Box>
    );
  }

  return (
    <Drawer
      anchor="left"
      onClose={onSidebarClose}
      open={isSidebarOpen}
      variant="temporary"
      ModalProps={{ keepMounted: true }}
      PaperProps={{ sx: { width: openDrawerWidth, border: 'none' } }}
    >
      {content}
    </Drawer>
  );
};

export default Sidebar;
