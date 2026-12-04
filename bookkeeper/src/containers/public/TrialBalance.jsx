import React, { useEffect, useState } from 'react';
import { Button, InputBase, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField } from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import Amount from '../../components/common/Amount';
import { PUBLIC_ROUTES, APP_ROUTES } from '../../config';
import { selectCompany } from '../../selectors/user';
import { currencyOf, formatAbs, toNumber } from '../../services/money';
import { tokens } from '../../Themes/primary';
import Api from '../../services/api';

const months = Array.from({ length: 12 }, (_, index) => ({
  number: index + 1,
  label: new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, index, 1))),
}));
const blank = { debit: '', credit: '', notes: '' };

const useStyles = makeStyles(theme => ({
  controls: {
    '& .MuiOutlinedInput-input': { paddingTop: 10, paddingBottom: 10, fontSize: '0.875rem' },
    '& .MuiInputLabel-outlined': { transform: 'translate(14px, 11px) scale(1)', fontSize: '0.875rem' },
    '& .MuiInputLabel-outlined.MuiInputLabel-shrink': { transform: 'translate(14px, -6px) scale(0.78)' },
  },
  year: { width: 120 },
  month: { width: 160 },
  summary: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    marginBottom: 12,
    backgroundColor: tokens.surface,
    border: `1px solid ${tokens.line}`,
    borderRadius: tokens.radiusLg,
    boxShadow: tokens.shadow,
    [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
    '& > div': { padding: '18px 22px' },
    '& > div + div': { borderLeft: `1px solid ${tokens.line}` },
  },
  statLabel: { fontSize: '0.8125rem', color: tokens.muted },
  statValue: { marginTop: 8, fontSize: '1.375rem', fontWeight: 500, color: tokens.text },
  status: { display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: tokens.font },
  dot: { width: 8, height: 8, borderRadius: '50%', backgroundColor: tokens.subtle },
  progress: { margin: '0 0 20px !important', fontSize: '0.8125rem !important', color: `${tokens.subtle} !important` },
  table: {
    '& td, & th': { verticalAlign: 'middle' },
    '& td:first-child, & th:first-child': { paddingLeft: 20 },
  },
  code: { color: tokens.muted, width: 90 },
  cellInput: {
    width: '100%',
    minWidth: 110,
    fontSize: '0.875rem',
    borderRadius: 8,
    border: '1px solid transparent',
    backgroundColor: tokens.canvas,
    transition: 'border-color .15s ease, box-shadow .15s ease, background-color .15s ease',
    '&:hover': { borderColor: tokens.lineStrong, backgroundColor: tokens.surface },
    '&.Mui-focused': { borderColor: tokens.accent, backgroundColor: tokens.surface, boxShadow: `0 0 0 3px ${tokens.focus}` },
    '&.Mui-disabled': { backgroundColor: 'transparent' },
    '& input': { padding: '8px 10px' },
  },
  numberInput: {
    '& input': { textAlign: 'right', fontFamily: tokens.num, fontVariantNumeric: 'tabular-nums' },
  },
  notesInput: { minWidth: 180 },
}));

