import { alpha, createTheme, responsiveFontSizes } from '@mui/material/styles';
import { THEMES } from '../utils/constants';
import { dark, fontFamily, light, monoFontFamily, motion, radius } from './tokens';

// ─────────────────────────────────────────────────────────────────────────────
// Theme factory. Every page inherits its look from here, so the component
// overrides below are what make tables, forms, dialogs and cards consistent.
// ─────────────────────────────────────────────────────────────────────────────

const buildShadows = (t) => {
  const s = ['none', t.shadowSm, t.shadowSm, t.shadowMd, t.shadowMd, t.shadowMd];
  while (s.length < 25) s.push(t.shadowLg);
  return s;
};

const buildPalette = (t, overrides = {}) => ({
  mode: t.mode,
  primary: {
    main: t.primary,
    dark: t.primaryHover,
    light: t.primarySoftText,
    contrastText: t.onPrimary,
  },
  secondary: {
    main: t.success,
    contrastText: '#FFFFFF',
  },
  success: { main: t.success, contrastText: '#FFFFFF' },
  warning: { main: t.warning, contrastText: '#FFFFFF' },
  error: { main: t.error, contrastText: '#FFFFFF' },
  info: { main: t.info, contrastText: '#FFFFFF' },
  background: {
    default: t.bg,
    paper: t.surface,
    subtle: t.surfaceSubtle,
    hover: t.surfaceHover,
    sidebar: t.sidebar,
    accent: t.primarySoft,
  },
  text: {
    primary: t.text,
    secondary: t.textSecondary,
    disabled: t.textTertiary,
    tertiary: t.textTertiary,
  },
  divider: t.border,
  border: { main: t.border, strong: t.borderStrong },
  action: {
    active: t.textSecondary,
    hover: t.surfaceHover,
    selected: t.primarySoft,
    focus: t.ring,
  },
  // Custom keys some existing components read.
  board: { column: t.mode === 'dark' ? '#1A1C20' : '#EEF0F3' },
  colorTransparent: { dark: 'rgba(255,255,255,0)', light: 'rgba(0,0,0,0)' },
  ...overrides,
});

