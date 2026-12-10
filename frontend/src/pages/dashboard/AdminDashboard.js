import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { NavLink, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import {
  Avatar, Box, Button, ButtonBase, Card, Grid, MenuItem, Select, Skeleton, Stack, ToggleButton, ToggleButtonGroup, Tooltip, Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { Bar, Line } from 'react-chartjs-2';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import PersonAddAltRoundedIcon from '@mui/icons-material/PersonAddAltRounded';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import StethoscopeIcon from '@mui/icons-material/MedicalServicesOutlined';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import BedOutlinedIcon from '@mui/icons-material/BedOutlined';
import EmergencyOutlinedIcon from '@mui/icons-material/LocalHospitalOutlined';
import HourglassTopRoundedIcon from '@mui/icons-material/HourglassTopRounded';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import HealingOutlinedIcon from '@mui/icons-material/HealingOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import TvOutlinedIcon from '@mui/icons-material/TvOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded';
import SouthEastRoundedIcon from '@mui/icons-material/SouthEastRounded';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import BiotechOutlinedIcon from '@mui/icons-material/BiotechOutlined';
import AssignmentIndOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined';
import LocalHotelOutlinedIcon from '@mui/icons-material/LocalHotelOutlined';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { getDashboardCharts, getDashboardData } from '../../services/api/MasterDataApi';
import { getQueueStats } from '../../services/api/QueueApi';
import { PageContainer } from '../../components/ui/PageHeader';
import SectionCard from '../../components/ui/SectionCard';
import useAuth from '../../hooks/useAuth';
import {
  axisOptions, fillMonths, formatINR, formatINRCompact, monthKeys, monthLabel, useChartTheme,
} from '../../components/charts/chartSetup';
import { accents, displayFontFamily, logoColors, motion } from '../../theme/tokens';

const nf = new Intl.NumberFormat('en-IN');
const formatCount = (v) => nf.format(Number(v) || 0);

const GENDER_COLORS = {
  male: accents.blue,
  female: accents.green,
  other: accents.amber,
  transgender: accents.sky,
  unknown: '#A3AEC0',
};
const genderColor = (g, i) => GENDER_COLORS[String(g || '').toLowerCase()] || [accents.violet, accents.leaf, accents.coral][i % 3];

// % change between the last two complete months of a rolling series.
const monthOverMonth = (values) => {
  if (!values || values.length < 3) return null;
  const prev = values[values.length - 3];
  const last = values[values.length - 2];
  if (!prev) return null;
  return ((last - prev) / prev) * 100;
};

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

const initialsOf = (name) => String(name || '')
  .replace(/^dr\.?\s*/i, '')
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((p) => p[0])
  .join('')
  .toUpperCase() || 'DR';

// ── Small building blocks ────────────────────────────────────────────────────

const EmptyChart = ({ text = 'No data for this period yet.' }) => (
  <Stack alignItems="center" justifyContent="center" spacing={1} sx={{ height: '100%', minHeight: 160, color: 'text.secondary', textAlign: 'center' }}>
    <InsightsOutlinedIcon sx={{ color: 'text.tertiary' }} />
    <Typography variant="body2">{text}</Typography>
  </Stack>
);

// Navy is too dark to read on the dark theme: lighten it there.
const useAccent = (color) => {
  const theme = useTheme();
  return theme.palette.mode === 'dark' && color === accents.navy ? '#7FA9E8' : color;
};

const IconBadge = ({ color: rawColor, children, size = 40 }) => {
  const color = useAccent(rawColor);
  return (
  <Box
    sx={{
      width: size,
      height: size,
      flexShrink: 0,
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color,
      bgcolor: alpha(color, 0.12),
      '& svg': { fontSize: size * 0.5 },
    }}
  >
    {children}
  </Box>
  );
};

const MiniTrend = ({ data, color }) => (
  <Line
    aria-hidden
    data={{
      labels: data.map((_, i) => i),
      datasets: [{
        data,
        borderColor: color,
        borderWidth: 2,
        tension: 0.4,
        pointRadius: 0,
        fill: true,
        backgroundColor: (ctx) => {
          const { chart } = ctx;
          const { ctx: c, chartArea } = chart;
          if (!chartArea) return alpha(color, 0.1);
          const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          g.addColorStop(0, alpha(color, 0.25));
          g.addColorStop(1, alpha(color, 0));
          return g;
        },
      }],
    }}
    options={{
      maintainAspectRatio: false,
      animation: { duration: 500 },
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      scales: { x: { display: false }, y: { display: false, beginAtZero: true } },
      events: [],
    }}
  />
);

const ChangePill = ({ change, hint }) => {
  if (change == null) return null;
  const up = change >= 0;
  const color = up ? accents.green : accents.coral;
  return (
    <Tooltip title={hint || ''}>
      <Box
        component="span"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.25,
          px: 0.75,
          height: 22,
          borderRadius: '6px',
          bgcolor: alpha(color, 0.12),
          color,
          fontSize: '0.75rem',
          fontWeight: 650,
          fontVariantNumeric: 'tabular-nums',
          '& svg': { fontSize: 14 },
        }}
      >
        {up ? <NorthEastRoundedIcon /> : <SouthEastRoundedIcon />}
        {Math.abs(change).toFixed(1)}%
      </Box>
    </Tooltip>
  );
};