function MonthlyBalance({ example, company }) {
  const classes = useStyles();
  const currency = currencyOf(company);
  const today = new Date();
  const [yearInput, setYearInput] = useState(example ? '2025' : String(today.getFullYear()));
  const [year, setYear] = useState(yearInput);
  const [month, setMonth] = useState(example ? '1' : String(today.getMonth() + 1));
  const [result, setResult] = useState(null);
  const [edits, setEdits] = useState({});
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const path = `/trial-balance?year=${year}&month=${month}`;

  useEffect(() => {
    let current = true;
    setResult(null);
    setEdits({});
    setError('');
    setSaved(false);
    Api.get(path).then(value => { if (current) setResult(value); }).catch(failure => {
      if (current) setError(failure.response?.data?.message || 'Could not load the trial balance.');
    });
    return () => { current = false; };
  }, [path]);

  function change(row, field, value) {
    setSaved(false);
    setEdits(previous => ({ ...previous, [row.id]: {
      ...(previous[row.id] || { debit: row.debit ?? '', credit: row.credit ?? '', notes: row.notes ?? '' }),
      [field]: value,
    } }));
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const entries = Object.entries(edits).map(([account, row]) => ({
        account: Number(account), debit: row.debit.replace(/,/g, '').trim() || '0', credit: row.credit.replace(/,/g, '').trim() || '0', notes: row.notes,
      }));
      setResult(await Api.put(path, { entries }));
      setEdits({});
      setSaved(true);
    } catch (failure) {
      setError(failure.response?.data?.message || 'Could not save the trial balance.');
    } finally { setSaving(false); }
  }

  const totals = result?.totals;
  const closed = totals?.status === 'Closed';
  const statusColor = totals?.status === 'Unbalanced' ? tokens.signal : totals?.status === 'Balanced' ? tokens.positive : tokens.subtle;
  const canSave = !closed && !saving && /^[1-9]\d{3}$/.test(yearInput) && Object.keys(edits).length > 0;

  return <>
    <PageHeader
      id="trial-balance-title"
      title="Trial Balance"
      eyebrow={[company?.name, `Amounts in ${currency}`]}
      description="Enter each account's debits and credits for the month. The P&L and cash flow are built from these movements."
      actions={<>
        <div className={classes.controls}>
          <TextField label="Financial year" type="number" value={yearInput} disabled={saving} className={classes.year}
            inputProps={{ min: 1000, max: 9999 }} onChange={event => {
              const value = event.target.value;
              setYearInput(value);
              if (/^[1-9]\d{3}$/.test(value)) setYear(value);
            }} />
        </div>
        <div className={classes.controls}>
          <TextField id="trial-balance-month" label="Month" select SelectProps={{ native: true }} value={month} className={classes.month}
            disabled={saving} onChange={event => setMonth(event.target.value)}>
            {months.map(item => <option key={item.number} value={item.number}>{item.label}</option>)}
          </TextField>
        </div>
        {result?.rows.length > 0 && (
          <Button variant="contained" color="primary" type="submit" form="trial-balance-form" disabled={!canSave}>
            {saving ? 'Saving…' : 'Save movements'}
          </Button>
        )}
      </>}
    />

    {error && <p role="alert">{error}</p>}
    {saved && <p role="status" className="al-saved">Trial balance saved.</p>}
    {!result && !error && <p role="status">Loading monthly movements…</p>}

    {totals && <>
      <div className={classes.summary} aria-label="Saved period totals">
        <div>
          <div className={classes.statLabel}>Status</div>
          <div className={classes.statValue}>
            <span className={classes.status} style={{ color: statusColor }}>
              <span className={classes.dot} style={{ backgroundColor: statusColor }} />{totals.status}
            </span>
          </div>
        </div>
        <div>
          <div className={classes.statLabel}>Total debits</div>
          <div className={classes.statValue}><Amount value={totals.totalDebits} currency={currency} /></div>
        </div>
        <div>
          <div className={classes.statLabel}>Total credits</div>
          <div className={classes.statValue}><Amount value={totals.totalCredits} currency={currency} /></div>
        </div>
        <div>
          <div className={classes.statLabel}>Difference</div>
          <div className={classes.statValue}>
            <span className={toNumber(totals.difference) !== 0 ? 'al-amount--neg' : ''}>
              <Amount value={totals.difference} currency={currency} />
            </span>
          </div>
        </div>
      </div>
      <p className={classes.progress}>
        <span className="al-num">{totals.completed}</span> completed · <span className="al-num">{totals.pending}</span> pending · <span className="al-num">{totals.unclassified}</span> unclassified
      </p>
    </>}

    {result?.rows.length === 0 && <p>Add active accounts in <Link to={PUBLIC_ROUTES.generalLedgerAccountsList}>Chart of Accounts</Link>.</p>}
    {result?.rows.length > 0 && <form id="trial-balance-form" onSubmit={save}>
      <TableContainer component={Paper}>
        <Table size="small" aria-label="Monthly trial balance" className={classes.table}>
          <TableHead><TableRow>
            <TableCell>Account Code</TableCell>
            <TableCell>Account</TableCell>
            <TableCell align="right">Debit ({currency})</TableCell>
            <TableCell align="right">Credit ({currency})</TableCell>
            <TableCell align="right">Saved Net Movement</TableCell>
            <TableCell>Notes</TableCell>
          </TableRow></TableHead>
          <TableBody>{result.rows.map(row => <TableRow key={row.id} hover>
            <TableCell className={`al-num ${classes.code}`}>{row.code}</TableCell>
            <TableCell component="th" scope="row">{row.name}</TableCell>
            {['debit', 'credit'].map(field => <TableCell key={field}>
              <InputBase className={`${classes.cellInput} ${classes.numberInput}`}
                value={edits[row.id]?.[field] ?? (row[field] == null ? blank[field] : formatAbs(row[field]))} placeholder="0.00"
                inputProps={{ 'aria-label': `${field} ${row.code}`, inputMode: 'decimal', maxLength: 24 }}
                disabled={closed || saving || !row.editable} onChange={event => change(row, field, event.target.value)} />
            </TableCell>)}
            <TableCell align="right">{row.net === null || row.net === undefined ? '—' : <Amount value={row.net} />}</TableCell>
            <TableCell>
              <InputBase className={`${classes.cellInput} ${classes.notesInput}`} value={edits[row.id]?.notes ?? row.notes ?? ''}
                placeholder="Add a note"
                inputProps={{ 'aria-label': `notes ${row.code}`, maxLength: 1000 }}
                disabled={closed || saving || !row.editable} onChange={event => change(row, 'notes', event.target.value)} />
            </TableCell>
          </TableRow>)}</TableBody>
        </Table>
      </TableContainer>
    </form>}
  </>;
}

export default function TrialBalance() {
  const company = useSelector(selectCompany);
  const hasExample = company?.code === 'SIA-EXAMPLE';
  return <section aria-labelledby="trial-balance-title">
    {!company && <>
      <PageHeader id="trial-balance-title" title="Trial Balance" />
      <p>Select a company in <Link to={APP_ROUTES.profile}>Company Profile</Link>.</p>
    </>}
    {company && <MonthlyBalance key={company.id} example={hasExample} company={company} />}
  </section>;
}
