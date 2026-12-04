import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { makeStyles } from '@material-ui/core/styles';
import { TextField } from '@material-ui/core';
import ArrowUpward from '@material-ui/icons/ArrowUpward';
import ArrowDownward from '@material-ui/icons/ArrowDownward';
import ArrowForwardIcon from '@material-ui/icons/ArrowForward';
import ErrorOutline from '@material-ui/icons/ErrorOutline';
import WarningOutlined from '@material-ui/icons/WarningOutlined';
import CheckCircleOutline from '@material-ui/icons/CheckCircleOutline';
import InfoOutlined from '@material-ui/icons/InfoOutlined';
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Area, AreaChart, ReferenceLine,
} from 'recharts';

import Api from '../../../services/api';
import { selectCompany } from '../../../selectors/user';
import { PUBLIC_ROUTES, APP_ROUTES } from '../../../config';
import { tokens } from '../../../Themes/primary';
import { currencyOf, formatAbs, formatMoney, toNumber } from '../../../services/money';
import Amount from '../../common/Amount';
import {
  attention, buildMonths, growth, health, monthLong, monthShort, ratio, summarise, yearlyCash,
} from './metrics';

const percentFormat = new Intl.NumberFormat('en-SG', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const pct = value => (value === null || value === undefined || !Number.isFinite(value) ? '—' : percentFormat.format(value).replace('-', '−'));
const multiple = value => (value === null || !Number.isFinite(value) ? '—' : `${value.toFixed(2).replace('-', '−')}×`);
const compact = value => `${value < 0 ? '−' : ''}${formatAbs(value, { compact: true })}`;
const tableCompact = new Intl.NumberFormat('en-SG', { notation: 'compact', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const headline = new Intl.NumberFormat('en-SG', { notation: 'compact', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const short = value => `${value < 0 ? '−' : ''}${tableCompact.format(Math.abs(value))}`;

// Headline money: two decimals in compact form so 1.03M does not read as 1M.
function Big({ value, currency }) {
  if (value === null || value === undefined || !Number.isFinite(value)) return <span className="al-amount">—</span>;
  return (
    <span className={`al-amount ${value < 0 ? 'al-amount--neg' : ''}`}>
      {value < 0 ? '−' : ''}<span className="al-amount__ccy">{currency}</span>{headline.format(Math.abs(value))}
    </span>
  );
}

// Percent ticks on a 5-point grid.
function percentTicks(values) {
  const finite = values.filter(Number.isFinite);
  if (!finite.length) return [0];
  const low = Math.min(0, Math.floor(Math.min(...finite) / 0.05) * 0.05);
  const high = Math.max(0.05, Math.ceil(Math.max(...finite) / 0.05) * 0.05);
  const step = high - low > 0.4 ? 0.1 : 0.05;
  const ticks = [];
  for (let tick = low; tick <= high + 1e-9; tick += step) ticks.push(Math.round(tick * 100) / 100);
  return ticks;
}

// Chart roles. Current year carries the accent; the comparison recedes to a cool neutral.
const COLORS = {
  current: tokens.accent,
  prior: '#D6DAEA',
  ebitda: tokens.accent,
  net: tokens.violet,
  grid: tokens.line,
  axis: tokens.subtle,
};

const ROUTES = {
  trialBalance: PUBLIC_ROUTES.trialBalance,
  accounts: PUBLIC_ROUTES.generalLedgerAccountsList,
  ratios: PUBLIC_ROUTES.ratios,
  profitLoss: PUBLIC_ROUTES.profitLoss,
  cashFlow: PUBLIC_ROUTES.cashFlow,
};

const card = {
  backgroundColor: tokens.surface,
  border: '1px solid rgba(231, 233, 241, 0.7)',
  borderRadius: tokens.radiusLg,
  boxShadow: tokens.shadow,
  minWidth: 0,
};

const useStyles = makeStyles(theme => ({
  head: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap', marginBottom: 24 },
  eyebrow: {
    display: 'flex', flexWrap: 'wrap', margin: '0 0 8px !important', fontSize: '0.8125rem !important', color: `${tokens.subtle} !important`,
    '& > span + span::before': { content: '"·"', margin: '0 8px', color: tokens.lineStrong },
  },
  title: { margin: '0 !important' },
  lede: { margin: '8px 0 0 !important', maxWidth: 640, color: tokens.muted },
  controls: { display: 'flex', alignItems: 'center', gap: 12 },
  yearSelect: { width: 120, margin: '0 !important' },
  pill: {
    display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 999,
    fontSize: '0.8125rem', fontWeight: 600, textDecoration: 'none !important', whiteSpace: 'nowrap',
    '&::before': { content: '""', width: 6, height: 6, borderRadius: '50%', backgroundColor: 'currentColor' },
  },
  pillOk: { color: `${tokens.positive} !important`, backgroundColor: tokens.positiveTint },
  pillDraft: { color: `${tokens.warning} !important`, backgroundColor: tokens.warningTint },

  kpis: {
    display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 1fr)', gap: 16, marginBottom: 16,
    [theme.breakpoints.down('md')]: { gridTemplateColumns: '1fr' },
  },
  kpiGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16,
    [theme.breakpoints.down('xs')]: { gridTemplateColumns: '1fr' },
  },
  kpi: { ...card, padding: '18px 20px 16px', display: 'flex', flexDirection: 'column' },
  kpiLabel: { fontSize: '0.8125rem', fontWeight: 500, color: tokens.muted },
  kpiValue: { marginTop: 10, fontSize: '1.75rem', lineHeight: 1.1, fontWeight: 600, letterSpacing: '-0.025em', color: tokens.text },
  kpiFoot: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, marginTop: 'auto', paddingTop: 14 },
  kpiSub: { marginTop: 6, fontSize: '0.75rem', color: tokens.subtle, lineHeight: 1.4 },

  hero: {
    position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 260,
    padding: '24px 26px 0', borderRadius: 28, color: '#fff', background: tokens.hero,
    boxShadow: '0 24px 48px -24px rgba(43, 47, 180, 0.55)',
    '&::after': {
      content: '""', position: 'absolute', width: 320, height: 320, right: -120, top: -160, borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(255,255,255,.16) 0%, rgba(255,255,255,0) 70%)', pointerEvents: 'none',
    },
    '& .al-amount__ccy': { color: 'rgba(255,255,255,.6)' },
    '& .al-amount--neg': { color: '#FFB4A8 !important' },
  },
  heroTop: { position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  heroLabel: { fontSize: '0.875rem', fontWeight: 500, color: 'rgba(255,255,255,.72)' },
  heroBadge: {
    display: 'inline-flex', alignItems: 'center', height: 28, padding: '0 12px', borderRadius: 999,
    fontSize: '0.75rem', fontWeight: 600, color: '#fff', backgroundColor: 'rgba(255,255,255,.14)', backdropFilter: 'blur(6px)',
  },
  heroValue: { position: 'relative', marginTop: 18, fontSize: 'clamp(2.25rem, 4vw, 3rem)', lineHeight: 1, fontWeight: 600, letterSpacing: '-0.04em' },
  heroMeta: { position: 'relative', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 14, fontSize: '0.8125rem', color: 'rgba(255,255,255,.72)' },
  heroChart: { position: 'relative', height: 96, margin: '18px -26px 0', marginTop: 'auto' },

  delta: {
    display: 'inline-flex', alignItems: 'center', gap: 2, height: 24, padding: '0 8px 0 6px', borderRadius: 999,
    fontSize: '0.75rem', fontWeight: 650, '& svg': { fontSize: 14 },
  },
  good: { color: tokens.positive, backgroundColor: tokens.positiveTint },
  bad: { color: tokens.signal, backgroundColor: tokens.negativeTint },
  flat: { color: tokens.muted, backgroundColor: tokens.sunken },
  onDark: {
    '&$good': { color: '#A7F3D0', backgroundColor: 'rgba(16, 185, 129, .2)' },
    '&$bad': { color: '#FECACA', backgroundColor: 'rgba(239, 68, 68, .22)' },
    '&$flat': { color: 'rgba(255,255,255,.8)', backgroundColor: 'rgba(255,255,255,.12)' },
  },

  row: {
    display: 'grid', gap: 16, marginBottom: 16, alignItems: 'stretch',
    [theme.breakpoints.down('md')]: { gridTemplateColumns: '1fr !important' },
  },
  card: { ...card, display: 'flex', flexDirection: 'column' },
  cardHead: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, padding: '20px 22px 0' },
  cardTitle: { fontSize: '1rem', fontWeight: 650, letterSpacing: '-0.015em', color: tokens.text },
  cardMeta: { marginTop: 2, fontSize: '0.8125rem', color: tokens.subtle },
  cardBody: { padding: '16px 22px 20px', flex: 1, minWidth: 0 },
  link: {
    display: 'inline-flex', alignItems: 'center', gap: 4, height: 30, padding: '0 12px', borderRadius: 999,
    fontSize: '0.8125rem', fontWeight: 600, whiteSpace: 'nowrap', backgroundColor: tokens.accentSoft,
    color: `${tokens.accentStrong} !important`, textDecoration: 'none !important', '& svg': { fontSize: 14 },
    transition: 'background-color .15s ease',
    '&:hover': { backgroundColor: tokens.accentTint },
  },
  legend: { display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.75rem', color: tokens.muted, marginBottom: 8 },
  swatch: { display: 'inline-block', width: 10, height: 10, borderRadius: 3, marginRight: 6, verticalAlign: '-1px' },
  line: { display: 'inline-block', width: 14, height: 2, borderRadius: 2, marginRight: 6, verticalAlign: '3px' },
  tooltip: {
    backgroundColor: tokens.surface, border: `1px solid ${tokens.line}`, borderRadius: 14, boxShadow: tokens.shadowRaised,
    padding: '10px 12px', fontSize: '0.8125rem', color: tokens.text, minWidth: 180,
  },
  tipTitle: { fontWeight: 600, marginBottom: 6 },
  tipRow: { display: 'flex', justifyContent: 'space-between', gap: 16, color: tokens.muted, '& b': { color: tokens.text, fontWeight: 500 } },

  attention: { listStyle: 'none', margin: 0, padding: 0 },
  alert: {
    display: 'grid', gridTemplateColumns: '36px minmax(0, 1fr)', gap: 12, alignItems: 'start', padding: '12px 0',
    '& + &': { borderTop: `1px solid ${tokens.line}` },
  },
  alertIcon: {
    width: 36, height: 36, borderRadius: 12, display: 'grid', placeItems: 'center',
    '& svg': { fontSize: 19 },
  },
  iconcritical: { color: tokens.signal, backgroundColor: tokens.negativeTint },
  iconwarning: { color: tokens.warning, backgroundColor: tokens.warningTint },
  iconpositive: { color: tokens.positive, backgroundColor: tokens.positiveTint },
  iconneutral: { color: tokens.accent, backgroundColor: tokens.accentSoft },
  alertTitle: { display: 'inline-block', marginTop: 1, fontSize: '0.875rem', fontWeight: 600, color: tokens.text, textDecoration: 'none !important', '&:hover': { textDecoration: 'underline !important' } },
  alertBody: { marginTop: 2, fontSize: '0.8125rem', color: tokens.muted, lineHeight: 1.45 },
  critical: { color: tokens.signal },
  warning: { color: tokens.warning },
  positive: { color: tokens.positive },
  neutral: { color: tokens.subtle },

  uses: { display: 'grid', gap: 12 },
  use: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: '4px 12px', fontSize: '0.8125rem' },
  useLabel: { color: tokens.muted },
  useValue: { textAlign: 'right', color: tokens.text, fontWeight: 500 },
  useTrack: { gridColumn: '1 / -1', height: 10, borderRadius: 999, backgroundColor: tokens.sunken, overflow: 'hidden' },
  useFill: { height: '100%', borderRadius: 999, backgroundColor: '#A5ADFF' },
  useProfit: { paddingTop: 12, borderTop: `1px solid ${tokens.line}`, '& $useLabel': { color: tokens.text, fontWeight: 600 } },

  cashHero: { display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' },
  cashValue: { fontSize: '1.75rem', fontWeight: 600, letterSpacing: '-0.025em', color: tokens.text },
  cashSplit: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', marginTop: 12, paddingTop: 12, borderTop: `1px solid ${tokens.line}`,
    '& > div + div': { paddingLeft: 12, borderLeft: `1px solid ${tokens.line}` } },
  small: { fontSize: '0.75rem', color: tokens.subtle },
  smallValue: { marginTop: 2, fontSize: '0.875rem', fontWeight: 500 },

  healthList: { display: 'grid', gap: 0 },
  health: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: '2px 12px', padding: '12px 0', '& + &': { borderTop: `1px solid ${tokens.line}` } },
  healthValue: { fontSize: '1.125rem', fontWeight: 600, textAlign: 'right' },
  badge: {
    display: 'inline-flex', alignItems: 'center', gap: 4, height: 24, padding: '0 9px 0 7px', borderRadius: 999,
    fontSize: '0.75rem', fontWeight: 600, justifySelf: 'end', '& svg': { fontSize: 14 },
  },

  tableWrap: { overflowX: 'auto' },
  table: {
    width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem',
    '& th, & td': { padding: '9px 10px', borderBottom: `1px solid ${tokens.line}`, whiteSpace: 'nowrap' },
    '& th': { fontWeight: 500, color: tokens.subtle, textAlign: 'right', fontSize: '0.75rem' },
    '& th:first-child, & td:first-child': { textAlign: 'left', paddingLeft: 0 },
    '& td': { textAlign: 'right', fontFamily: tokens.num, fontVariantNumeric: 'tabular-nums', color: tokens.text },
    '& td:first-child': { fontFamily: tokens.font, color: tokens.muted },
    '& tfoot td': { fontWeight: 600, borderBottom: 0, borderTop: `1px solid ${tokens.lineStrong}` },
    '& tfoot td:first-child': { color: tokens.text },
  },
  empty: { ...card, padding: 32, maxWidth: 640 },
  emptyActions: { display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' },
  primary: {
    display: 'inline-flex', alignItems: 'center', gap: 6, height: 40, padding: '0 20px', borderRadius: 999, fontSize: '0.875rem', fontWeight: 600,
    backgroundColor: tokens.accent, color: '#fff !important', textDecoration: 'none !important',
    boxShadow: '0 6px 16px -6px rgba(67, 83, 255, 0.55)', '&:hover': { backgroundColor: tokens.accentStrong },
  },
}));

function Delta({ value, kind = 'pct', invert = false, label, dark = false }) {
  const classes = useStyles();
  const surface = dark ? classes.onDark : '';
  if (value === null || value === undefined || !Number.isFinite(value)) return <span className={`${classes.delta} ${classes.flat} ${surface}`}>—</span>;
  const flat = Math.abs(value) < 0.0005;
  const favourable = invert ? value < 0 : value > 0;
  const tone = flat ? classes.flat : favourable ? classes.good : classes.bad;
  const Icon = value >= 0 ? ArrowUpward : ArrowDownward;
  const text = kind === 'pts' ? `${(Math.abs(value) * 100).toFixed(1)} pts` : pct(Math.abs(value));
  return (
    <span className={`${classes.delta} ${tone} ${surface}`} title={label}>
      {!flat && <Icon aria-hidden="true" />}{text}
      <span className="sr-only">{value >= 0 ? ' increase' : ' decrease'} {label}</span>
    </span>
  );
}

function Sparkline({ values, color = tokens.accent }) {
  const points = values.filter(Number.isFinite);
  if (points.length < 2) return null;
  const width = 72;
  const height = 24;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const path = points.map((value, index) => `${(index / (points.length - 1)) * width},${height - 2 - ((value - min) / span) * (height - 4)}`).join(' ');
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" style={{ flexShrink: 0, overflow: 'visible' }}>
      <polyline points={path} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function Kpi({ label, value, sub, delta, spark }) {
  const classes = useStyles();
  return (
    <div className={classes.kpi}>
      <div className={classes.kpiLabel}>{label}</div>
      <div className={`al-num ${classes.kpiValue}`}>{value}</div>
      <div className={classes.kpiFoot}>
        <div>
          {delta}
          <div className={classes.kpiSub}>{sub}</div>
        </div>
        {spark && <Sparkline values={spark} />}
      </div>
    </div>
  );
}

// The headline figure, presented like an account balance card.
function HeroKpi({ label, value, badge, delta, sub, data }) {
  const classes = useStyles();
  const points = (data || []).filter(row => Number.isFinite(row.value));
  return (
    <div className={classes.hero}>
      <div className={classes.heroTop}>
        <span className={classes.heroLabel}>{label}</span>
        {badge && <span className={classes.heroBadge}>{badge}</span>}
      </div>
      <div className={`al-num ${classes.heroValue}`}>{value}</div>
      <div className={classes.heroMeta}>{delta}<span>{sub}</span></div>
      {points.length > 1 ? (
        <div className={classes.heroChart} aria-hidden="true">
          <ResponsiveContainer>
            <AreaChart data={points} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="heroFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.32} />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <YAxis hide domain={['dataMin', 'dataMax']} />
              <Area type="monotone" dataKey="value" stroke="#FFFFFF" strokeWidth={2.5} fill="url(#heroFill)" isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : <div style={{ height: 24 }} />}
    </div>
  );
}

function Card({ title, meta, to, linkLabel, children, style }) {
  const classes = useStyles();
  return (
    <section className={classes.card} style={style}>
      <div className={classes.cardHead}>
        <div>
          <div className={classes.cardTitle}>{title}</div>
          {meta && <div className={classes.cardMeta}>{meta}</div>}
        </div>
        {to && <Link to={to} className={classes.link}>{linkLabel}<ArrowForwardIcon aria-hidden="true" /></Link>}
      </div>
      <div className={classes.cardBody}>{children}</div>
    </section>
  );
}

function ChartTooltip({ active, payload, title, rows }) {
  const classes = useStyles();
  if (!active || !payload?.length) return null;
  const datum = payload[0].payload;
  return (
    <div className={classes.tooltip}>
      <div className={classes.tipTitle}>{title(datum)}</div>
      {rows(datum).map(([label, value]) => (
        <div key={label} className={classes.tipRow}><span>{label}</span><b className="al-num">{value}</b></div>
      ))}
    </div>
  );
}

const axisProps = {
  tick: { fill: COLORS.axis, fontSize: 11 },
  axisLine: false,
  tickLine: false,
};

function RevenueChart({ summary, currency }) {
  const classes = useStyles();
  const data = Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    const current = summary.current.find(row => row.month === month);
    const prior = summary.allPrior.find(row => row.month === month);
    return { month, label: monthShort(month), current: current?.revenue ?? null, prior: prior?.revenue ?? null };
  });
  const hasPrior = data.some(row => row.prior !== null);
  return (
    <>
      <div className={classes.legend} aria-hidden="true">
        <span><i className={classes.swatch} style={{ background: COLORS.current }} />{summary.year}</span>
        {hasPrior && <span><i className={classes.swatch} style={{ background: COLORS.prior }} />{summary.year - 1}</span>}
      </div>
      <div style={{ height: 250 }}>
        <ResponsiveContainer>
          <BarChart data={data} barGap={2} barCategoryGap="22%" margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke={COLORS.grid} />
            <XAxis dataKey="label" {...axisProps} />
            <YAxis {...axisProps} width={48} tickFormatter={compact} />
            <Tooltip cursor={{ fill: tokens.accentSoft, radius: 8 }} content={(
              <ChartTooltip
                title={row => monthLong(summary.year, row.month)}
                rows={row => [
                  [String(summary.year), row.current === null ? 'Not recorded' : formatMoney(row.current, currency)],
                  ...(hasPrior ? [[String(summary.year - 1), row.prior === null ? '—' : formatMoney(row.prior, currency)],
                    ['Change', row.current !== null && row.prior ? pct(growth(row.current, row.prior)) : '—']] : []),
                ]}
              />
            )} />
            {hasPrior && <Bar dataKey="prior" name={String(summary.year - 1)} fill={COLORS.prior} radius={[6, 6, 6, 6]} maxBarSize={16} isAnimationActive={false} />}
            <Bar dataKey="current" name={String(summary.year)} fill={COLORS.current} radius={[6, 6, 6, 6]} maxBarSize={16} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}

function MarginChart({ summary }) {
  const classes = useStyles();
  const data = summary.current.map(row => ({
    month: row.month,
    label: monthShort(row.month),
    ebitda: ratio(row.ebitda, row.revenue),
    net: ratio(row.profit, row.revenue),
  }));
  const last = data[data.length - 1];
  const ticks = percentTicks(data.flatMap(row => [row.ebitda, row.net]));
  return (
    <>
      <div className={classes.legend}>
        <span><i className={classes.line} style={{ background: COLORS.ebitda }} />EBITDA margin {last && <b className="al-num">{pct(last.ebitda)}</b>}</span>
        <span><i className={classes.line} style={{ background: COLORS.net }} />Net margin {last && <b className="al-num">{pct(last.net)}</b>}</span>
      </div>
      <div style={{ height: 200 }}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke={COLORS.grid} />
            <XAxis dataKey="label" {...axisProps} />
            <YAxis {...axisProps} width={44} ticks={ticks} domain={[ticks[0], ticks[ticks.length - 1]]} tickFormatter={value => `${Math.round(value * 100)}%`} />
            <ReferenceLine y={0} stroke={tokens.lineStrong} />
            <Tooltip content={(
              <ChartTooltip
                title={row => monthLong(summary.year, row.month)}
                rows={row => [['EBITDA margin', pct(row.ebitda)], ['Net margin', pct(row.net)]]}
              />
            )} />
            <Line type="monotone" dataKey="ebitda" stroke={COLORS.ebitda} strokeWidth={2.5} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: tokens.surface }} isAnimationActive={false} />
            <Line type="monotone" dataKey="net" stroke={COLORS.net} strokeWidth={2.5} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: tokens.surface }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}

