import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import { Box, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import ArrowDropUpRoundedIcon from '@mui/icons-material/ArrowDropUpRounded';
import ArrowDropDownRoundedIcon from '@mui/icons-material/ArrowDropDownRounded';
import { Line } from 'react-chartjs-2';
import '../charts/chartSetup';
import { kpiFills, motion } from '../../theme/tokens';

// Small white trend line drawn behind the KPI value.
const Sparkline = ({ data }) => (
  <Line
    aria-hidden
    data={{
      labels: data.map((_, i) => i),
      datasets: [{
        data,
        borderColor: 'rgba(255,255,255,0.55)',
        backgroundColor: 'rgba(255,255,255,0.10)',
        fill: true,
        tension: 0.42,
        borderWidth: 2,
        pointRadius: 0,
      }],
    }}
    options={{
      maintainAspectRatio: false,
      animation: { duration: 600 },
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      scales: { x: { display: false }, y: { display: false, beginAtZero: true } },
      events: [],
    }}
  />
);

// Coloured KPI card: label, big value, caption, optional trend line + change.
const KpiCard = ({ label, value, caption, icon, fill, spark, change, changeLabel, to, loading, title }) => {
  const showSpark = Array.isArray(spark) && spark.length > 1 && spark.some((v) => v > 0);
  const up = change != null && change >= 0;

  const body = (
    <Box
      title={title}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
        minHeight: 150,
        p: { xs: 2, sm: 2.5 },
        borderRadius: '16px',
        color: '#FFFFFF',
        background: kpiFills[fill] || kpiFills.navy,
        boxShadow: '0 1px 2px rgba(0,0,0,0.08), 0 8px 24px -12px rgba(0,0,0,0.35)',
        transition: `transform ${motion.base} ${motion.ease}, box-shadow ${motion.base} ${motion.ease}`,
        ...(to && {
          '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 2px 4px rgba(0,0,0,0.1), 0 16px 32px -14px rgba(0,0,0,0.45)' },
        }),
      }}
    >
      {/* Medical-cross watermark, echoing the logo */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          bottom: -34,
          right: -30,
          width: 128,
          height: 128,
          opacity: 0.08,
          transform: 'rotate(-12deg)',
          pointerEvents: 'none',
          '&::before, &::after': { content: '""', position: 'absolute', bgcolor: '#FFFFFF', borderRadius: '10px' },
          '&::before': { left: '34%', top: 0, width: '32%', height: '100%' },
          '&::after': { top: '34%', left: 0, height: '32%', width: '100%' },
        }}
      />

      {showSpark && (
        <Box sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '42%', pointerEvents: 'none', opacity: 0.9 }}>
          <Sparkline data={spark} />
        </Box>
      )}

      <Stack sx={{ position: 'relative', height: '100%' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
          <Typography noWrap sx={{ fontSize: '0.875rem', fontWeight: 500, color: 'rgba(255,255,255,0.88)', lineHeight: 1.3, minWidth: 0 }}>
            {label}
          </Typography>
          <Box
            sx={{
              width: 36,
              height: 36,
              flexShrink: 0,
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'rgba(255,255,255,0.18)',
              '& svg': { fontSize: 19, color: '#FFFFFF' },
            }}
          >
            {icon}
          </Box>
        </Stack>

        {loading ? (
          <Skeleton variant="rounded" width="60%" height={40} sx={{ bgcolor: 'rgba(255,255,255,0.18)', mt: 0.5 }} />
        ) : (
          <Typography
            className="tabular-nums"
            sx={{ fontSize: { xs: '1.75rem', sm: '2.125rem' }, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.05, mt: 0.25 }}
          >
            {value}
          </Typography>
        )}

        <Box sx={{ mt: 'auto', pt: 1.5, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          {change != null && !loading && (
            <Tooltip title={changeLabel || ''}>
              <Box
                component="span"
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  pr: 1,
                  pl: 0.25,
                  height: 22,
                  borderRadius: '11px',
                  bgcolor: 'rgba(0,0,0,0.18)',
                  fontSize: '0.75rem',
                  fontWeight: 650,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {up ? <ArrowDropUpRoundedIcon sx={{ fontSize: 20 }} /> : <ArrowDropDownRoundedIcon sx={{ fontSize: 20 }} />}
                {Math.abs(change).toFixed(1)}%
              </Box>
            </Tooltip>
          )}
          {caption && (
            <Typography sx={{ fontSize: '0.8125rem', fontWeight: 500, color: 'rgba(255,255,255,0.88)' }}>
              {caption}
            </Typography>
          )}
        </Box>
      </Stack>
    </Box>
  );

  return to ? (
    <NavLink to={to} style={{ textDecoration: 'none', display: 'block', height: '100%' }}>{body}</NavLink>
  ) : body;
};

KpiCard.propTypes = {
  label: PropTypes.node.isRequired,
  value: PropTypes.node,
  caption: PropTypes.node,
  icon: PropTypes.node,
  fill: PropTypes.oneOf(['navy', 'blue', 'sky', 'green', 'coral', 'brand']),
  spark: PropTypes.arrayOf(PropTypes.number),
  change: PropTypes.number,
  changeLabel: PropTypes.string,
  to: PropTypes.string,
  loading: PropTypes.bool,
  title: PropTypes.string,
};

export default KpiCard;
