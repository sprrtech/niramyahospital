import PropTypes from 'prop-types';
import { Box, Card, Stack, Typography } from '@mui/material';

// Card with a titled header row and a body. The standard container for
// charts, tables and grouped content on dashboards and detail pages.
const SectionCard = ({ title, subtitle, action, children, bodySx, sx, noBodyPadding }) => (
  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', ...sx }}>
    {(title || action) && (
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={2}
        sx={{ px: 2.5, pt: 2.25, pb: noBodyPadding ? 2 : 0 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" sx={{ fontSize: '0.9375rem' }}>{title}</Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
      </Stack>
    )}
    <Box sx={{ flex: '1 1 auto', minHeight: 0, ...(noBodyPadding ? {} : { p: 2.5 }), ...bodySx }}>
      {children}
    </Box>
  </Card>
);

SectionCard.propTypes = {
  title: PropTypes.node,
  subtitle: PropTypes.node,
  action: PropTypes.node,
  children: PropTypes.node,
  bodySx: PropTypes.object,
  sx: PropTypes.object,
  noBodyPadding: PropTypes.bool,
};

export default SectionCard;