function CashCard({ summary, currency }) {
  const classes = useStyles();
  const data = summary.current.map(row => ({ month: row.month, label: monthShort(row.month), balance: row.cashBalance, movement: row.cashMovement }));
  const change = summary.cashMonthly || summary.openingCash === null ? summary.ytd.cashMovement : summary.closingCash - summary.openingCash;
  return (
    <>
      <div className={classes.cashHero}>
        <span className={`al-num ${classes.cashValue}`}><Amount value={summary.closingCash} currency={currency} decimals={0} /></span>
        <span className={classes.small}><Amount value={change} signed decimals={0} compact /> {summary.openingCash !== null ? `since Dec ${summary.year - 1}` : 'since first month'}</span>
      </div>
      {summary.cashMonthly ? (
      <div style={{ height: 120, marginTop: 8 }}>
        <ResponsiveContainer>
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
            <XAxis dataKey="label" {...axisProps} interval="preserveStartEnd" />
            <YAxis hide domain={['auto', 'auto']} />
            <Tooltip content={(
              <ChartTooltip
                title={row => `End of ${monthLong(summary.year, row.month)}`}
                rows={row => [['Cash balance', formatMoney(row.balance, currency, { decimals: 0 })], ['Movement', formatMoney(row.movement, currency, { decimals: 0, signed: true })]]}
              />
            )} />
            <defs>
              <linearGradient id="cashFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={COLORS.current} stopOpacity={0.22} />
                <stop offset="100%" stopColor={COLORS.current} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="balance" stroke={COLORS.current} strokeWidth={2.5} fill="url(#cashFill)" isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      ) : <div className={classes.small} style={{ marginTop: 12, lineHeight: 1.45 }}>Month-end balances are not available yet. Flows below cover the year to date.</div>}
      <div className={classes.cashSplit}>
        {[['Operating', summary.ytd.operatingCash], ['Investing', summary.ytd.investingCash], ['Financing', summary.ytd.financingCash]].map(([label, value]) => (
          <div key={label}>
            <div className={classes.small}>{label}</div>
            <div className={`al-num ${classes.smallValue}`}><Amount value={value} signed compact /></div>
          </div>
        ))}
      </div>
    </>
  );
}

