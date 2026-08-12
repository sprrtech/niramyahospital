import { Box, Typography } from '@mui/material';

const TabPanel = (props) => {
  const { children, value, index, selected, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== selected}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === selected && (
      <Box sx={{ p: 1, pt: 1.5 }}>
        <Typography>{children}</Typography>
      </Box>
      )}
    </div>
  );
};

export default TabPanel;