// White stat card: icon, label, value, change and a small trend on the right.
const StatTile = ({ label, value, hint, icon, color: rawColor, spark, change, changeHint, to, loading, title }) => {
  const color = useAccent(rawColor);
  const showSpark = Array.isArray(spark) && spark.length > 1 && spark.some((v) => v > 0);
  const body = (
    <Card
      title={title}
      sx={{
        height: '100%',
        p: 2.25,
        position: 'relative',
        overflow: 'hidden',
        transition: `transform ${motion.base} ${motion.ease}, box-shadow ${motion.base} ${motion.ease}`,
        '&::before': { content: '""', position: 'absolute', left: 0, top: 16, bottom: 16, width: 3, borderRadius: '0 3px 3px 0', bgcolor: color },
        ...(to && { '&:hover': { transform: 'translateY(-2px)', boxShadow: (t) => t.tokens.shadowLg } }),
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center">
        <IconBadge color={color}>{icon}</IconBadge>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" color="text.secondary" noWrap sx={{ fontWeight: 500 }}>{label}</Typography>
          {hint && <Typography variant="caption" color="text.tertiary" noWrap sx={{ display: 'block' }}>{hint}</Typography>}
        </Box>
      </Stack>
      <Stack direction="row" alignItems="flex-end" justifyContent="space-between" spacing={1} sx={{ mt: 2 }}>
        <Box sx={{ minWidth: 0 }}>
          {loading
            ? <Skeleton width={90} height={40} />
            : (
              <Typography className="tabular-nums" sx={{ fontFamily: displayFontFamily, fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                {value}
              </Typography>
            )}
          <Box sx={{ mt: 0.75, minHeight: 22 }}>
            {!loading && <ChangePill change={change} hint={changeHint} />}
          </Box>
        </Box>
        {showSpark && (
          <Box sx={{ width: 96, height: 44, flexShrink: 0 }}>
            <MiniTrend data={spark} color={color} />
          </Box>
        )}
      </Stack>
    </Card>
  );
  return to ? <NavLink to={to} style={{ textDecoration: 'none', color: 'inherit', display: 'block', height: '100%' }}>{body}</NavLink> : body;
};

// ── Hero: greeting + today at a glance ──────────────────────────────────────

const HeroStat = ({ icon, label, value, loading }) => (
  <Stack
    direction="row"
    spacing={1.25}
    alignItems="center"
    sx={{
      px: 1.75,
      py: 1.25,
      borderRadius: '14px',
      bgcolor: 'rgba(255,255,255,0.12)',
      border: '1px solid rgba(255,255,255,0.18)',
      backdropFilter: 'blur(6px)',
      minWidth: 0,
    }}
  >
    <Box sx={{ width: 34, height: 34, borderRadius: '10px', bgcolor: '#FFFFFF', color: logoColors.royal, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, '& svg': { fontSize: 18 } }}>
      {icon}
    </Box>
    <Box sx={{ minWidth: 0 }}>
      {loading
        ? <Skeleton width={40} height={26} sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />
        : <Typography className="tabular-nums" sx={{ fontWeight: 700, fontSize: '1.25rem', lineHeight: 1.15 }}>{value}</Typography>}
      <Typography noWrap sx={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.75)' }}>{label}</Typography>
    </Box>
  </Stack>
);

const Hero = ({ name, stats, controls }) => (
  <Box
    sx={{
      position: 'relative',
      overflow: 'hidden',
      borderRadius: '20px',
      color: '#FFFFFF',
      p: { xs: 2.5, md: 3.5 },
      background: `linear-gradient(120deg, ${logoColors.navy} 0%, ${logoColors.royal} 45%, #1478B8 75%, ${logoColors.green} 115%)`,
      boxShadow: '0 18px 40px -24px rgba(11, 46, 107, 0.7)',
    }}
  >
    <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'center' }} spacing={2} sx={{ position: 'relative' }}>
      <Box>
        <Typography sx={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.75)', fontWeight: 500 }}>
          {format(new Date(), 'EEEE, d MMMM yyyy')}
        </Typography>
        <Typography component="h1" sx={{ fontFamily: displayFontFamily, fontSize: { xs: '1.5rem', md: '1.875rem' }, fontWeight: 700, letterSpacing: '-0.02em', mt: 0.5 }}>
          {greeting()}{name ? `, ${name}` : ''}
        </Typography>
        <Typography sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9375rem', mt: 0.5 }}>
          Here is how your hospital is running today.
        </Typography>
      </Box>
      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>{controls}</Stack>
    </Stack>

    <Box
      sx={{
        position: 'relative',
        mt: 3,
        display: 'grid',
        gap: 1.25,
        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
      }}
    >
      {stats.map((s) => <HeroStat key={s.label} {...s} />)}
    </Box>
  </Box>
);

// ── Patient flow (one chart, three views) ───────────────────────────────────

const FLOW_VIEWS = {
  opd: { label: 'OPD Visits', color: accents.blue, unit: 'visits', kind: 'line' },
  revenue: { label: 'Collections', color: accents.green, money: true, kind: 'bar' },
  ipd: { label: 'Admissions', color: accents.navy, unit: 'admissions', kind: 'bar' },
};

const FlowChart = ({ keys, values, year, view }) => {
  const ct = useChartTheme();
  const base = FLOW_VIEWS[view];
  const cfg = { ...base, color: useAccent(base.color) };
  if (!values.some((v) => v > 0)) return <EmptyChart />;
  const fmt = (v) => (cfg.money ? formatINR(v) : `${formatCount(v)} ${cfg.unit}`);
  const options = {
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: { ...ct.tooltip, callbacks: { title: (items) => monthLabel(keys[items[0].dataIndex]), label: (i) => fmt(i.parsed.y) } },
    },
    scales: axisOptions(ct, { yFormat: cfg.money ? (v) => formatINRCompact(v) : (v) => formatCount(v) }),
  };
  const labels = keys.map((k) => monthLabel(k, !year));

  if (cfg.kind === 'line') {
    return (
      <Line
        aria-label={cfg.label}
        data={{
          labels,
          datasets: [{
            data: values,
            borderColor: cfg.color,
            borderWidth: 2.5,
            tension: 0.4,
            fill: true,
            backgroundColor: (ctx) => {
              const { chart } = ctx;
              const { ctx: c, chartArea } = chart;
              if (!chartArea) return alpha(cfg.color, 0.08);
              const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
              g.addColorStop(0, alpha(cfg.color, 0.22));
              g.addColorStop(1, alpha(cfg.color, 0));
              return g;
            },
            pointRadius: 0,
            pointHoverRadius: 5,
            pointBackgroundColor: cfg.color,
          }],
        }}
        options={options}
      />
    );
  }
  return (
    <Bar
      aria-label={cfg.label}
      data={{
        labels,
        datasets: [{
          data: values,
          backgroundColor: values.map((_, i) => (i === values.length - 1 && !year ? alpha(cfg.color, 0.45) : cfg.color)),
          borderRadius: 8,
          maxBarThickness: 30,
        }],
      }}
      options={options}
    />
  );
};

const FlowSummary = ({ keys, values, money }) => {
  const fmt = (v) => (money ? formatINRCompact(v) : formatCount(v));
  const total = values.reduce((a, v) => a + v, 0);
  const nonZero = values.filter((v) => v > 0);
  const avg = nonZero.length ? total / nonZero.length : 0;
  const peakIdx = values.reduce((best, v, i) => (v > values[best] ? i : best), 0);
  const items = [
    { label: 'Total in period', value: fmt(total) },
    { label: 'Monthly average', value: fmt(Math.round(avg)) },
    { label: 'Busiest month', value: values[peakIdx] > 0 ? monthLabel(keys[peakIdx]) : '—' },
  ];
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', borderTop: '1px solid', borderColor: 'divider' }}>
      {items.map((it, i) => (
        <Box key={it.label} sx={{ px: 2.5, py: 1.75, borderLeft: i ? '1px solid' : 'none', borderColor: 'divider', minWidth: 0 }}>
          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>{it.label}</Typography>
          <Typography className="tabular-nums" noWrap sx={{ fontWeight: 700, fontSize: '1.0625rem' }}>{it.value}</Typography>
        </Box>
      ))}
    </Box>
  );
};