// Of every dollar of revenue: where it went. Values follow the P&L report order.
function RevenueUse({ report, currency }) {
  const classes = useStyles();
  if (!report) return <p className={classes.small}>No P&amp;L for this year yet.</p>;
  const value = index => Number(String(report.values[index]).replace(/,/g, ''));
  const revenue = value(0);
  if (!revenue) return <p className={classes.small}>No revenue recorded.</p>;
  const finance = value(7);
  const lines = [
    ['Cost of sales', value(1)],
    ['Operating expenses', value(3)],
    ['Depreciation & amortisation', value(5)],
    [finance > 0 ? 'Net finance income' : 'Net finance costs', -finance],
    ['Tax', value(9)],
  ].filter(([, amount]) => amount !== 0);
  const profit = value(10);
  return (
    <div className={classes.uses}>
      {lines.map(([label, amount]) => (
        <div key={label} className={classes.use}>
          <span className={classes.useLabel}>{label}</span>
          <span className={`al-num ${classes.useValue}`}>{pct(amount / revenue)}</span>
          <span className={classes.useTrack}><span className={classes.useFill} style={{ display: 'block', width: `${Math.min(100, Math.max(0, (amount / revenue) * 100))}%` }} /></span>
        </div>
      ))}
      <div className={`${classes.use} ${classes.useProfit}`}>
        <span className={classes.useLabel}>Net profit <Amount value={profit} currency={currency} compact className={classes.small} /></span>
        <span className={`al-num ${classes.useValue} ${profit < 0 ? 'al-amount--neg' : ''}`}>{pct(profit / revenue)}</span>
        <span className={classes.useTrack}><span className={classes.useFill} style={{ display: 'block', width: `${Math.min(100, Math.abs(profit / revenue) * 100)}%`, backgroundColor: profit < 0 ? tokens.signal : tokens.positiveBright }} /></span>
      </div>
    </div>
  );
}

