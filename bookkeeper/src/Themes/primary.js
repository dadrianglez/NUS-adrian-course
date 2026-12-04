import { createMuiTheme } from '@material-ui/core';

/*
 * Accounting Lah! design tokens.
 * Navy ink and signal red come from the wordmark. A bright indigo accent
 * carries actions and the current period; a cool, airy neutral ramp keeps the
 * numbers readable. Colour is for meaning: indigo = you/now, green = good,
 * red = needs attention.
 */
export const tokens = {
  ink: '#0A1631',
  inkSoft: '#1B2550',
  canvas: '#F4F5FA',
  surface: '#FFFFFF',
  sunken: '#EEF0F7',
  line: '#E7E9F1',
  lineStrong: '#D5D9E5',
  text: '#0B1220',
  muted: '#5B6278',
  subtle: '#8A90A4',
  accent: '#4353FF',
  accentStrong: '#2F3DE0',
  accentSoft: '#ECEEFF',
  accentTint: '#C9CEFF',
  violet: '#8B5CF6',
  signal: '#D9200F',
  positive: '#047857',
  positiveBright: '#10B981',
  positiveTint: '#E3F7EE',
  negativeTint: '#FDECEA',
  warning: '#B45309',
  warningTint: '#FEF3E2',
  focus: 'rgba(67, 83, 255, 0.22)',
  radius: 12,
  radiusLg: 22,
  shadow: '0 1px 2px rgba(17, 24, 64, 0.04), 0 6px 20px -8px rgba(17, 24, 64, 0.08)',
  shadowRaised: '0 2px 6px rgba(17, 24, 64, 0.06), 0 24px 48px -20px rgba(17, 24, 64, 0.28)',
  hero: 'radial-gradient(120% 140% at 100% 0%, #5B4BFF 0%, rgba(91, 75, 255, 0) 55%), radial-gradient(90% 120% at 0% 100%, #1E2A8A 0%, rgba(30, 42, 138, 0) 60%), linear-gradient(135deg, #0A1631 0%, #1B2366 100%)',
  font: "'Geist', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  mono: "'Geist Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace",
  num: "'Geist', 'Inter', -apple-system, sans-serif",
};

const t = tokens;