// ── Quick actions ───────────────────────────────────────────────────────────

const QUICK_ACTIONS = [
  { label: 'New Patient', to: '/patients/add', icon: <PersonAddAltRoundedIcon />, color: accents.blue },
  { label: 'OPD Visit', to: '/patients/OPDRegistration', icon: <AssignmentIndOutlinedIcon />, color: accents.sky },
  { label: 'IPD Admission', to: '/patients/IPDRegistration', icon: <LocalHotelOutlinedIcon />, color: accents.navy },
  { label: 'Emergency', to: '/patients/Emergency', icon: <EmergencyOutlinedIcon />, color: accents.coral },
  { label: 'Lab Test', to: '/pathology/book', icon: <BiotechOutlinedIcon />, color: accents.green },
  { label: 'Queue Screen', to: '/queue/display', icon: <TvOutlinedIcon />, color: accents.violet },
];

const QuickActions = () => (
  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.25 }}>
    {QUICK_ACTIONS.map((a) => (
      <ButtonBase
        key={a.label}
        component={NavLink}
        to={a.to}
        sx={{
          justifyContent: 'flex-start',
          gap: 1.25,
          p: 1.5,
          borderRadius: '14px',
          border: '1px solid',
          borderColor: 'divider',
          textAlign: 'left',
          transition: `border-color ${motion.fast}, background-color ${motion.fast}`,
          '&:hover': { borderColor: alpha(a.color, 0.5), bgcolor: alpha(a.color, 0.06) },
        }}
      >
        <IconBadge color={a.color} size={36}>{a.icon}</IconBadge>
        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>{a.label}</Typography>
      </ButtonBase>
    ))}
  </Box>
);

