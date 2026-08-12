import React from 'react';
import { Box, Paper, Typography } from '@mui/material';
import useAuth from '../../../../hooks/useAuth';
// import { Trans, useTranslation } from 'react-i18next';
import { useTranslation } from 'react-i18next';
// import { Link } from 'react-router-dom';

const GreetWidget = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { FirstName, LastName } = user || {};
  return (
    <Paper
      sx={{
        display: 'flex',
        flexDirection: 'coloumn',
        flexWrap: 'wrap',
        height: '100%',
        overflow: 'hidden',
        '&::before': {
          pointerEvents: 'none',
          content: '""',
          display: 'block',
          position: 'absolute',
          width: '100%',
          height: '100%',
          padding: 0,
          opacity: 0.15,
          backgroundImage: 'url(\'/static/images/welcome_widget_bg.svg\')',
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover',
        },
      }}
    >
      <Box p={2} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h4">
            {t('Label_HiUser', { username: `${FirstName} ${LastName}` })}
          </Typography>

          <Typography variant="h6" sx={{ pl: 2 }}>
            {t('Header_WelcomeToDashboard')}
          </Typography>
        </Box>
        <Box>

          {/* <Typography variant="h6">
            <Trans
              i18nKey="Label_AssignedXActions"
              values={{ n: 20 }}
              components={[
                <Link to="/myactions" />
              ]}
            />
          </Typography>
          <Typography variant="h6">
            <Trans
              i18nKey="Label_XAnnouncemnets"
              values={{ n: 20 }}
              components={[
                <Link to="/myannouncements" />
              ]}
            />
          </Typography> */}
        </Box>

      </Box>
    </Paper>
  );
};

export default GreetWidget;