export const themeOptions = {
  shape: { borderRadius: t.radius },
  typography: {
    useNextVariants: true,
    fontFamily: t.font,
    fontSizes: {
      small: 12,
      main: '0.9375rem',
    },
    h1: { fontWeight: 650, letterSpacing: '-0.035em' },
    h2: { fontWeight: 650, letterSpacing: '-0.03em' },
    h3: { fontWeight: 600, letterSpacing: '-0.02em' },
    h4: { fontWeight: 600, letterSpacing: '-0.015em' },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: '-0.005em' },
  },
  palette: {
    background: { default: t.canvas, paper: t.surface },
    divider: t.line,
    activeText: t.accent,
    primary: { main: t.accent, dark: t.accentStrong, light: t.accentSoft, contrastText: '#fff' },
    secondary: { main: t.ink, contrastText: '#fff' },
    error: { main: t.signal },
    text: {
      primary: t.text,
      secondary: t.muted,
      warning: t.warning,
      info: t.accent,
      success: t.positive,
      highlight: t.accent,
      primaryTheme: t.accent,
      defaultTheme: t.subtle,
      secondaryTheme: t.inkSoft,
      secondaryLight: t.subtle,
      infoTheme: t.inkSoft,
      warningTheme: t.warning,
      successTheme: t.positive,
      extraTheme: t.signal,
      errorTheme: t.signal,
    },
    warning: { main: t.warning, light: t.warningTint, dark: t.warning },
    success: { main: t.positive, light: t.positiveTint, dark: t.positive },
    info: { main: t.accent, light: t.accentSoft, dark: t.accentStrong },
    table: { odd: 'transparent', active: t.sunken },
    checkbox: { unchecked: t.lineStrong, checked: t.accent },
    link: { main: t.accent, active: t.accentStrong },
    button: {
      primary: t.accent,
      secondary: t.surface,
      extra: t.surface,
      warning: t.warning,
      inferior: t.sunken,
      info: t.inkSoft,
      success: t.positive,
      infoTheme: t.inkSoft,
      danger: t.signal,
      text: t.text,
    },
    bg: { rightColumn: t.line, divideLine: t.line },
    input: { label: t.muted },
  },
  customShadows: {
    widget: t.shadow,
    widgetDark: t.shadowRaised,
    widgetWide: t.shadowRaised,
  },
  elements: {
    button: { spaceBetween: 12 },
    switch: { backgroundColor: t.accent },
  },
  mixins: {
    border: (width = 1) => `${width}px solid ${t.line}`,
  },
  props: {
    MuiButtonBase: { disableRipple: true },
    MuiPaper: { elevation: 0 },
    MuiTextField: { variant: 'outlined' },
  },
  overrides: {
    MuiPaper: {
      rounded: { borderRadius: t.radiusLg },
      elevation0: { boxShadow: t.shadow, border: '1px solid transparent' },
      elevation1: { boxShadow: t.shadow, border: '1px solid transparent' },
      elevation8: { boxShadow: t.shadowRaised, border: `1px solid ${t.line}` },
    },
    MuiButton: {
      root: {
        borderRadius: 999,
        padding: '9px 20px',
        fontSize: '0.875rem',
        lineHeight: 1.4,
        transition: 'background-color .2s ease, color .2s ease, box-shadow .2s ease',
        '&:focus-visible': { boxShadow: `0 0 0 4px ${t.focus}` },
      },
      text: { padding: '9px 16px' },
      textPrimary: {
        color: t.accent,
        '&:hover': { backgroundColor: t.accentSoft },
      },
      contained: {
        boxShadow: 'none',
        '&:hover': { boxShadow: 'none' },
        '&:active': { boxShadow: 'none' },
      },
      containedPrimary: {
        backgroundColor: t.accent,
        boxShadow: '0 6px 16px -6px rgba(67, 83, 255, 0.55)',
        '&:hover': { backgroundColor: t.accentStrong, boxShadow: '0 8px 20px -6px rgba(67, 83, 255, 0.6)' },
      },
      containedSecondary: {
        backgroundColor: t.ink,
        '&:hover': { backgroundColor: t.inkSoft },
      },
      outlined: {
        padding: '8px 19px',
        borderColor: t.lineStrong,
        backgroundColor: t.surface,
        '&:hover': { backgroundColor: t.sunken },
      },
      outlinedPrimary: {
        borderColor: t.lineStrong,
        color: t.text,
        '&:hover': { borderColor: t.accent, color: t.accent, backgroundColor: t.accentSoft },
      },
    },
    MuiIconButton: {
      root: {
        color: t.muted,
        '&:hover': { backgroundColor: t.sunken },
      },
    },
    MuiOutlinedInput: {
      root: {
        borderRadius: t.radius,
        backgroundColor: t.surface,
        transition: 'box-shadow .2s ease',
        '&:hover $notchedOutline': { borderColor: t.subtle },
        '&$focused': { boxShadow: `0 0 0 4px ${t.focus}` },
        '&$focused $notchedOutline': { borderColor: t.accent, borderWidth: 1 },
      },
      notchedOutline: { borderColor: t.lineStrong },
      input: { padding: '13px 14px', fontSize: '0.9375rem' },
      inputMarginDense: { paddingTop: 10, paddingBottom: 10 },
    },
    MuiInput: {
      underline: {
        '&:before': { borderBottomColor: t.lineStrong },
        '&:hover:not($disabled):before': { borderBottomColor: t.subtle },
        '&:after': { borderBottomColor: t.accent, borderBottomWidth: 2 },
      },
    },
    MuiInputLabel: {
      root: { color: t.muted, fontSize: '0.9375rem', '&$focused': { color: t.accent } },
      outlined: { transform: 'translate(14px, 15px) scale(1)' },
    },
    MuiFormLabel: { root: { '&$focused': { color: t.accent } } },
    MuiSelect: {
      select: { '&:focus': { backgroundColor: 'transparent' } },
      icon: { color: t.subtle },
    },
    MuiMenu: { paper: { marginTop: 6 } },
    MuiPopover: {
      paper: { borderRadius: 16, boxShadow: t.shadowRaised, border: `1px solid ${t.line}` },
    },
    MuiMenuItem: {
      root: {
        fontSize: '0.9rem',
        margin: '2px 6px',
        borderRadius: 10,
        '&$selected': { backgroundColor: t.accentSoft, color: t.accentStrong, fontWeight: 600 },
        '&$selected:hover': { backgroundColor: t.accentSoft },
        '&:hover': { backgroundColor: t.canvas },
      },
    },
    MuiTableContainer: { root: { overflowX: 'auto' } },
    MuiTable: { root: { fontVariantNumeric: 'tabular-nums' } },
    MuiTableCell: {
      root: {
        borderBottom: `1px solid ${t.line}`,
        padding: '14px 20px',
        fontSize: '0.875rem',
        color: t.text,
      },
      sizeSmall: { padding: '12px 20px' },
      head: {
        color: t.subtle,
        fontSize: '0.6875rem',
        fontWeight: 500,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        backgroundColor: t.sunken,
        lineHeight: 1.4,
        paddingTop: 10,
        paddingBottom: 10,
      },
      body: { color: t.text },
    },
    MuiTableRow: {
      root: {
        transition: 'background-color .15s ease',
        '&:last-child td, &:last-child th': { borderBottom: 0 },
      },
      hover: { '&$hover:hover': { backgroundColor: '#F7F8FD' } },
      head: { '&:last-child th': { borderBottom: `1px solid ${t.line}` } },
    },
    MuiTablePagination: {
      root: { color: t.muted, borderTop: `1px solid ${t.line}` },
    },
    MuiDivider: { root: { backgroundColor: t.line } },
    MuiDrawer: {
      paper: { backgroundColor: t.surface },
      paperAnchorDockedLeft: { borderRight: `1px solid ${t.line}` },
    },
    MuiListItem: {
      root: { borderRadius: 12 },
    },
    MuiTooltip: {
      tooltip: { backgroundColor: t.ink, fontSize: '0.75rem', borderRadius: 8, padding: '6px 10px' },
    },
    MuiDialog: {
      paper: { borderRadius: 24, boxShadow: t.shadowRaised },
    },
    MuiBackdrop: { root: { backgroundColor: 'rgba(10, 22, 49, 0.36)', backdropFilter: 'blur(4px)' } },
    MuiCheckbox: {
      colorPrimary: { '&$checked': { color: t.accent } },
      colorSecondary: { '&$checked': { color: t.accent } },
    },
    MuiSwitch: {
      colorSecondary: {
        '&$checked': { color: '#fff' },
        '&$checked + $track': { backgroundColor: t.accent, opacity: 1 },
      },
    },
    MuiTab: { root: { textTransform: 'none', fontWeight: 600, '&$selected': { color: t.accent } } },
    MuiTabs: { indicator: { backgroundColor: t.accent, height: 3, borderRadius: 3 } },
    MuiAlert: {
      root: { borderRadius: 14 },
      message: { paddingRight: 50, fontWeight: 500 },
      outlinedError: { color: `${t.signal}!important`, borderColor: t.negativeTint, backgroundColor: t.negativeTint },
      outlinedWarning: { color: `${t.warning}!important`, borderColor: t.warningTint, backgroundColor: t.warningTint },
      outlinedSuccess: { color: `${t.positive}!important`, borderColor: t.positiveTint, backgroundColor: t.positiveTint },
      outlinedInfo: { color: `${t.accentStrong}!important`, borderColor: t.accentSoft, backgroundColor: t.accentSoft },
    },
  },
};

export const theme = createMuiTheme(themeOptions);
