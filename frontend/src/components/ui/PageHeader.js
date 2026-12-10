import PropTypes from 'prop-types';
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import BreadcrumbNav from '../BreadcrumbNav/BreadcrumbNav';
import { displayFontFamily } from '../../theme/tokens';

// Standard page header: breadcrumbs, title, optional subtitle and actions.
// Used by SearchPageLayout, DetailPageLayout and pages with their own layout.
const PageHeader = ({ title, subtitle, breadcrumbs, actions, onBack, sx }) => (
  <Stack
    direction={{ xs: 'column', sm: 'row' }}
    justifyContent="space-between"
    alignItems={{ xs: 'flex-start', sm: 'flex-end' }}
    spacing={2}
    sx={{ mb: 3, ...sx }}
  >
    <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ minWidth: 0 }}>
      {onBack && (
        <Tooltip title="Back">
          <IconButton
            onClick={onBack}
            aria-label="Go back"
            sx={{ mt: breadcrumbs?.length ? 2.75 : 0, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}
          >
            <ArrowBackRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      <Box sx={{ minWidth: 0 }}>
        {breadcrumbs?.length > 0 && <BreadcrumbNav links={breadcrumbs} sx={{ mb: 0.75 }} />}
        <Typography component="h1" variant="h4" sx={{ fontFamily: displayFontFamily, fontWeight: 700, letterSpacing: '-0.01em', fontSize: { xs: '1.5rem', md: '1.875rem' } }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
    </Stack>
    {actions && (
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ flexShrink: 0 }}>
        {actions}
      </Stack>
    )}
  </Stack>
);

PageHeader.propTypes = {
  title: PropTypes.node,
  subtitle: PropTypes.node,
  breadcrumbs: PropTypes.array,
  actions: PropTypes.node,
  onBack: PropTypes.func,
  sx: PropTypes.object,
};

export default PageHeader;

// Consistent page padding + entry animation for every page body.
export const PageContainer = ({ children, sx }) => (
  <Box
    sx={{
      px: { xs: 2, sm: 3, lg: 4 },
      py: { xs: 2.5, sm: 3.5 },
      maxWidth: 1600,
      mx: 'auto',
      width: '100%',
      animation: 'hcFadeUp 260ms cubic-bezier(0.2, 0, 0, 1)',
      ...sx,
    }}
  >
    {children}
  </Box>
);