const TONE_ICON = { critical: ErrorOutline, warning: WarningOutlined, positive: CheckCircleOutline, neutral: InfoOutlined };
const TONE_LABEL = { critical: 'Action needed', warning: 'Watch', positive: 'Good news', neutral: 'Note' };

function Attention({ items }) {
  const classes = useStyles();
  if (!items.length) {
    return <p className={classes.alertBody}>Nothing needs your attention. Revenue, margins, cash and balance-sheet ratios are within the guides.</p>;
  }
  return (
    <ul className={classes.attention}>
      {items.map(item => {
        const Icon = TONE_ICON[item.tone];
        return (
          <li key={item.title} className={classes.alert}>
            <span className={`${classes.alertIcon} ${classes[`icon${item.tone}`]}`}><Icon aria-hidden="true" /></span>
            <div>
              <Link to={ROUTES[item.to]} className={classes.alertTitle}><span className="sr-only">{TONE_LABEL[item.tone]}: </span>{item.title}</Link>
              <div className={classes.alertBody}>{item.body}</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

const STATUS = {
  good: ['Healthy', CheckCircleOutline, 'positive'],
  watch: ['Watch', WarningOutlined, 'warning'],
  risk: ['At risk', ErrorOutline, 'critical'],
  unknown: ['No data', InfoOutlined, 'neutral'],
};

function Health({ data }) {
  const classes = useStyles();
  if (!data) return <p className={classes.small}>No balance-sheet figures for this year.</p>;
  return (
    <div className={classes.healthList}>
      {data.items.map(item => {
        const [label, Icon, tone] = STATUS[item.status];
        return (
          <div key={item.key} className={classes.health}>
            <span className={classes.kpiLabel}>{item.label}</span>
            <span className={`al-num ${classes.healthValue}`}>{item.netCash ? 'Net cash' : item.format === 'percent' ? pct(item.value) : multiple(item.value)}</span>
            <span className={classes.kpiSub}>{item.hint}</span>
            <span className={`${classes.badge} ${classes[`icon${tone}`]}`}><Icon aria-hidden="true" />{label}</span>
          </div>
        );
      })}
      {data.annualised && <div className={classes.kpiSub} style={{ marginTop: 8 }}>Year in progress: EBITDA and operating profit are annualised.</div>}
    </div>
  );
}

function Scorecard({ summary }) {
  const classes = useStyles();
  const rows = [...summary.current].reverse();
  const priorOf = month => summary.allPrior.find(row => row.month === month);
  const negative = value => (value < 0 ? 'al-amount--neg' : undefined);
  const cell = value => <span className={negative(value)}>{short(value)}</span>;
  return (
    <div className={classes.tableWrap}>
      <table className={classes.table}>
        <thead>
          <tr>
            <th scope="col">Month</th><th scope="col">Revenue</th><th scope="col">vs {summary.year - 1}</th><th scope="col">EBITDA</th>
            <th scope="col">EBITDA %</th><th scope="col">Net profit</th><th scope="col">Net %</th>{summary.cashMonthly && <th scope="col">Op. cash</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => {
            const prior = priorOf(row.month);
            const change = prior ? growth(row.revenue, prior.revenue) : null;
            return (
              <tr key={row.key}>
                <td>{monthShort(row.month)} {row.year}</td>
                <td>{short(row.revenue)}</td>
                <td className={negative(change)}>{change === null ? '—' : `${change > 0 ? '+' : ''}${pct(change)}`}</td>
                <td>{cell(row.ebitda)}</td>
                <td className={negative(row.ebitda)}>{pct(ratio(row.ebitda, row.revenue))}</td>
                <td>{cell(row.profit)}</td>
                <td className={negative(row.profit)}>{pct(ratio(row.profit, row.revenue))}</td>
                {summary.cashMonthly && <td>{cell(row.operatingCash)}</td>}
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <td>YTD {summary.window}</td>
            <td>{short(summary.ytd.revenue)}</td>
            <td className={negative(summary.prior ? growth(summary.ytd.revenue, summary.prior.revenue) : null)}>
              {summary.prior ? pct(growth(summary.ytd.revenue, summary.prior.revenue)) : '—'}
            </td>
            <td>{cell(summary.ytd.ebitda)}</td>
            <td>{pct(summary.margins.ebitda)}</td>
            <td>{cell(summary.ytd.profit)}</td>
            <td>{pct(summary.margins.net)}</td>
            {summary.cashMonthly && <td>{cell(summary.ytd.operatingCash)}</td>}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function EmptyState({ company }) {
  const classes = useStyles();
  return (
    <div className={classes.empty}>
      <div className={classes.cardTitle}>{company ? 'No financial periods yet' : 'Select a company'}</div>
      <p className={classes.alertBody} style={{ marginTop: 8 }}>
        {company
          ? 'The overview fills in once monthly trial balances are recorded and accounts are mapped to the P&L.'
          : 'Every figure on this page is scoped to the company you select.'}
      </p>
      <div className={classes.emptyActions}>
        {company
          ? <Link to={PUBLIC_ROUTES.trialBalance} className={classes.primary}>Record a trial balance <ArrowForwardIcon style={{ fontSize: 15 }} /></Link>
          : <Link to={APP_ROUTES.profile} className={classes.primary}>Choose company <ArrowForwardIcon style={{ fontSize: 15 }} /></Link>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const classes = useStyles();
  const company = useSelector(selectCompany);
  const currency = currencyOf(company);
  const [base, setBase] = useState(null);
  const [year, setYear] = useState(null);
  const [detail, setDetail] = useState({});

  useEffect(() => {
    let active = true;
    setBase(null);
    setYear(null);
    if (!company) { setBase({ months: [] }); return undefined; }
    Promise.allSettled([Api.get('/trial-balance/ratios'), Api.get('/cash-flow'), Api.get('/profit-loss')])
      .then(([ratios, cash, pnl]) => {
        if (!active) return;
        const value = result => (result.status === 'fulfilled' ? result.value : null);
        setBase({
          months: buildMonths(value(ratios), value(cash)),
          annual: value(ratios)?.annual || [],
          cash: yearlyCash(value(cash), value(ratios)?.annual),
          periods: value(pnl)?.periods || [],
          failed: ratios.status === 'rejected',
        });
      });
    return () => { active = false; };
  }, [company?.id]);

  const years = useMemo(() => [...new Set((base?.months || []).map(row => row.year))].sort((a, b) => b - a), [base]);
  const selectedYear = year ?? years[0];

  const summary = useMemo(() => {
    if (!base?.months?.length || !selectedYear) return null;
    const result = summarise(base.months, selectedYear, base.cash);
    return { ...result, allPrior: base.months.filter(row => row.year === selectedYear - 1) };
  }, [base, selectedYear]);

  // Year P&L (for the revenue breakdown) and the latest month's reconciliation status.
  useEffect(() => {
    if (!summary?.last || !base?.periods) return undefined;
    let active = true;
    // One report per month, added up: works whether or not the API supports yearly spans.
    const periods = base.periods.filter(item => item.year === summary.year).sort((a, b) => a.month - b.month);
    Promise.allSettled(periods.map(item => Api.get('/profit-loss', { period: item.id })))
      .then(results => {
        if (!active) return;
        const reports = results.map(result => (result.status === 'fulfilled' ? result.value.report : null));
        const available = reports.filter(Boolean);
        const total = available.length === periods.length && available.length
          ? { values: available[0].values.map((_, index) => available.reduce((acc, report) => acc + toNumber(report.values[index]), 0)) }
          : null;
        const latest = reports[reports.length - 1];
        setDetail({
          year: summary.year,
          report: total,
          status: latest ? { ...latest, label: monthLong(summary.year, periods[periods.length - 1].month) } : null,
        });
      });
    return () => { active = false; };
  }, [summary?.year, summary?.last?.month, base]);

  const ready = detail.year === summary?.year;
  const wellbeing = summary ? health(base.annual, summary) : null;
  const money = value => formatMoney(value, currency, { compact: true });
  const alerts = summary ? attention({ summary, health: wellbeing, status: ready ? detail.status : null, formatMoney: money, pct }) : [];
  const balanced = ready && detail.status && Number(String(detail.status.difference).replace(/,/g, '')) === 0 && !detail.status.unclassified;

  const header = (
    <div className={classes.head}>
      <div>
        <p className={classes.eyebrow}>
          {company && <span>{company.name}</span>}
          <span>Amounts in {currency}</span>
        </p>
        <h2 id="dashboard-title" className={classes.title}>Business overview</h2>
        <p className={classes.lede}>
          {summary
            ? `${summary.current.length === 12 ? 'Full year' : `Year to date ${summary.window}`} ${summary.year}${summary.comparable ? `, compared with the same months of ${summary.year - 1}` : ''}.`
            : 'Revenue, profitability, cash and balance-sheet health at a glance.'}
        </p>
      </div>
      {summary && (
        <div className={classes.controls}>
          {ready && detail.status && (
            <Link to={PUBLIC_ROUTES.trialBalance} className={`${classes.pill} ${balanced ? classes.pillOk : classes.pillDraft}`}>
              {balanced ? `Books balanced to ${monthShort(summary.last.month)}` : 'Draft figures'}
            </Link>
          )}
          {years.length > 1 && (
            <TextField id="dashboard-year" select SelectProps={{ native: true }} label="Year" value={selectedYear}
              onChange={event => setYear(Number(event.target.value))} margin="dense" size="small" variant="outlined" className={classes.yearSelect}>
              {years.map(option => <option key={option} value={option}>{option}</option>)}
            </TextField>
          )}
        </div>
      )}
    </div>
  );

  if (!base) return <section aria-labelledby="dashboard-title">{header}<p role="status">Loading overview…</p></section>;
  if (base.failed) return <section aria-labelledby="dashboard-title">{header}<p role="alert">Could not load the figures for this company.</p></section>;
  if (!summary) return <section aria-labelledby="dashboard-title">{header}<EmptyState company={company} /></section>;

  const { ytd, prior, margins } = summary;
  const vs = summary.comparable ? `vs ${summary.window} ${summary.year - 1}` : 'No prior-year comparison';
  const spark = field => summary.current.map(row => row[field]);

  return (
    <section aria-labelledby="dashboard-title">
      {header}

      <div className={classes.kpis}>
        <HeroKpi label="Revenue YTD" value={<Big value={ytd.revenue} currency={currency} />}
          badge={`${summary.year} · ${currency}`}
          delta={<Delta dark value={prior ? growth(ytd.revenue, prior.revenue) : null} label={vs} />} sub={vs}
          data={summary.current.map(row => ({ value: row.revenue }))} />
        <div className={classes.kpiGrid}>
        <Kpi label="EBITDA YTD" value={<Big value={ytd.ebitda} currency={currency} />}
          delta={<Delta value={prior ? margins.ebitda - margins.priorEbitda : null} kind="pts" label="margin vs prior year" />}
          sub={`${pct(margins.ebitda)} margin`} spark={spark('ebitda')} />
        <Kpi label="Net profit YTD" value={<Big value={ytd.profit} currency={currency} />}
          delta={<Delta value={prior ? growth(ytd.profit, prior.profit) : null} label={vs} />}
          sub={`${pct(margins.net)} net margin`} spark={spark('profit')} />
        <Kpi label="Operating cash flow" value={<Big value={ytd.operatingCash} currency={currency} />}
          delta={<Delta value={prior ? growth(ytd.operatingCash, prior.operatingCash) : null} label={vs} />}
          sub={summary.cashConversion !== null ? `${pct(summary.cashConversion)} of EBITDA converted` : 'Year to date'}
          spark={summary.cashMonthly ? spark('operatingCash') : null} />
        <Kpi label="Cash balance" value={<Big value={summary.closingCash} currency={currency} />}
          delta={<Delta value={growth(summary.closingCash, summary.openingCash)} label="since start of year" />}
          sub={`End of ${monthShort(summary.last.month)}${summary.openingCash !== null ? ` · vs Dec ${summary.year - 1}` : ''}`} spark={summary.cashMonthly ? spark('cashBalance') : null} />
        </div>
      </div>

      <div className={classes.row} style={{ gridTemplateColumns: 'minmax(0, 1.9fr) minmax(0, 1fr)' }}>
        <Card title="Monthly revenue" meta={summary.comparable || summary.allPrior.length ? `${summary.year} against ${summary.year - 1}` : String(summary.year)}
          to={PUBLIC_ROUTES.profitLoss} linkLabel="P&L">
          <RevenueChart summary={summary} currency={currency} />
        </Card>
        <Card title="Needs your attention" meta={ready ? `${alerts.length || 'No'} item${alerts.length === 1 ? '' : 's'}` : 'Checking…'}>
          <Attention items={alerts} />
        </Card>
      </div>

      <div className={classes.row} style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <Card title="Margin trend" meta={`Monthly, ${summary.year}`} to={PUBLIC_ROUTES.ratios} linkLabel="Ratios">
          <MarginChart summary={summary} />
        </Card>
        <Card title="Cash position" meta={summary.cashMonthly ? `Month-end balance, ${summary.year}` : `Cash at end of ${summary.year} data`} to={PUBLIC_ROUTES.cashFlow} linkLabel="Cash flow">
          <CashCard summary={summary} currency={currency} />
        </Card>
        <Card title="Where revenue goes" meta={`Share of revenue, ${summary.window} ${summary.year}`} to={PUBLIC_ROUTES.profitLoss} linkLabel="P&L">
          {ready ? <RevenueUse report={detail.report} currency={currency} /> : <p className={classes.small}>Loading…</p>}
        </Card>
      </div>

      <div className={classes.row} style={{ gridTemplateColumns: 'minmax(0, 1.9fr) minmax(0, 1fr)' }}>
        <Card title="Monthly scorecard" meta={`${summary.year}, latest month first · ${currency}`}>
          <Scorecard summary={summary} />
        </Card>
        <Card title="Financial health" meta={`Balance sheet at ${monthLong(summary.year, summary.last.month)}`} to={PUBLIC_ROUTES.ratios} linkLabel="Ratios">
          <Health data={wellbeing} />
        </Card>
      </div>
    </section>
  );
}
