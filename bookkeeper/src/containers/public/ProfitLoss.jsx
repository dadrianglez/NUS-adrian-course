import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { FormControl, InputLabel, MenuItem, Paper, Select, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import Api from '../../services/api';
import { selectCompany } from '../../selectors/user';
import { APP_ROUTES } from '../../config';
import { tokens } from '../../Themes/primary';
import { currencyOf, formatSigned, toNumber } from '../../services/money';
import Amount from '../../components/common/Amount';
import PageHeader from '../../components/common/PageHeader';

// [label, subtotal, deduction]. Deductions arrive as positive costs and are shown negative,
// so the column reads top to bottom like the cash flow.
const lines = [
  ['Revenue'], ['Cost of Goods Sold', false, true], ['Gross Profit', true], ['Operating Expenses', false, true],
  ['EBITDA', true], ['Depreciation and Amortization', false, true], ['EBIT', true],
  ['Financial Income and Expenses'], ['Profit Before Tax', true], ['Income Taxes', false, true], ['Net Profit', true],
];
const negate = value => (toNumber(value) ? -toNumber(value) : value);

const KPIS = [
  { index: 0, label: 'Revenue' },
  { index: 2, label: 'Gross profit', margin: true },
  { index: 4, label: 'EBITDA', margin: true },
  { index: 10, label: 'Net profit', margin: true, emphasis: true },
];

const percent = new Intl.NumberFormat('en-SG', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const monthName = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const monthOnly = new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' });

const GRAINS = [
  ['month', 'Month'],
  ['quarter', 'Quarter'],
  ['half', 'Half-year'],
  ['year', 'Year'],
];

function spanSize(grain) {
  if (grain === 'quarter') return 3;
  if (grain === 'half') return 6;
  if (grain === 'year') return 12;
  return 1;
}

const PART_LABEL = { month: 'Month', quarter: 'Quarter', half: 'Half-year' };
const shortMonth = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });

// One option per month, quarter, half-year or year that has data. `part` is the month number,
// quarter (1–4), half (1–2) or 1 for a year.
function spanOptions(periods, grain) {
  if (grain === 'month') {
    return periods.map(item => ({ year: item.year, part: item.month, months: [item.month], periodId: item.id }));
  }
  const size = spanSize(grain);
  const options = [];
  const seen = new Set();
  periods.forEach(item => {
    const part = grain === 'year' ? 1 : Math.ceil(item.month / size);
    const key = `${item.year}:${part}`;
    if (seen.has(key)) return;
    seen.add(key);
    const months = periods
      .filter(row => row.year === item.year && (grain === 'year' || Math.ceil(row.month / size) === part))
      .map(row => row.month)
      .sort((first, second) => first - second);
    options.push({ year: item.year, part, months });
  });
  return options;
}

function partText(option, grain) {
  if (grain === 'month') return monthOnly.format(new Date(Date.UTC(option.year, option.part - 1, 1)));
  const size = spanSize(grain);
  const first = (option.part - 1) * size + 1;
  const range = `${shortMonth.format(new Date(Date.UTC(2000, first - 1, 1)))}–${shortMonth.format(new Date(Date.UTC(2000, first + size - 2, 1)))}`;
  const text = `${grain === 'quarter' ? 'Q' : 'H'}${option.part} (${range})`;
  return option.months.length < size ? `${text} · ${option.months.length} of ${size} months` : text;
}

function describeMonths(year, months) {
  const sorted = [...months].sort((first, second) => first - second);
  const names = sorted.map(month => monthOnly.format(new Date(Date.UTC(year, month - 1, 1))));
  const consecutive = sorted.every((month, index) => index === 0 || month === sorted[index - 1] + 1);
  if (names.length === 1) return `${names[0]} ${year}`;
  if (consecutive) return `${names[0]}–${names[names.length - 1]} ${year}`;
  return `${names.join(', ')} ${year}`;
}

function describePeriod(period) {
  if (!period) return { title: null, detail: null };
  if (!period.grain) {
    const label = monthName.format(new Date(Date.UTC(period.year, period.month - 1, 1)));
    return { title: label, detail: label };
  }
  const expected = spanSize(period.grain);
  const detail = describeMonths(period.year, period.months);
  const partial = period.months.length < expected ? `${period.months.length} of ${expected} months` : null;
  return { title: period.label, detail: partial ? `${detail} · ${partial}` : detail };
}

