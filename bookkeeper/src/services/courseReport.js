const year = 2026;
const periods = Array.from({ length: 12 }, (_, index) => ({ year, month: index + 1, id: index + 1 }));
const revenue = month => 80000 + 2000 * month;
const profit = month => revenue(month) / 4;
const monthly = periods.map(({ month }) => ({ year, month, revenue: revenue(month), ebitda: profit(month), operating_profit: profit(month), profit: profit(month) }));

export async function courseReport(method, path, params = {}) {
  if (method !== 'GET') throw new Error('Read-only course demo');
  const url = new URL(path, 'https://example.invalid');
  if (url.pathname === '/trial-balance/ratios') return { monthly, annual: [] };
  if (url.pathname === '/cash-flow') {
    const amounts = periods.map(p => profit(p.month));
    return { periods: periods.map(p => year + '-' + String(p.month).padStart(2, '0')), rows: [
      { label: 'Movement in cash accounts', amounts }, { label: 'Net cash from operating activities', amounts },
    ] };
  }
  if (url.pathname === '/trial-balance') {
    const month = Number(params.month || url.searchParams.get('month'));
    if (Number(params.year || url.searchParams.get('year')) !== year) return { rows: [] };
    const sales = revenue(month);
    const rows = [['Revenue', 'revenue', 0, sales], ['Cost of goods sold', 'cogs', sales / 2, 0],
      ['Operating expenses', 'operating', sales / 4, 0], ['Cash', 'cash', profit(month), 0]]
      .map(([name, category, debit, credit], index) => ({ id: index + 1, code: String(1000 + index), name, category,
        debit: String(debit), credit: String(credit), net: debit - credit, editable: false }));
    return { rows, totals: { status: 'Closed', totalDebits: sales, totalCredits: sales, completed: rows.length, pending: 0, difference: '0.00', unclassified: 0 } };
  }
  if (url.pathname === '/profit-loss') {
    const { grain, part = 1 } = params;
    const size = { quarter: 3, half: 6, year: 12 }[grain];
    const selected = size ? periods.slice((part - 1) * size, part * size) : [periods.find(p => p.id === Number(params.period)) || periods[11]];
    const sales = selected.reduce((total, p) => total + revenue(p.month), 0);
    const net = sales / 4;
    const period = size ? { year, part, grain, months: selected.map(p => p.month), label: grain === 'year' ? String(year) : grain + ' ' + part + ' · ' + year } : selected[0];
    return { periods, period, report: { values: [sales, sales / 2, sales / 2, net, net, 0, net, 0, net, 0, net], difference: '0.00', unclassified: 0 } };
  }
  throw new Error('Unknown course report');
}
