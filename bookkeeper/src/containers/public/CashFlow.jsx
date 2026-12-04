import React, { useEffect, useState } from 'react';
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField } from '@material-ui/core';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import Amount from '../../components/common/Amount';
import { PUBLIC_ROUTES, APP_ROUTES } from '../../config';
import { selectCompany } from '../../selectors/user';
import { currencyOf } from '../../services/money';
import Api from '../../services/api';

import { monthlyCashFlow } from '../../services/monthlyCashFlow.mjs';

const MONTH = new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' });
const SHORT = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });
const monthName = (value, format = MONTH) => format.format(new Date(Date.UTC(2000, Number(value) - 1, 1)));

const GRAINS = [['month', 'Month'], ['quarter', 'Quarter'], ['half', 'Half-year'], ['year', 'Year']];
const SIZE = { month: 1, quarter: 3, half: 6, year: 12 };
const partOf = (grain, month) => Math.ceil(month / SIZE[grain]);

// Months with data inside the chosen month, quarter, half-year or year.
function spanMonths(periods, { grain, year, part }) {
  return periods.filter(item => item.year === year && partOf(grain, item.month) === part).map(item => item.month);
}

function partText(grain, year, part, periods) {
  if (grain === 'month') return monthName(part);
  const size = SIZE[grain];
  const first = (part - 1) * size + 1;
  const count = spanMonths(periods, { grain, year, part }).length;
  const label = grain === 'year' ? String(year)
    : `${grain === 'quarter' ? 'Q' : 'H'}${part} (${monthName(first, SHORT)}–${monthName(first + size - 1, SHORT)})`;
  return count < size ? `${label} · ${count} of ${size} months` : label;
}

function heading({ grain, year, part }, months) {
  if (grain === 'month') return `${monthName(part)} ${year}`;
  if (grain === 'year') return String(year);
  return `${grain === 'quarter' ? 'Q' : 'H'}${part} ${year} (${monthName(months[0], SHORT)}–${monthName(months[months.length - 1], SHORT)})`;
}

function CashFlowReport({ currency }) {
  const [report, setReport] = useState(null);
  const [periods, setPeriods] = useState(null);
  const [selection, setSelection] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    Api.get('/profit-loss')
      .then(({ periods: available }) => {
        if (!active) return;
        const sorted = available.map(({ year, month }) => ({ year, month }))
          .sort((first, second) => first.year - second.year || first.month - second.month);
        const latest = sorted[sorted.length - 1];
        if (latest) setSelection({ grain: 'month', year: latest.year, part: latest.month });
        setPeriods(sorted);
      })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);

  const key = selection && `${selection.grain}:${selection.year}:${selection.part}`;
  useEffect(() => {
    if (!selection || !periods) return undefined;
    let active = true;
    setFailed(false);
    const months = spanMonths(periods, selection);
    Promise.all(months.map(month => Api.get('/trial-balance', { year: selection.year, month })))
      .then(results => {
        if (!active) return;
        const rows = results.flatMap(result => result.rows);
        setReport({ key, months, ...monthlyCashFlow(rows), populated: rows.some(row => row.debit != null || row.credit != null) });
      })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [key, periods]);

  if (!periods) return <p role={failed ? 'alert' : 'status'}>{failed ? 'Could not load financial periods.' : 'Loading cash flow…'}</p>;
  if (!periods.length || !selection) return <p>No financial periods recorded. Open <Link to={PUBLIC_ROUTES.trialBalance}>Trial Balance</Link> to record a month.</p>;

  const { grain, year, part } = selection;
  const years = [...new Set(periods.map(item => item.year))].sort((first, second) => second - first);
  const parts = [...new Set(periods.filter(item => item.year === year).map(item => partOf(grain, item.month)))];

  // Keep the same position when switching; otherwise fall back to the latest period available.
  function choose(nextGrain, nextYear, anchorMonth) {
    const inYear = periods.filter(item => item.year === nextYear);
    const wanted = partOf(nextGrain, anchorMonth);
    const available = inYear.map(item => partOf(nextGrain, item.month));
    setSelection({ grain: nextGrain, year: nextYear, part: available.includes(wanted) ? wanted : available[available.length - 1] });
  }
  const anchor = (part - 1) * SIZE[grain] + 1;

  return <>
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <TextField id="cash-flow-grain" select label="Group by" value={grain} onChange={event => choose(event.target.value, year, anchor)}
        SelectProps={{ native: true }} variant="outlined" margin="normal" style={{ minWidth: 140 }}>
        {GRAINS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </TextField>
      <TextField id="cash-flow-year" select label="Year" value={year} onChange={event => choose(grain, Number(event.target.value), anchor)}
        SelectProps={{ native: true }} variant="outlined" margin="normal" style={{ minWidth: 110 }}>
        {years.map(value => <option key={value} value={value}>
          {grain === 'year' ? partText('year', value, 1, periods) : value}
        </option>)}
      </TextField>
      {grain !== 'year' && (
        <TextField id="cash-flow-part" select label={GRAINS.find(([value]) => value === grain)[1]} value={part}
          onChange={event => setSelection({ grain, year, part: Number(event.target.value) })}
          SelectProps={{ native: true }} variant="outlined" margin="normal" style={{ minWidth: 160 }}>
          {parts.map(value => <option key={value} value={value}>{partText(grain, year, value, periods)}</option>)}
        </TextField>
      )}
    </div>
    {failed ? <p role="alert">Could not load the trial balance for this period.</p> : report?.key !== key ? <p role="status">Loading cash flow…</p> :
      !report.populated ? <p>No trial balance movements recorded for this period.</p> : <>
    {report.unbalanced && <p role="alert">The statement does not match the cash accounts because the trial balance is out of balance.</p>}
    <TableContainer component={Paper}>
      <Table size="small" aria-label="Cash flow statement">
        <TableHead>
          <TableRow>
            <TableCell>Line item</TableCell>
            <TableCell align="right">{heading(selection, report.months)} ({currency})</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {report.rows.map(row => (
            <TableRow key={row.label} hover>
              <TableCell component="th" scope="row">{row.emphasis ? <strong>{row.label}</strong> : row.label}</TableCell>
              <TableCell align="right"><Amount value={row.amount} strong={row.emphasis} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
    </>}
  </>;
}

export default function CashFlow() {
  const company = useSelector(selectCompany);
  const currency = currencyOf(company);

  return <section aria-labelledby="cash-flow-title">
    <PageHeader
      id="cash-flow-title"
      title="Cash Flow"
      eyebrow={[company?.name, `Amounts in ${currency}`]}
      description="Calculated from the trial balance movements of the selected period. Outflows show in red with −."
    />
    {company
      ? <CashFlowReport key={company.id} currency={currency} />
      : <p>Select a company in <Link to={APP_ROUTES.profile}>Company Profile</Link>.</p>}
  </section>;
}
