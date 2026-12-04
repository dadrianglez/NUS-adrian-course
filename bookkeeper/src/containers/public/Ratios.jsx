import React, { useEffect, useState } from 'react';
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField } from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import { useSelector } from 'react-redux';
import PageHeader from '../../components/common/PageHeader';
import Amount from '../../components/common/Amount';
import Api from '../../services/api';
import { selectCompany } from '../../selectors/user';
import { currencyOf, formatMoney } from '../../services/money';
import { tokens } from '../../Themes/primary';

const percent = new Intl.NumberFormat('en-SG', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const decimal = new Intl.NumberFormat('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = new Intl.NumberFormat('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const period = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const ratio = (value, divisor) => Number.isFinite(value) && divisor > 0 ? value / divisor : null;
const pct = value => value === null ? '—' : percent.format(value).replace('-', '−');
const multiple = value => value === null ? '—' : `${decimal.format(value).replace('-', '−')}×`;
let figure = value => money.format(Number(value));
const isNegative = text => typeof text === 'string' && text.startsWith('−');

const useStyles = makeStyles(theme => ({
  yearTitle: { margin: '0 0 12px !important' },
  tiles: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: 12,
    marginBottom: 8,
    [theme.breakpoints.down('md')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
    [theme.breakpoints.down('xs')]: { gridTemplateColumns: '1fr' },
  },
  tile: {
    display: 'flex',
    flexDirection: 'column',
    padding: '18px 20px 20px',
    backgroundColor: tokens.surface,
    border: `1px solid ${tokens.line}`,
    borderRadius: tokens.radiusLg,
    boxShadow: tokens.shadow,
  },
  tileName: { fontSize: '0.8125rem', fontWeight: 500, color: tokens.muted },
  tileValue: { marginTop: 12, fontSize: '1.875rem', lineHeight: 1.1, fontWeight: 500, color: tokens.text },
  tileDefinition: { marginTop: 10, fontSize: '0.8125rem', color: tokens.subtle, lineHeight: 1.45 },
  tileComparison: { marginTop: 'auto', paddingTop: 14, fontSize: '0.8125rem', color: tokens.muted },
  monthHead: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, margin: '36px 0 12px' },
  monthTitle: { margin: '0 !important' },
  controls: { display: 'flex', gap: 12, alignItems: 'flex-end' },
  grainSelect: { width: 140, margin: '0 !important' },
  yearSelect: { width: 120, margin: '0 !important' },
}));

const GRAIN_SIZE = { month: 1, quarter: 3, half: 6, year: 12 };
const GRAIN_TITLE = {
  month: 'Monthly performance',
  quarter: 'Quarterly performance',
  half: 'Half-year performance',
  year: 'Annual performance',
};

function performanceRows(monthly, grain) {
  const groups = new Map();
  monthly.forEach(row => {
    const month = Number(row.month);
    const year = Number(row.year);
    const part = grain === 'year' ? 1 : grain === 'month' ? month : Math.ceil(month / GRAIN_SIZE[grain]);
    const key = `${year}:${part}`;
    let bucket = groups.get(key);
    if (!bucket) {
      bucket = { year, part, months: [], revenue: 0, ebitda: 0, operating_profit: 0, profit: 0, sort: year * 100 + part };
      groups.set(key, bucket);
    }
    bucket.months.push(month);
    bucket.revenue += Number(row.revenue);
    bucket.ebitda += Number(row.ebitda);
    bucket.operating_profit += Number(row.operating_profit);
    bucket.profit += Number(row.profit);
  });
  return [...groups.values()].sort((first, second) => first.sort - second.sort);
}

function rowLabel(bucket, grain) {
  if (grain === 'month') return period.format(new Date(Date.UTC(bucket.year, bucket.months[0] - 1, 1)));
  if (grain === 'year') return String(bucket.year);
  return `${bucket.year} ${grain === 'quarter' ? 'Q' : 'H'}${bucket.part}`;
}

function indicators(current, prior, currency) {
  figure = value => formatMoney(value, currency);
  const number = row => field => Number(row[field]);
  const currentValue = number(current);
  const priorValue = prior ? number(prior) : null;
  const priorNote = prior ? `in ${prior.year}` : 'No prior year in the trial balance';
  return [
    ['Revenue growth', pct(prior ? ratio(currentValue('revenue') - priorValue('revenue'), priorValue('revenue')) : null),
      'Change in revenue versus the prior year', prior ? `${figure(current.revenue)} vs ${figure(prior.revenue)}` : priorNote],
    ['Operating margin', pct(ratio(currentValue('operatingProfit'), currentValue('revenue'))),
      'Operating profit ÷ revenue', prior ? `${pct(ratio(priorValue('operatingProfit'), priorValue('revenue')))} ${priorNote}` : priorNote],
    ['EBITDA margin', pct(ratio(currentValue('ebitda'), currentValue('revenue'))),
      'EBITDA ÷ revenue', prior ? `${pct(ratio(priorValue('ebitda'), priorValue('revenue')))} ${priorNote}` : priorNote],
    ['Cash conversion', pct(ratio(currentValue('operatingCashFlow'), currentValue('ebitda'))),
      'Operating cash flow ÷ EBITDA', `Free cash flow ${figure(current.freeCashFlow)}`],
    ['Net leverage', multiple(ratio(currentValue('debt') - currentValue('cash'), currentValue('ebitda'))),
      '(Debt − cash) ÷ EBITDA', prior ? `${multiple(ratio(priorValue('debt') - priorValue('cash'), priorValue('ebitda')))} ${priorNote}` : priorNote],
    ['Current ratio', multiple(ratio(currentValue('currentAssets'), currentValue('currentLiabilities'))),
      'Current assets, including cash, ÷ current liabilities', prior ? `${multiple(ratio(priorValue('currentAssets'), priorValue('currentLiabilities')))} ${priorNote}` : priorNote],
    ['Return on capital employed', pct(ratio(currentValue('operatingProfit'), currentValue('capitalEmployed'))),
      'Operating profit ÷ capital employed', prior ? `${pct(ratio(priorValue('operatingProfit'), priorValue('capitalEmployed')))} ${priorNote}` : priorNote],
  ];
}

function CompanyRatios({ currency }) {
  const classes = useStyles();
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [selectedYear, setSelectedYear] = useState(null);
  const [grain, setGrain] = useState('month');
  useEffect(() => {
    let active = true;
    Api.get('/trial-balance/ratios').then(result => { if (active) setData(result); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);

  if (failed) return <p role="alert">Could not load ratios.</p>;
  if (!data) return <p role="status">Loading ratios…</p>;
  const years = [...new Set(data.monthly.map(row => row.year))].sort((first, second) => second - first);
  const year = selectedYear ?? years[0];
  const rows = performanceRows(data.monthly, grain);
  const visible = rows.filter(row => row.year === year);
  const annual = data.annual.find(row => row.year === year);
  const prior = annual ? [...data.annual].reverse().find(row => row.year < annual.year) : null;
  const parts = 12 / GRAIN_SIZE[grain];
  return <>
    {annual && <>
      <h3 className={classes.yearTitle}>Full year {year}</h3>
      <div className={classes.tiles}>
        {indicators(annual, prior, currency).map(([name, value, definition, comparison]) => (
          <div className={classes.tile} key={name}>
            <div className={classes.tileName}>{name}</div>
            <div className={`al-num ${classes.tileValue} ${isNegative(value) ? 'al-amount--neg' : ''}`}>{value}</div>
            <div className={classes.tileDefinition}>{definition}</div>
            <div className={classes.tileComparison}>{comparison}</div>
          </div>
        ))}
      </div>
    </>}
    <div className={classes.monthHead}>
      <h3 className={classes.monthTitle}>{GRAIN_TITLE[grain]}</h3>
      <div className={classes.controls}>
        <TextField id="ratios-grain" select SelectProps={{ native: true }} label="Group by" value={grain}
          onChange={event => setGrain(event.target.value)} margin="dense" size="small" className={classes.grainSelect}>
          <option value="month">Month</option>
          <option value="quarter">Quarter</option>
          <option value="half">Half-year</option>
          <option value="year">Year</option>
        </TextField>
        {years.length > 1 && <TextField id="ratios-year" select SelectProps={{ native: true }} label="Year" value={year}
          onChange={event => setSelectedYear(Number(event.target.value))} margin="dense" size="small" className={classes.yearSelect}>
          {years.map(option => <option key={option} value={option}>{option}</option>)}
        </TextField>}
      </div>
    </div>
    {visible.length === 0 ? <p>No movements available.</p> : <TableContainer component={Paper}>
      <Table size="small" aria-label={GRAIN_TITLE[grain]}>
        <TableHead><TableRow><TableCell>Period</TableCell>{[`Revenue (${currency})`, 'Revenue Growth', 'Operating Margin', 'EBITDA Margin', 'Net Margin'].map(label =>
          <TableCell key={label} align="right">{label}</TableCell>)}
        </TableRow></TableHead>
        <TableBody>{visible.map(row => {
          const index = rows.indexOf(row);
          const previous = index > 0 ? rows[index - 1] : null;
          const consecutive = previous && (grain === 'year'
            ? row.year === previous.year + 1
            : row.year * parts + row.part === previous.year * parts + previous.part + 1);
          const growth = consecutive ? ratio(row.revenue - previous.revenue, previous.revenue) : null;
          const percents = [pct(growth), pct(ratio(row.operating_profit, row.revenue)),
            pct(ratio(row.ebitda, row.revenue)), pct(ratio(row.profit, row.revenue))];
          return <TableRow key={`${row.year}-${row.part}`} hover>
            <TableCell component="th" scope="row">{rowLabel(row, grain)}</TableCell>
            <TableCell align="right"><Amount value={row.revenue} /></TableCell>
            {percents.map((value, column) => <TableCell key={column} align="right" className={isNegative(value) ? 'al-amount--neg' : undefined}>{value}</TableCell>)}
          </TableRow>;
        })}</TableBody>
      </Table>
    </TableContainer>}
  </>;
}

export default function Ratios() {
  const company = useSelector(selectCompany);
  const currency = currencyOf(company);
  return <section aria-labelledby="ratios-title">
    <PageHeader
      id="ratios-title"
      title="Ratios"
      eyebrow={[company?.name, `Amounts in ${currency}`]}
      description="Profitability, cash and balance-sheet health, calculated from your trial balance."
    />
    {company ? <CompanyRatios key={company.id} currency={currency} /> : <p>Select a company in Company Profile.</p>}
  </section>;
}
