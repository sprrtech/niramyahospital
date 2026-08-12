import * as React from 'react';
import PropTypes from 'prop-types';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import { Card } from '@mui/material';
import FunctionalityResult from './components/FunctionalityResult/FunctionalityResult';
import CustomFunctionalityResult from './components/CustomFunctionalityResult/CustomFunctionalityResult';

function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

function a11yProps(index) {
  return {
    id: `-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

export default function FunctionalityTabs(props) {
  const {
    isLoading,
    functionalities,
    customFunctions,
    isEditMode,
    onCustomFunctionChange,
    onUpdateCheckbox,
    onUpdateAllCheckbox,
    onUpdateRowCheckbox,
    ...other
  } = props;
  const [value, setValue] = React.useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <Card {...other}>
      <Box sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={value} onChange={handleChange} aria-label="Functionality tabs">
            <Tab label="Functionality" {...a11yProps(0)} />
            <Tab label="Custom Functionality" {...a11yProps(1)} />
          </Tabs>
        </Box>
        <TabPanel value={value} index={0}>
          <FunctionalityResult
            isLoading={isLoading}
            isEditMode={isEditMode}
            functionalities={functionalities}
            onUpdateCheckbox={onUpdateCheckbox}
            onUpdateAllCheckbox={onUpdateAllCheckbox}
            onUpdateRowCheckbox={onUpdateRowCheckbox}
          />
        </TabPanel>
        <TabPanel value={value} index={1}>
          <CustomFunctionalityResult
            isLoading={isLoading}
            isEditMode={isEditMode}
            customFunctions={customFunctions}
            onCustomFunctionChange={onCustomFunctionChange}
          />
        </TabPanel>
      </Box>
    </Card>
  );
}
