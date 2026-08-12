import { Box, Typography } from '@mui/material';
import IF from '../../ui/IF';

const SearchResultHeader = ({ title, headerActionComponent, actionComponent, showTitle = false, sx }) => (
  <Box
    sx={{
      alignItems: 'center',
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      mb: 1,
      mt: -1,
      ...sx
    }}
  >
    <Box sx={{ alignItems: 'center', display: 'flex' }}>
      <IF condition={showTitle}>
        <Typography
          pr={1}
          color="textSecondary" variant="subtitle1" sx={{ fontWeight: 'medium' }}
        >
          {title}
        </Typography>
      </IF>
      {headerActionComponent}
    </Box>
    <Box
      sx={{
        alignItems: 'center',
        display: 'flex',
      }}
    >
      {actionComponent}
    </Box>
  </Box>
);

export default SearchResultHeader;
