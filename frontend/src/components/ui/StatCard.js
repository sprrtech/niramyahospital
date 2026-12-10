import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import { Box, Card, Skeleton, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { motion, radius } from '../../theme/tokens';

// KPI card: label, large value, tinted icon and an optional link.
const StatCard = ({ label, value, icon, color, to, linkLabel, caption, loading }) => {
  const body = (
    <Card
      sx={{
        p: { xs: 2, sm: 2.5 },
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        position: 'relative',
        overflow: 'hidden',
        transition: `transform ${motion.base} ${motion.ease}, box-shadow ${motion.base} ${motion.ease}, border-color ${motion.base}`,
        ...(to && {
          cursor: 'pointer',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: (theme) => theme.tokens.shadowMd,
            borderColor: (theme) => theme.tokens.borderStrong,
            '& .stat-link-arrow': { transform: 'translateX(3px)' },
          },
        }),
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
          {label}
        </Typography>
        <Box
          sx={{
            width: 34,
            height: 34,
            flexShrink: 0,
            borderRadius: `${radius.sm}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color,
            bgcolor: alpha(color, 0.1),
            boxShadow: `inset 0 0 0 1px ${alpha(color, 0.16)}`,
            '& svg': { fontSize: 18 },
          }}
        >
          {icon}
        </Box>
      </Stack>

      {loading ? (
        <Skeleton variant="rounded" width="55%" height={34} />
      ) : (
        <Typography
          className="tabular-nums"
          sx={{ fontSize: { xs: '1.375rem', sm: '1.625rem', md: '1.875rem' }, fontWeight: 650, letterSpacing: '-0.03em', lineHeight: 1.1 }}
        >
          {value}
        </Typography>
      )}

      {(caption || to) && (
        <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap columnGap={1} rowGap={0.5} sx={{ mt: 'auto' }}>
          <Typography variant="caption" color="text.secondary">{caption}</Typography>
          {to && (
            <Stack direction="row" alignItems="center" spacing={0.5} sx={{ color: 'primary.main' }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }}>{linkLabel || 'View'}</Typography>
              <ArrowForwardRoundedIcon
                className="stat-link-arrow"
                sx={{ fontSize: 14, transition: `transform ${motion.base} ${motion.ease}` }}
              />
            </Stack>
          )}
        </Stack>
      )}
    </Card>
  );

  return to ? (
    <NavLink to={to} style={{ textDecoration: 'none', color: 'inherit', display: 'block', height: '100%' }}>
      {body}
    </NavLink>
  ) : body;
};

StatCard.propTypes = {
  label: PropTypes.node.isRequired,
  value: PropTypes.node,
  icon: PropTypes.node,
  color: PropTypes.string,
  to: PropTypes.string,
  linkLabel: PropTypes.string,
  caption: PropTypes.node,
  loading: PropTypes.bool,
};

StatCard.defaultProps = {
  color: '#3563E9',
};

export default StatCard;
