import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Box } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import Sidebar from './Navigation/Sidebar';
import Navbar from './Navigation/NavBar';

const SIDEBAR_PREF_KEY = 'hc.sidebarExpanded';

const readSidebarPref = () => {
  try {
    const v = window.localStorage.getItem(SIDEBAR_PREF_KEY);
    return v === null ? true : v === '1';
  } catch {
    return true;
  }
};

const MainLayout = () => {
  const location = useLocation();
  const lgUp = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  // Desktop: expanded / collapsed rail (remembered). Mobile: overlay drawer.
  const [isSidebarOpen, setIsSidebarOpen] = useState(lgUp ? readSidebarPref() : false);
  const layoutContentRef = useRef(null);

  useEffect(() => {
    setIsSidebarOpen(lgUp ? readSidebarPref() : false);
  }, [lgUp]);

  useEffect(() => {
    if (layoutContentRef.current) {
      layoutContentRef.current.scrollTop = 0;
    }
  }, [location.pathname]);

  const toggleSideBarHandler = () => {
    setIsSidebarOpen((prev) => {
      const next = !prev;
      if (lgUp) {
        try { window.localStorage.setItem(SIDEBAR_PREF_KEY, next ? '1' : '0'); } catch { /* ignore */ }
      }
      return next;
    });
  };

  return (
    <Box
      sx={{
        display: 'flex',
        height: '100%',
        width: '100%',
        overflow: 'hidden',
        bgcolor: 'background.default',
      }}
    >
      <Sidebar
        onSidebarClose={() => setIsSidebarOpen(false)}
        onToggleCollapse={toggleSideBarHandler}
        isSidebarOpen={isSidebarOpen}
      />

      <Box sx={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minWidth: 0, height: '100%' }}>
        <Navbar onSidebarMobileOpen={toggleSideBarHandler} open={isSidebarOpen} />
        <Box
          component="main"
          ref={layoutContentRef}
          sx={{
            flex: '1 1 auto',
            minHeight: 0,
            overflow: 'auto',
            position: 'relative',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default MainLayout;