// ── Patient mix (stacked bar) ───────────────────────────────────────────────

const PatientMix = ({ rows }) => {
  const data = (rows || []).filter((r) => r.Count > 0);
  const total = data.reduce((a, r) => a + r.Count, 0);
  if (!total) return <EmptyChart text="No patient records yet." />;
  const colors = data.map((r, i) => genderColor(r.Gender, i));
  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography className="tabular-nums" sx={{ fontFamily: displayFontFamily, fontWeight: 700, fontSize: '1.75rem', lineHeight: 1.1 }}>{formatCount(total)}</Typography>
        <Typography variant="caption" color="text.secondary">patients on record</Typography>
      </Box>
      <Stack direction="row" sx={{ height: 14, borderRadius: '7px', overflow: 'hidden', gap: '3px' }}>
        {data.map((r, i) => (
          <Tooltip key={r.Gender} title={`${r.Gender}: ${formatCount(r.Count)}`}>
            <Box sx={{ width: `${(r.Count / total) * 100}%`, minWidth: 4, bgcolor: colors[i] }} />
          </Tooltip>
        ))}
      </Stack>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.25 }}>
        {data.map((r, i) => (
          <Box key={r.Gender} sx={{ p: 1.25, borderRadius: '12px', bgcolor: alpha(colors[i], 0.08) }}>
            <Stack direction="row" alignItems="center" spacing={0.75}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: colors[i] }} />
              <Typography variant="caption" color="text.secondary" noWrap>{r.Gender}</Typography>
            </Stack>
            <Stack direction="row" alignItems="baseline" spacing={0.75} sx={{ mt: 0.25 }}>
              <Typography className="tabular-nums" sx={{ fontWeight: 700 }}>{formatCount(r.Count)}</Typography>
              <Typography variant="caption" className="tabular-nums" color="text.tertiary">{Math.round((r.Count / total) * 100)}%</Typography>
            </Stack>
          </Box>
        ))}
      </Box>
    </Stack>
  );
};

// ── Department load (ranked) ────────────────────────────────────────────────