const buildComponents = (t) => {
  const focusRing = `0 0 0 3px ${t.ring}`;
  const transition = `all ${motion.base} ${motion.ease}`;

  return {
    MuiCssBaseline: {
      styleOverrides: {
        '*': { boxSizing: 'border-box' },
        html: {
          MozOsxFontSmoothing: 'grayscale',
          WebkitFontSmoothing: 'antialiased',
          height: '100%',
          width: '100%',
          textRendering: 'optimizeLegibility',
        },
        body: {
          height: '100%',
          fontFeatureSettings: '"cv11", "ss01", "ss03"',
          backgroundColor: t.bg,
        },
        '#root': { height: '100%' },
        '#nprogress .bar': { zIndex: '2000 !important', background: `${t.primary} !important` },
        '::selection': { background: alpha(t.primary, 0.22) },
        '*::-webkit-scrollbar': { width: 10, height: 10 },
        '*::-webkit-scrollbar-track': { background: 'transparent' },
        '*::-webkit-scrollbar-thumb': {
          backgroundColor: t.mode === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(13,20,33,0.14)',
          borderRadius: 10,
          border: '3px solid transparent',
          backgroundClip: 'content-box',
        },
        '*::-webkit-scrollbar-thumb:hover': {
          backgroundColor: t.mode === 'dark' ? 'rgba(255,255,255,0.22)' : 'rgba(13,20,33,0.26)',
        },
        '.tabular-nums': { fontVariantNumeric: 'tabular-nums' },
        '@keyframes hcFadeUp': {
          from: { opacity: 0, transform: 'translateY(6px)' },
          to: { opacity: 1, transform: 'none' },
        },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            animationDuration: '0.01ms !important',
            transitionDuration: '0.01ms !important',
          },
        },
      },
    },

    // ── Surfaces ───────────────────────────────────────────────────────────
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: 'none' },
        outlined: { borderColor: t.border },
        elevation0: { border: `1px solid ${t.border}` },
        elevation1: { border: `1px solid ${t.border}`, boxShadow: t.shadowSm },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: radius.lg,
          border: `1px solid ${t.border}`,
          boxShadow: t.shadowSm,
          backgroundColor: t.surface,
        },
      },
    },
    MuiCardHeader: {
      defaultProps: { titleTypographyProps: { variant: 'h6' } },
      styleOverrides: {
        root: { padding: '16px 20px' },
        subheader: { color: t.textSecondary, fontSize: '0.8125rem' },
      },
    },
    MuiCardContent: {
      styleOverrides: { root: { padding: 20, '&:last-child': { paddingBottom: 20 } } },
    },
    MuiAccordion: {
      defaultProps: { disableGutters: true, elevation: 0 },
      styleOverrides: {
        root: {
          border: 'none',
          backgroundColor: 'transparent',
          '&::before': { display: 'none' },
        },
      },
    },
    MuiAccordionSummary: {
      styleOverrides: { root: { minHeight: 44 }, content: { margin: '10px 0' } },
    },
    MuiDivider: {
      styleOverrides: { root: { borderColor: t.border } },
    },

    // ── Buttons ────────────────────────────────────────────────────────────
    MuiButtonBase: { defaultProps: { disableRipple: false } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 550,
          borderRadius: radius.sm,
          letterSpacing: '-0.005em',
          transition,
          '&:focus-visible': { boxShadow: focusRing },
        },
        sizeSmall: { padding: '4px 10px', fontSize: '0.8125rem', minHeight: 30 },
        sizeMedium: { padding: '7px 14px', fontSize: '0.875rem', minHeight: 36 },
        sizeLarge: { padding: '9px 18px', fontSize: '0.9375rem', minHeight: 42 },
        contained: {
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 1px 2px rgba(16,24,40,0.12)',
          '&:hover': {
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 2px 6px rgba(16,24,40,0.16)',
          },
          '&:active': { transform: 'translateY(0.5px)' },
        },
        outlined: {
          borderColor: t.borderStrong,
          color: t.text,
          backgroundColor: t.surface,
          '&:hover': { borderColor: t.borderStrong, backgroundColor: t.surfaceHover },
        },
        outlinedPrimary: { color: t.text },
        text: { '&:hover': { backgroundColor: t.surfaceHover } },
      },
    },
    MuiLoadingButton: {
      defaultProps: { disableElevation: true },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: radius.sm,
          transition,
          '&:hover': { backgroundColor: t.surfaceHover },
          '&:focus-visible': { boxShadow: focusRing },
        },
        sizeSmall: { padding: 6 },
      },
    },
    MuiFab: {
      styleOverrides: { root: { boxShadow: t.shadowMd, textTransform: 'none' } },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderColor: t.border,
          fontWeight: 550,
          '&.Mui-selected': { backgroundColor: t.primarySoft, color: t.primarySoftText },
        },
      },
    },

    // ── Forms ──────────────────────────────────────────────────────────────
    MuiTextField: { defaultProps: { size: 'small' } },
    MuiFormControl: { defaultProps: { size: 'small' } },
    MuiInputLabel: {
      styleOverrides: {
        root: { color: t.textSecondary, fontSize: '0.875rem', '&.Mui-focused': { color: t.primary } },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: radius.sm,
          backgroundColor: t.surface,
          fontSize: '0.875rem',
          transition: `box-shadow ${motion.base} ${motion.ease}, border-color ${motion.base} ${motion.ease}`,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: t.borderStrong },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: t.mode === 'dark' ? 'rgba(255,255,255,0.24)' : '#BFC5CF',
          },
          '&.Mui-focused': { boxShadow: focusRing },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: t.primary, borderWidth: 1 },
          '&.Mui-disabled': { backgroundColor: t.surfaceSubtle },
          '&.Mui-error.Mui-focused': { boxShadow: `0 0 0 3px ${alpha(t.error, 0.2)}` },
        },
        input: {
          '&::placeholder': { color: t.textTertiary, opacity: 1 },
        },
      },
    },
    MuiFilledInput: {
      styleOverrides: { root: { borderRadius: radius.sm } },
    },
    MuiInputBase: {
      styleOverrides: { input: { '&::placeholder': { color: t.textTertiary, opacity: 1 } } },
    },
    MuiFormHelperText: { styleOverrides: { root: { marginLeft: 2, fontSize: '0.75rem' } } },
    MuiSelect: { defaultProps: { size: 'small' } },
    MuiAutocomplete: {
      styleOverrides: {
        paper: { borderRadius: radius.md, border: `1px solid ${t.border}`, boxShadow: t.shadowLg },
        option: { fontSize: '0.875rem', borderRadius: radius.xs, margin: '0 6px' },
        listbox: { padding: '6px 0' },
      },
    },
    MuiCheckbox: {
      styleOverrides: { root: { color: t.borderStrong, '&.Mui-checked': { color: t.primary } } },
    },
    MuiRadio: {
      styleOverrides: { root: { color: t.borderStrong } },
    },
    MuiSwitch: {
      styleOverrides: {
        root: { padding: 8 },
        track: { borderRadius: 22 / 2, opacity: 1, backgroundColor: t.borderStrong },
        thumb: { boxShadow: '0 1px 2px rgba(0,0,0,0.2)' },
        switchBase: {
          '&.Mui-checked + .MuiSwitch-track': { opacity: 1 },
        },
      },
    },

    // ── Tables ─────────────────────────────────────────────────────────────
    MuiTableContainer: {
      styleOverrides: { root: { borderRadius: radius.md } },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-root': {
            backgroundColor: t.surfaceSubtle,
            color: t.textSecondary,
            fontSize: '0.75rem',
            fontWeight: 600,
            letterSpacing: '0.02em',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            borderBottom: `1px solid ${t.border}`,
            paddingTop: 10,
            paddingBottom: 10,
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${t.border}`,
          fontSize: '0.875rem',
          padding: '10px 16px',
        },
        stickyHeader: { backgroundColor: t.surfaceSubtle },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: `background-color ${motion.fast} ${motion.ease}`,
          '&.MuiTableRow-hover:hover': { backgroundColor: t.surfaceHover },
          '&:last-child td': { borderBottom: 0 },
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: t.primarySoft },
        },
      },
    },
    MuiTablePagination: {
      styleOverrides: {
        root: { borderTop: `1px solid ${t.border}`, color: t.textSecondary },
        toolbar: { minHeight: 48 },
        selectLabel: { fontSize: '0.8125rem' },
        displayedRows: { fontSize: '0.8125rem', fontVariantNumeric: 'tabular-nums' },
      },
    },
    MuiTableSortLabel: {
      styleOverrides: { root: { '&.Mui-active': { color: t.text } } },
    },

    // ── Overlays ───────────────────────────────────────────────────────────
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: radius.lg + 2,
          border: `1px solid ${t.border}`,
          boxShadow: t.shadowLg,
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          '&:not(.MuiBackdrop-invisible)': {
            backgroundColor: t.mode === 'dark' ? 'rgba(0,0,0,0.6)' : 'rgba(13,20,33,0.38)',
            backdropFilter: 'blur(2px)',
          },
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: { root: { fontSize: '1.0625rem', fontWeight: 600, padding: '18px 24px' } },
    },
    MuiDialogContent: { styleOverrides: { root: { padding: '8px 24px 20px' } } },
    MuiDialogActions: {
      styleOverrides: {
        root: { padding: '12px 24px', borderTop: `1px solid ${t.border}`, gap: 8 },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: { borderRadius: radius.md, border: `1px solid ${t.border}`, boxShadow: t.shadowLg },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: { borderRadius: radius.md, border: `1px solid ${t.border}`, boxShadow: t.shadowLg },
        list: { padding: 6 },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem',
          borderRadius: radius.xs,
          minHeight: 34,
          '&.Mui-selected': { backgroundColor: t.primarySoft },
          '&.Mui-selected:hover': { backgroundColor: t.primarySoft },
        },
      },
    },
    MuiTooltip: {
      defaultProps: { arrow: false, enterDelay: 300 },
      styleOverrides: {
        tooltip: {
          backgroundColor: t.mode === 'dark' ? '#ECEFF5' : '#0B1B33',
          color: t.mode === 'dark' ? '#0D1421' : '#FFFFFF',
          fontSize: '0.75rem',
          fontWeight: 500,
          borderRadius: radius.xs,
          padding: '5px 9px',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: { paper: { borderColor: t.border, backgroundImage: 'none' } },
    },
    MuiSnackbarContent: { styleOverrides: { root: { borderRadius: radius.md } } },

    // ── Data display ───────────────────────────────────────────────────────
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: radius.xs, fontWeight: 550, fontSize: '0.75rem', height: 24 },
        outlined: { borderColor: t.border },
        sizeSmall: { height: 22 },
        filled: { '&.MuiChip-colorDefault': { backgroundColor: t.surfaceHover } },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: { fontSize: '0.8125rem', fontWeight: 600 },
        fallback: { height: '75%', width: '75%' },
      },
    },
    MuiBadge: { styleOverrides: { badge: { fontWeight: 600 } } },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: radius.md, fontSize: '0.875rem', alignItems: 'center' },
        standardInfo: { border: `1px solid ${alpha(t.info, 0.25)}` },
        standardSuccess: { border: `1px solid ${alpha(t.success, 0.25)}` },
        standardWarning: { border: `1px solid ${alpha(t.warning, 0.25)}` },
        standardError: { border: `1px solid ${alpha(t.error, 0.25)}` },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 4, overflow: 'hidden', backgroundColor: t.surfaceHover },
      },
    },
    MuiSkeleton: {
      styleOverrides: { root: { backgroundColor: t.surfaceHover }, rounded: { borderRadius: radius.sm } },
    },
    MuiListItemIcon: {
      styleOverrides: { root: { minWidth: 'auto', marginRight: 12, color: t.textSecondary } },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: radius.sm,
          '&.Mui-selected': { backgroundColor: t.primarySoft },
        },
      },
    },
    MuiListSubheader: { styleOverrides: { root: { backgroundColor: 'transparent' } } },

    // ── Navigation ─────────────────────────────────────────────────────────
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 42, borderBottom: `1px solid ${t.border}` },
        indicator: { height: 2, borderRadius: 2, backgroundColor: t.primary },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 550,
          fontSize: '0.875rem',
          minHeight: 42,
          minWidth: 0,
          padding: '8px 14px',
          color: t.textSecondary,
          '&.Mui-selected': { color: t.text },
          '&:hover': { color: t.text },
        },
      },
    },
    MuiBreadcrumbs: {
      styleOverrides: {
        root: { fontSize: '0.8125rem' },
        separator: { color: t.textTertiary, marginLeft: 4, marginRight: 4 },
      },
    },
    MuiLink: {
      defaultProps: { underline: 'hover' },
      styleOverrides: { root: { fontWeight: 500 } },
    },
    MuiPaginationItem: {
      styleOverrides: {
        root: { borderRadius: radius.sm, fontWeight: 550 },
      },
    },
    MuiStepIcon: {
      styleOverrides: { root: { '&.Mui-active, &.Mui-completed': { color: t.primary } } },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'inherit' },
    },
  };
};

const buildTypography = () => ({
  fontFamily,
  fontSize: 14,
  htmlFontSize: 16,
  fontWeightRegular: 400,
  fontWeightMedium: 500,
  fontWeightBold: 650,
  h1: { fontWeight: 650, fontSize: '2.75rem', letterSpacing: '-0.035em', lineHeight: 1.1 },
  h2: { fontWeight: 650, fontSize: '2.25rem', letterSpacing: '-0.03em', lineHeight: 1.15 },
  h3: { fontWeight: 650, fontSize: '1.875rem', letterSpacing: '-0.025em', lineHeight: 1.2 },
  h4: { fontWeight: 650, fontSize: '1.5rem', letterSpacing: '-0.02em', lineHeight: 1.25 },
  h5: { fontWeight: 600, fontSize: '1.25rem', letterSpacing: '-0.015em', lineHeight: 1.3 },
  h6: { fontWeight: 600, fontSize: '1rem', letterSpacing: '-0.01em', lineHeight: 1.4 },
  subtitle1: { fontWeight: 500, fontSize: '0.9375rem', lineHeight: 1.5 },
  subtitle2: { fontWeight: 500, fontSize: '0.8125rem', lineHeight: 1.5 },
  body1: { fontSize: '0.9375rem', lineHeight: 1.55 },
  body2: { fontSize: '0.875rem', lineHeight: 1.5 },
  caption: { fontSize: '0.75rem', lineHeight: 1.45 },
  overline: { fontWeight: 600, fontSize: '0.6875rem', letterSpacing: '0.08em', lineHeight: 1.6 },
  button: { fontWeight: 550, textTransform: 'none' },
  mono: { fontFamily: monoFontFamily },
});

const buildTheme = (t, paletteOverrides) => ({
  direction: 'ltr',
  palette: buildPalette(t, paletteOverrides),
  shape: { borderRadius: radius.md },
  shadows: buildShadows(t),
  typography: buildTypography(),
  components: buildComponents(t),
  transitions: {
    easing: { easeInOut: motion.ease, easeOut: motion.ease, sharp: motion.ease },
  },
  // Custom keys read by existing grid components.
  dataGrid: { rowHeight: 38, className: t.mode === 'dark' ? 'rdg-dark' : 'rdg-light' },
  tokens: t,
});

const themesOptions = {
  [THEMES.LIGHT]: buildTheme(light),
  [THEMES.DARK]: buildTheme(dark),
  // Legacy "Nature" option kept working: dark surfaces with a green accent.
  [THEMES.NATURE]: buildTheme(
    { ...dark, primary: '#2BC46E', primaryHover: '#45D483', primarySoft: 'rgba(43,196,110,0.12)', primarySoftText: '#7BE3A8', ring: 'rgba(43,196,110,0.35)' },
  ),
};

export const createCustomTheme = (config = {}) => {
  let themeOptions = themesOptions[config.theme];

  if (!themeOptions) {
    console.warn(new Error(`The theme ${config.theme} is not valid`));
    themeOptions = themesOptions[THEMES.LIGHT];
  }

  let theme = createTheme({
    ...themeOptions,
    direction: config.direction || 'ltr',
  });

  if (config.responsiveFontSizes) {
    theme = responsiveFontSizes(theme, { factor: 3 });
  }

  return theme;
};
