import { Divider, Paper, Tab, Tabs } from '@mui/material';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import AccountGeneralSettings from './components/AccountGeneralSettings/AccountGeneralSettings';

const AccountTabs = {
  General: 'General',
};

const AccountSetting = () => {
  const { t } = useTranslation();

  const breadcrumbsLinks = useMemo(
    () => [{ to: '/', text: 'Home' }, { text: t('Header_Profile') }],
    [t]
  );

  return (
    <SearchPageLayout
      title={t('Header_Profile')}
      headerText={t('Header_Profile')}
      navLinks={breadcrumbsLinks}
      ResultComponent={
        <Paper elevation={6}>
          <Tabs
            indicatorColor="primary"
            scrollButtons="auto"
            textColor="primary"
            value={AccountTabs.General}
            variant="scrollable"
            aria-label="General tab"
          >
            <Tab key="User" value={AccountTabs.General} label={t('Tab_Profile')} />
          </Tabs>

          <Divider />

          <AccountGeneralSettings />
        </Paper>
      }
    />
  );
};

export default AccountSetting;