const DepartmentLoad = ({ rows }) => {
  const data = rows || [];
  if (!data.length) return <EmptyChart text="No department bookings in this period." />;
  const total = data.reduce((a, r) => a + r.Count, 0) || 1;
  const max = Math.max(...data.map((r) => r.Count), 1);
  return (
    <Stack spacing={1.75}>
      {data.map((r, i) => (
        <Stack key={r.DepartmentName} direction="row" alignItems="center" spacing={1.5}>
          <Box
            sx={{
              width: 26,
              height: 26,
              flexShrink: 0,
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: i === 0 ? 'primary.contrastText' : 'text.secondary',
              bgcolor: i === 0 ? 'primary.main' : 'action.hover',
            }}
          >
            {i + 1}
          </Box>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Stack direction="row" justifyContent="space-between" spacing={1}>
              <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{r.DepartmentName}</Typography>
              <Typography variant="body2" className="tabular-nums" sx={{ fontWeight: 600 }}>{formatCount(r.Count)}</Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.5 }}>
              <Box sx={{ flexGrow: 1, height: 5, borderRadius: 3, bgcolor: 'action.hover', overflow: 'hidden' }}>
                <Box sx={{ height: '100%', width: `${Math.max((r.Count / max) * 100, 2)}%`, borderRadius: 3, background: `linear-gradient(90deg, ${logoColors.royal}, ${logoColors.green})` }} />
              </Box>
              <Typography variant="caption" className="tabular-nums" color="text.tertiary" sx={{ width: 34, textAlign: 'right' }}>
                {Math.round((r.Count / total) * 100)}%
              </Typography>
            </Stack>
          </Box>
        </Stack>
      ))}
    </Stack>
  );
};

// ── Resources list ──────────────────────────────────────────────────────────

const ResourceRow = ({ icon, color, label, value, to, loading }) => {
  const row = (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.5}
      sx={{ py: 1.1, px: 1, mx: -1, borderRadius: '10px', ...(to && { '&:hover': { bgcolor: 'action.hover' } }) }}
    >
      <IconBadge color={color} size={34}>{icon}</IconBadge>
      <Typography variant="body2" sx={{ flexGrow: 1, fontWeight: 500 }}>{label}</Typography>
      {loading ? <Skeleton width={30} /> : <Typography className="tabular-nums" sx={{ fontWeight: 700 }}>{value}</Typography>}
      {to && <ChevronRightRoundedIcon sx={{ fontSize: 18, color: 'text.tertiary' }} />}
    </Stack>
  );
  return to ? <NavLink to={to} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>{row}</NavLink> : row;
};

// ── Live queue: one card per doctor ─────────────────────────────────────────

const QueueBoard = ({ rows, loading, error }) => {
  if (loading) {
    return (
      <Grid container spacing={1.5}>
        {[0, 1, 2].map((i) => <Grid item xs={12} sm={6} lg={4} key={i}><Skeleton variant="rounded" height={120} /></Grid>)}
      </Grid>
    );
  }
  if (error) return <Typography variant="body2" color="text.secondary">Queue data is unavailable right now.</Typography>;
  if (!rows.length) {
    return (
      <Stack alignItems="center" spacing={1} sx={{ py: 4, textAlign: 'center' }}>
        <EventNoteOutlinedIcon sx={{ color: 'text.tertiary' }} />
        <Typography variant="body2" sx={{ fontWeight: 600 }}>No one is in the queue today</Typography>
        <Typography variant="caption" color="text.secondary">New OPD bookings will appear here automatically.</Typography>
      </Stack>
    );
  }
  return (
    <Grid container spacing={1.5}>
      {rows.map((r) => {
        const waiting = Number(r.Waiting) || 0;
        const withDoctor = (Number(r.Called) || 0) + (Number(r.InConsultation) || 0);
        const done = Number(r.Done) || 0;
        const total = Number(r.Total) || 0;
        const emergency = Number(r.Emergency) || 0;
        const seg = (n) => `${total ? (n / total) * 100 : 0}%`;
        return (
          <Grid item xs={12} sm={6} lg={4} key={r.DoctorID ?? r.DoctorName}>
            <Box sx={{ p: 2, borderRadius: '14px', border: '1px solid', borderColor: 'divider', height: '100%' }}>
              <Stack direction="row" spacing={1.25} alignItems="center">
                <Avatar sx={{ width: 38, height: 38, fontSize: '0.8125rem', fontWeight: 700, bgcolor: alpha(accents.blue, 0.12), color: accents.blue }}>
                  {initialsOf(r.DoctorName)}
                </Avatar>
                <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{r.DoctorName || 'Unassigned'}</Typography>
                  <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                    {[r.RoomNo && `Room ${r.RoomNo}`, r.DepartmentName].filter(Boolean).join(' · ')}
                  </Typography>
                </Box>
                {emergency > 0 && (
                  <Tooltip title={`${emergency} emergency`}>
                    <Box sx={{ px: 0.75, height: 22, borderRadius: '6px', display: 'flex', alignItems: 'center', gap: 0.25, bgcolor: alpha(accents.coral, 0.12), color: accents.coral, fontSize: '0.75rem', fontWeight: 700 }}>
                      <EmergencyOutlinedIcon sx={{ fontSize: 14 }} />{emergency}
                    </Box>
                  </Tooltip>
                )}
              </Stack>
              <Stack direction="row" sx={{ mt: 2, height: 8, borderRadius: 4, overflow: 'hidden', bgcolor: 'action.hover', gap: '2px' }}>
                <Box sx={{ width: seg(done), bgcolor: accents.green }} />
                <Box sx={{ width: seg(withDoctor), bgcolor: accents.blue }} />
                <Box sx={{ width: seg(waiting), bgcolor: accents.amber }} />
              </Stack>
              <Stack direction="row" justifyContent="space-between" sx={{ mt: 1.25 }}>
                {[
                  { label: 'Done', value: done, color: accents.green },
                  { label: 'With doctor', value: withDoctor, color: accents.blue },
                  { label: 'Waiting', value: waiting, color: accents.amber },
                ].map((s) => (
                  <Stack key={s.label} direction="row" alignItems="center" spacing={0.75}>
                    <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: s.color }} />
                    <Typography variant="caption" color="text.secondary">{s.label}</Typography>
                    <Typography variant="caption" className="tabular-nums" sx={{ fontWeight: 700 }}>{s.value}</Typography>
                  </Stack>
                ))}
              </Stack>
            </Box>
          </Grid>
        );
      })}
    </Grid>
  );
};

