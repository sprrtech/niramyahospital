import { CircularProgress } from '@mui/material';
import { Box } from '@mui/system';

const LoadingIndicator = () => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
    <CircularProgress />
  </Box>
);

export default LoadingIndicator;
