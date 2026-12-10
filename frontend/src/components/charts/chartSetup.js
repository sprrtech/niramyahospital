import {
  Chart as ChartJS, ArcElement, BarElement, CategoryScale, Filler, LinearScale, LineElement, PointElement, Tooltip,
} from 'chart.js';
import { useMemo } from 'react';
import { useTheme } from '@mui/material';
import { fontFamily } from '../../theme/tokens';

// Register once for every chart in the app.
ChartJS.register(ArcElement, BarElement, CategoryScale, Filler, LinearScale, LineElement, PointElement, Tooltip);

// Shared Chart.js styling that follows the MUI theme (light / dark).
export const useChartTheme = () => {
  const theme = useTheme();
  return useMemo(() => {
    const dark = theme.palette.mode === 'dark';
    return {
      text: theme.palette.text.secondary,
      grid: dark ? 'rgba(255,255,255,0.06)' : 'rgba(15,31,33,0.06)',
      surface: theme.palette.background.paper,
      primary: theme.palette.primary.main,
      font: { family: fontFamily, size: 12 },
      tooltip: {
        backgroundColor: dark ? '#ECEFF5' : '#0B1B33',
        titleColor: dark ? '#0B1B33' : '#FFFFFF',
        bodyColor: dark ? '#0B1B33' : '#FFFFFF',
        titleFont: { family: fontFamily, size: 12, weight: '600' },
        bodyFont: { family: fontFamily, size: 12 },
        padding: 10,
        cornerRadius: 8,
        displayColors: false,
      },
    };
  }, [theme]);
};

// Common axis options for line / bar charts.
export const axisOptions = (ct, { yFormat } = {}) => ({
  x: {
    grid: { display: false },
    border: { display: false },
    ticks: { color: ct.text, font: ct.font, maxRotation: 0, autoSkipPadding: 12 },
  },
  y: {
    beginAtZero: true,
    grid: { color: ct.grid },
    border: { display: false },
    ticks: { color: ct.text, font: ct.font, padding: 8, maxTicksLimit: 6, callback: yFormat },
  },
});

// ── Month helpers ───────────────────────────────────────────────────────────
const pad = (n) => String(n).padStart(2, '0');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Month keys ('YYYY-MM') for the selected range: a calendar year, or the
// rolling last 13 months ending this month.
export const monthKeys = (year) => {
  if (year) return MONTHS.map((_, i) => `${year}-${pad(i + 1)}`);
  const now = new Date();
  const keys = [];
  for (let i = 12; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
  }
  return keys;
};

export const monthLabel = (key, withYear = true) => {
  const [y, m] = key.split('-');
  return withYear ? `${MONTHS[Number(m) - 1]} ${y}` : MONTHS[Number(m) - 1];
};

// Map API rows onto the month keys, filling gaps with 0.
export const fillMonths = (keys, rows, field) => {
  const map = new Map((rows || []).map((r) => [r.Month, Number(r[field]) || 0]));
  return keys.map((k) => map.get(k) ?? 0);
};

// Indian currency, compact: ₹950, ₹12.4K, ₹11.6L, ₹2.3Cr
export const formatINRCompact = (value) => {
  const n = Number(value) || 0;
  const fmt = (v, s) => `₹${(Math.round(v * 10) / 10).toLocaleString('en-IN')}${s}`;
  if (n >= 1e7) return fmt(n / 1e7, 'Cr');
  if (n >= 1e5) return fmt(n / 1e5, 'L');
  if (n >= 1e3) return fmt(n / 1e3, 'K');
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
};

export const formatINR = (value) => `₹${Math.round(Number(value) || 0).toLocaleString('en-IN')}`;
