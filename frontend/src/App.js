// import { CssBaseline, ThemeProvider } from '@mui/material';
import { CssBaseline, ThemeProvider } from '@mui/material';

import { Toaster } from 'react-hot-toast';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
// import SettingsDrawer from "./components/ui/SettingsDrawer";
import routes from './routes';
import useSettings from './hooks/useSettings';
import { createCustomTheme } from './theme';
import RTL from './components/ui/RTL';

import './i18n/i18n';
// import useScrollReset from './hooks/useScrollReset';
import { useEffect, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { initialize } from './store/actions/authActions';
import { GlobalModal } from './components/GlobalDialog/GlobalDialog';
import apiConfig from './services/apiConfig';

export const storedAckedVersion = localStorage.getItem('Version_Acked');
export const currentVersion = apiConfig.Version;

function App() {
  const dispatch = useDispatch();

  const { settings } = useSettings();
  const theme = useMemo(() => createCustomTheme({
    direction: settings.direction,
    responsiveFontSizes: settings.responsiveFontSizes,
    roundedCorners: settings.roundedCorners,
    theme: settings.theme,
  }), [settings.direction, settings.responsiveFontSizes, settings.roundedCorners, settings.theme]);

  // New browser router that supports Data APIs. Created once, so switching
  // theme does not remount the current page (and lose unsaved form input).
  const router = useMemo(() => createBrowserRouter(routes, {
    future: { v7_startTransition: true },
  }), []);

  // Lets plain CSS (e.g. data grids) follow light / dark mode.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme.palette.mode);
    document.documentElement.style.colorScheme = theme.palette.mode;
  }, [theme.palette.mode]);

  // useScrollReset();

  useEffect(() => {
    const abortController = new AbortController();

    dispatch(initialize(abortController));

    return () => {
      abortController.abort();
    };
  }, [dispatch]);

  return (
    <ThemeProvider theme={theme}>
      <RTL direction={settings.direction}>
        <CssBaseline />
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              fontFamily: theme.typography.fontFamily,
              fontSize: '0.875rem',
              borderRadius: 10,
              border: `1px solid ${theme.palette.divider}`,
              background: theme.palette.background.paper,
              color: theme.palette.text.primary,
              boxShadow: theme.tokens.shadowLg,
            },
          }}
        />
        {/* <SettingsDrawer /> */}
        <GlobalModal>
          <RouterProvider router={router} />
        </GlobalModal>
      </RTL>
    </ThemeProvider>
  );
}

export default App;