const useStyles = makeStyles(theme => ({
  select: {
    margin: '0 !important',
    '& .MuiOutlinedInput-input': { paddingTop: 10, paddingBottom: 10, fontSize: '0.875rem' },
    '& .MuiInputLabel-outlined': { transform: 'translate(14px, 11px) scale(1)', fontSize: '0.875rem' },
    '& .MuiInputLabel-outlined.MuiInputLabel-shrink': { transform: 'translate(14px, -6px) scale(0.78)' },
  },
  period: { minWidth: 170 },
  year: { minWidth: 110 },
  grain: { minWidth: 140 },
  kpis: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: 12,
    marginBottom: 20,
    [theme.breakpoints.down('md')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
    [theme.breakpoints.down('xs')]: { gridTemplateColumns: '1fr' },
  },
  kpi: {
    padding: '20px 22px 22px',
    borderRadius: tokens.radiusLg,
    backgroundColor: tokens.surface,
    border: `1px solid ${tokens.line}`,
    boxShadow: tokens.shadow,
  },
  kpiEmphasis: {
    background: tokens.hero,
    borderColor: 'transparent',
    boxShadow: '0 24px 48px -24px rgba(43, 47, 180, 0.55)',
    '& $kpiLabel, & $kpiMeta': { color: 'rgba(255,255,255,.62)' },
    '& $kpiMetaValue': { color: '#fff' },
    '& $kpiValue': { color: '#fff' },
    '& .al-amount__ccy': { color: 'rgba(255,255,255,.55)' },
    '& .al-amount--neg': { color: '#FFB4A8 !important' },
  },
  kpiLabel: { fontSize: '0.8125rem', color: tokens.muted, fontWeight: 500 },
  kpiValue: {
    marginTop: 14,
    fontSize: '1.75rem',
    lineHeight: 1.1,
    fontWeight: 500,
    color: tokens.text,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  kpiMeta: { marginTop: 10, fontSize: '0.8125rem', color: tokens.subtle },
  kpiMetaValue: { color: tokens.text, fontWeight: 500 },
  notices: { marginBottom: 8 },
  tableCard: { overflow: 'hidden' },
  tableHeader: {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    padding: '18px 20px 14px',
    borderBottom: `1px solid ${tokens.line}`,
  },
  tableTitle: { fontSize: '0.9375rem', fontWeight: 600, letterSpacing: '-0.01em', color: tokens.text },
  tableMeta: { fontSize: '0.8125rem', color: tokens.subtle },
  empty: {
    padding: '48px 24px',
    textAlign: 'center',
    borderRadius: tokens.radiusLg,
    border: `1px dashed ${tokens.lineStrong}`,
    backgroundColor: tokens.surface,
  },
}));

function Kpi({ classes, label, value, revenue, margin, emphasis, currency }) {
  const amount = toNumber(value);
  const ratio = margin && revenue ? amount / revenue : null;
  return (
    <div className={`${classes.kpi} ${emphasis ? classes.kpiEmphasis : ''}`}>
      <div className={classes.kpiLabel}>{label}</div>
      <div className={classes.kpiValue}><Amount value={value} currency={currency} /></div>
      <div className={classes.kpiMeta}>
        {ratio !== null && Number.isFinite(ratio)
          ? <><span className={`al-num ${classes.kpiMetaValue} ${ratio < 0 ? 'al-amount--neg' : ''}`}>{percent.format(ratio).replace('-', '−')}</span> margin</>
          : 'Top line for the period'}
      </div>
    </div>
  );
}

export default function ProfitLoss() {
  const classes = useStyles();
  const [selection, setSelection] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const currentCompany = useSelector(selectCompany);
  const company = currentCompany?.id;
  const currency = currencyOf(currentCompany);
  const stored = selection?.company === company ? selection : null;
  const grain = stored?.grain || 'month';
  const periodId = !stored || grain === 'month' ? stored?.periodId : undefined;
  const spanYear = grain === 'month' ? undefined : stored?.year;
  const spanPart = grain === 'month' ? undefined : stored?.part;

  useEffect(() => {
    let current = true;
    setResult(null);
    setError('');
    const params = grain === 'month'
      ? (periodId ? { period: periodId } : undefined)
      : { grain, year: spanYear, part: spanPart };
    Api.get('/profit-loss', params)
      .then(value => { if (current) setResult(value); })
      .catch(failure => {
        if (!current) return;
        setError(failure.response?.status === 403
          ? 'Select a company you have access to before viewing its P&L.'
          : 'Could not load the P&L. Refresh to try again.');
      });
    return () => { current = false; };
  }, [company, grain, periodId, spanYear, spanPart]);

  const report = result?.report;
  const period = result?.period;
  const described = describePeriod(period);
  const options = result ? spanOptions(result.periods, grain) : [];
  const years = [...new Set(options.map(option => option.year))].sort((first, second) => second - first);
  const currentPart = grain === 'month' ? period?.month : period?.part;
  const partOptions = options.filter(option => option.year === period?.year)
    .sort((first, second) => first.part - second.part);
  const revenue = report ? toNumber(report.values[0]) : 0;

  function select(option, nextGrain = grain) {
    setSelection(nextGrain === 'month'
      ? { company, grain: nextGrain, periodId: option.periodId }
      : { company, grain: nextGrain, year: option.year, part: option.part });
  }

  // Keep the same position in the year where possible; otherwise fall back to the latest available.
  function chooseYear(year) {
    const inYear = options.filter(option => option.year === year);
    select(inYear.find(option => option.part === currentPart) ||
      inYear.reduce((latest, option) => (option.part > latest.part ? option : latest)));
  }

  function chooseGrain(next) {
    const nextOptions = spanOptions(result.periods, next);
    const anchor = period?.month || period?.months?.[period.months.length - 1];
    const part = next === 'month' ? anchor : next === 'year' ? 1 : Math.ceil(anchor / spanSize(next));
    select(nextOptions.find(option => option.year === period?.year && option.part === part) ||
      nextOptions.find(option => option.year === period?.year) || nextOptions[0], next);
  }

  return (
    <section aria-labelledby="profit-loss-title">
      <PageHeader
        id="profit-loss-title"
        title="Profit & Loss"
        eyebrow={[currentCompany?.name, described.title, report && 'Draft P&L', `Amounts in ${currency}`]}
        actions={result && result.periods.length > 0 ? (
          <>
            <FormControl variant="outlined" size="small" className={`${classes.select} ${classes.grain}`}>
              <InputLabel id="pnl-grain-label">Group by</InputLabel>
              <Select labelId="pnl-grain-label" label="Group by" value={grain} onChange={event => chooseGrain(event.target.value)}>
                {GRAINS.map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl variant="outlined" size="small" className={`${classes.select} ${classes.year}`}>
              <InputLabel id="pnl-year-label">Year</InputLabel>
              <Select labelId="pnl-year-label" label="Year" value={period?.year || ''}
                onChange={event => chooseYear(Number(event.target.value))}>
                {years.map(year => {
                  const option = grain === 'year' && options.find(item => item.year === year);
                  const partial = option && option.months.length < 12 ? ` · ${option.months.length} of 12 months` : '';
                  return <MenuItem key={year} value={year}>{`${year}${partial}`}</MenuItem>;
                })}
              </Select>
            </FormControl>
            {grain !== 'year' && (
              <FormControl variant="outlined" size="small" className={`${classes.select} ${classes.period}`}>
                <InputLabel id="pnl-period-label">{PART_LABEL[grain]}</InputLabel>
                <Select labelId="pnl-period-label" label={PART_LABEL[grain]} value={partOptions.length ? currentPart || '' : ''}
                  onChange={event => select(partOptions.find(option => option.part === Number(event.target.value)))}>
                  {partOptions.map(option => (
                    <MenuItem key={option.part} value={option.part}>{partText(option, grain)}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </>
        ) : null}
      />

      {error && <p role="alert">{error} {!company && <Link to={APP_ROUTES.profile}>Company Profile</Link>}</p>}
      {!result && !error && <p role="status">Loading P&amp;L…</p>}
      {result && result.periods.length === 0 && (
        <div className={classes.empty}><p>No financial periods have been recorded for this company.</p></div>
      )}
      {result && result.period && !report && (
        <div className={classes.empty}><p>No trial balance movements have been recorded for this period.</p></div>
      )}
      {report && (
        <>
          <div className={classes.kpis}>
            {KPIS.map(kpi => (
              <Kpi key={kpi.label} classes={classes} {...kpi} value={report.values[kpi.index]} revenue={revenue} currency={currency} />
            ))}
          </div>
          {(report.difference !== '0.00' || report.unclassified > 0) && (
            <div className={classes.notices}>
              {report.difference !== '0.00' && <p role="alert">Trial balance difference: {formatSigned(report.difference)}</p>}
              {report.unclassified > 0 && <p role="alert">Unclassified accounts excluded: {report.unclassified}</p>}
            </div>
          )}
          <TableContainer component={Paper} className={classes.tableCard}>
            <div className={classes.tableHeader}>
              <span className={classes.tableTitle}>Statement</span>
              <span className={classes.tableMeta}>{described.detail}</span>
            </div>
            <Table size="small" aria-label={described.title ? `Profit and loss for ${described.title}` : 'Profit and loss'}>
              <TableHead><TableRow><TableCell>Line item</TableCell><TableCell align="right">Amount ({currency})</TableCell></TableRow></TableHead>
              <TableBody>
                {lines.map(([label, subtotal, deduction], index) => (
                  <TableRow key={label} hover>
                    <TableCell component="th" scope="row">{subtotal ? <strong>{label}</strong> : label}</TableCell>
                    <TableCell align="right">
                      <Amount value={deduction ? negate(report.values[index]) : report.values[index]} strong={subtotal} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </section>
  );
}