// ── Page ─────────────────────────────────────────────────────────────────────

const heroButtonSx = {
  color: '#FFFFFF',
  borderColor: 'rgba(255,255,255,0.35)',
  bgcolor: 'rgba(255,255,255,0.08)',
  '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255,255,255,0.16)' },
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [year, setYear] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [flowView, setFlowView] = useState('opd');

  const [adminData, setAdminData] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [charts, setCharts] = useState(null);
  const [chartsLoading, setChartsLoading] = useState(true);
  const [chartsError, setChartsError] = useState(false);
  const [queueRows, setQueueRows] = useState([]);
  const [queueLoading, setQueueLoading] = useState(true);
  const [queueError, setQueueError] = useState(false);

  const loadTotals = useCallback(async (abortController) => {
    try {
      const resp = await getDashboardData(abortController);
      setAdminData(resp || {});
    } catch (err) {
      console.log('Error', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadQueue = useCallback(async (abortController) => {
    try {
      const resp = await getQueueStats({ Date: format(new Date(), 'yyyy-MM-dd') }, abortController);
      setQueueRows(Array.isArray(resp?.Data) ? resp.Data : []);
      setQueueError(false);
    } catch (err) {
      setQueueError(true);
    } finally {
      setQueueLoading(false);
    }
  }, []);

  const loadCharts = useCallback(async (abortController, y) => {
    setChartsLoading(true);
    try {
      const resp = await getDashboardCharts(y || undefined, abortController);
      setCharts(resp || null);
      setChartsError(false);
    } catch (err) {
      if (!abortController?.signal?.aborted) setChartsError(true);
    } finally {
      setChartsLoading(false);
    }
  }, []);

  // Totals + queue: on load and on Refresh.
  useEffect(() => {
    const abortController = new AbortController();
    loadTotals(abortController);
    loadQueue(abortController);
    return () => abortController.abort();
  }, [loadTotals, loadQueue, reloadKey]);

  // Charts: also when the year changes.
  useEffect(() => {
    const abortController = new AbortController();
    loadCharts(abortController, year);
    return () => abortController.abort();
  }, [loadCharts, year, reloadKey]);

  const admitted = Number(adminData?.TotalAdmittedCount ?? 0);
  const discharged = Number(adminData?.TotalDischargedCount ?? 0);

  const keys = useMemo(() => monthKeys(year), [year]);
  const opdSeries = useMemo(() => fillMonths(keys, charts?.MonthlyOPD, 'Count'), [keys, charts]);
  const ipdSeries = useMemo(() => fillMonths(keys, charts?.MonthlyIPD, 'Count'), [keys, charts]);
  const revenueSeries = useMemo(() => fillMonths(keys, charts?.MonthlyRevenue, 'Amount'), [keys, charts]);
  const yearOptions = charts?.Years?.length ? charts.Years : [new Date().getFullYear()];
  const flowSeries = { opd: opdSeries, revenue: revenueSeries, ipd: ipdSeries }[flowView];

  const opdChange = year ? null : monthOverMonth(opdSeries);
  const revenueChange = year ? null : monthOverMonth(revenueSeries);
  const ipdChange = year ? null : monthOverMonth(ipdSeries);
  const lastFull = keys.length >= 3 ? `${monthLabel(keys[keys.length - 2])} vs ${monthLabel(keys[keys.length - 3])}` : '';
  const periodLabel = year ? `Jan – Dec ${year}` : 'Last 13 months';

  const queueTotals = useMemo(() => queueRows.reduce((acc, r) => ({
    total: acc.total + (Number(r.Total) || 0),
    waiting: acc.waiting + (Number(r.Waiting) || 0),
  }), { total: 0, waiting: 0 }), [queueRows]);

  const chartsUnavailable = !chartsLoading && chartsError;

  const heroStats = [
    { icon: <EventNoteOutlinedIcon />, label: 'OPD tokens today', value: formatCount(queueTotals.total), loading: queueLoading },
    { icon: <HourglassTopRoundedIcon />, label: 'Waiting right now', value: formatCount(queueTotals.waiting), loading: queueLoading },
    { icon: <BedOutlinedIcon />, label: 'Patients admitted', value: formatCount(admitted), loading: isLoading },
    { icon: <EmergencyOutlinedIcon />, label: `Emergency cases · ${year || 'last 13 mo'}`, value: charts?.EmergencyCount != null ? formatCount(charts.EmergencyCount) : '—', loading: chartsLoading && !charts },
  ];

  return (
    <>
      <Helmet>
        <title>Dashboard · HospitalCare</title>
      </Helmet>
      <PageContainer sx={{ maxWidth: 1760 }}>
        <Hero
          name={user?.firstName}
          stats={heroStats}
          controls={(
            <>
              <Select
                size="small"
                value={year}
                displayEmpty
                onChange={(e) => setYear(e.target.value)}
                inputProps={{ 'aria-label': 'Report period' }}
                sx={{
                  minWidth: 150,
                  color: '#FFFFFF',
                  bgcolor: 'rgba(255,255,255,0.08)',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.35)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#FFFFFF' },
                  '& .MuiSvgIcon-root': { color: '#FFFFFF' },
                }}
              >
                <MenuItem value="">Last 13 months</MenuItem>
                {yearOptions.map((y) => <MenuItem key={y} value={y}>Year {y}</MenuItem>)}
              </Select>
              <Button variant="outlined" sx={heroButtonSx} startIcon={<RefreshRoundedIcon fontSize="small" />} onClick={() => setReloadKey((k) => k + 1)}>
                Refresh
              </Button>
              <Button
                variant="contained"
                startIcon={<PersonAddAltRoundedIcon fontSize="small" />}
                onClick={() => navigate('/patients/add')}
                sx={{ bgcolor: '#FFFFFF', color: logoColors.royal, '&:hover': { bgcolor: '#EEF4FD' } }}
              >
                New Patient
              </Button>
            </>
          )}
        />

        {/* Key numbers */}
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid item xs={12} sm={6} lg={3}>
            <StatTile
              label="Registered Patients"
              hint="All time"
              value={formatCount(adminData?.TotalPatients)}
              icon={<GroupsOutlinedIcon />}
              color={accents.navy}
              to="/patients"
              loading={isLoading}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatTile
              label="OPD Visits"
              hint="All appointments"
              value={formatCount(adminData?.TotalAppointments)}
              icon={<EventNoteOutlinedIcon />}
              color={accents.blue}
              spark={opdSeries}
              change={opdChange}
              changeHint={`Month on month · ${lastFull}`}
              to="/appointments"
              loading={isLoading}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatTile
              label="Collections"
              hint="All recorded payments"
              value={formatINRCompact(adminData?.TotalEarnings)}
              title={formatINR(adminData?.TotalEarnings)}
              icon={<AccountBalanceWalletOutlinedIcon />}
              color={accents.green}
              spark={revenueSeries}
              change={revenueChange}
              changeHint={`Month on month · ${lastFull}`}
              loading={isLoading}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatTile
              label="IPD Stays"
              hint={`${formatCount(discharged)} discharged`}
              value={formatCount(admitted + discharged)}
              icon={<BedOutlinedIcon />}
              color={accents.sky}
              spark={ipdSeries}
              change={ipdChange}
              changeHint={`Month on month · ${lastFull}`}
              to="/ipd"
              loading={isLoading}
            />
          </Grid>
        </Grid>

        {chartsUnavailable && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Charts could not be loaded. If the backend was not updated yet, deploy it to enable the analytics charts.
          </Typography>
        )}

        {/* Patient flow + quick actions */}
        <Grid container spacing={2} sx={{ mt: 0 }}>
          <Grid item xs={12} lg={8}>
            <SectionCard
              title="Patient Flow"
              subtitle={`${FLOW_VIEWS[flowView].label} by month · ${periodLabel}`}
              noBodyPadding
              action={(
                <ToggleButtonGroup
                  size="small"
                  exclusive
                  value={flowView}
                  onChange={(_, v) => v && setFlowView(v)}
                  sx={{ '& .MuiToggleButton-root': { px: 1.5, py: 0.5, textTransform: 'none', fontWeight: 600, fontSize: '0.8125rem' } }}
                >
                  {Object.entries(FLOW_VIEWS).map(([k, v]) => <ToggleButton key={k} value={k}>{v.label}</ToggleButton>)}
                </ToggleButtonGroup>
              )}
            >
              <Box sx={{ height: 290, px: 2.5, pb: 2 }}>
                {chartsLoading ? <Skeleton variant="rounded" height="100%" /> : <FlowChart keys={keys} values={flowSeries} year={year} view={flowView} />}
              </Box>
              {!chartsLoading && <FlowSummary keys={keys} values={flowSeries} money={FLOW_VIEWS[flowView].money} />}
            </SectionCard>
          </Grid>
          <Grid item xs={12} lg={4}>
            <SectionCard title="Quick Actions" subtitle="Start a common task">
              <QuickActions />
            </SectionCard>
          </Grid>
        </Grid>

        {/* Mix, departments, resources */}
        <Grid container spacing={2} sx={{ mt: 0 }}>
          <Grid item xs={12} md={6} lg={4}>
            <SectionCard title="Patient Mix" subtitle="By gender">
              {chartsLoading ? <Skeleton variant="rounded" height={200} /> : <PatientMix rows={charts?.Gender} />}
            </SectionCard>
          </Grid>
          <Grid item xs={12} md={6} lg={4}>
            <SectionCard title="Department Load" subtitle={`OPD visits · ${periodLabel}`}>
              {chartsLoading ? <Stack spacing={2}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={30} />)}</Stack> : <DepartmentLoad rows={charts?.TopDepartments} />}
            </SectionCard>
          </Grid>
          <Grid item xs={12} lg={4}>
            <SectionCard title="Hospital Resources" subtitle="People and beds">
              <Stack>
                <ResourceRow icon={<StethoscopeIcon />} color={accents.blue} label="Doctors" value={formatCount(adminData?.TotalDoctorCount)} to="/doctors" loading={isLoading} />
                <ResourceRow icon={<BadgeOutlinedIcon />} color={accents.violet} label="Staff members" value={formatCount(adminData?.TotalStaffCount)} to="/staff" loading={isLoading} />
                <ResourceRow icon={<BedOutlinedIcon />} color={accents.sky} label="Currently admitted" value={formatCount(admitted)} to="/ipd" loading={isLoading} />
                <ResourceRow icon={<LogoutOutlinedIcon />} color={accents.green} label="Discharged" value={formatCount(discharged)} to="/ipd" loading={isLoading} />
                <ResourceRow icon={<HealingOutlinedIcon />} color={accents.rose} label="Operations" value={formatCount(adminData?.TotalOperations ?? adminData?.TotalOperationCount)} loading={isLoading} />
              </Stack>
            </SectionCard>
          </Grid>
        </Grid>

        {/* Live queue */}
        <Box sx={{ mt: 2 }}>
          <SectionCard
            title="Live OPD Queue"
            subtitle={queueLoading ? 'Loading…' : `${formatCount(queueTotals.total)} tokens today · ${formatCount(queueTotals.waiting)} waiting`}
            action={(
              <Stack direction="row" spacing={1}>
                <Button size="small" variant="outlined" startIcon={<TvOutlinedIcon sx={{ fontSize: '16px !important' }} />} onClick={() => navigate('/queue/display')}>
                  Open display
                </Button>
                <Button size="small" endIcon={<ArrowForwardRoundedIcon sx={{ fontSize: '16px !important' }} />} onClick={() => navigate('/queue')}>
                  Manage queue
                </Button>
              </Stack>
            )}
          >
            <QueueBoard rows={queueRows} loading={queueLoading} error={queueError} />
          </SectionCard>
        </Box>
      </PageContainer>
    </>
  );
};

export default AdminDashboard;
