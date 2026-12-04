// Pure calculations behind the General Manager dashboard.
// Inputs come from /trial-balance/ratios, /cash-flow and /profit-loss; nothing here touches the network.

const num = value => {
  const parsed = Number(String(value ?? '').replace(/,/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
};
const sum = (rows, field) => rows.reduce((total, row) => total + row[field], 0);
export const ratio = (value, divisor) => (Number.isFinite(value) && Number.isFinite(divisor) && divisor !== 0 ? value / divisor : null);
export const growth = (current, prior) => (prior ? (current - prior) / Math.abs(prior) : null);

const MONTH_SHORT = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });
export const monthShort = month => MONTH_SHORT.format(new Date(Date.UTC(2000, month - 1, 1)));
export const monthLong = (year, month) => new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  .format(new Date(Date.UTC(year, month - 1, 1)));

const CASH_LINES = {
  operating: 'Net cash from operating activities',
  investing: 'Net cash from investing activities',
  financing: 'Net cash from financing activities',
  movement: 'Movement in cash accounts',
};

/** One row per recorded month, oldest first, with P&L and cash figures side by side. */
export function buildMonths(ratios, cashFlow) {
  const cash = new Map();
  if (cashFlow?.periods) {
    const line = label => cashFlow.rows.find(row => row.label === label)?.amounts || [];
    const columns = Object.fromEntries(Object.entries(CASH_LINES).map(([key, label]) => [key, line(label)]));
    let balance = 0;
    cashFlow.periods.forEach((period, index) => {
      const movement = num(columns.movement[index]);
      balance += movement;
      cash.set(period, {
        operatingCash: num(columns.operating[index]),
        investingCash: num(columns.investing[index]),
        financingCash: num(columns.financing[index]),
        cashMovement: movement,
        cashBalance: balance,
        cashKnown: true,
      });
    });
  }
  return (ratios?.monthly || []).map(row => {
    const year = Number(row.year);
    const month = Number(row.month);
    const key = `${year}-${String(month).padStart(2, '0')}`;
    return {
      key,
      year,
      month,
      revenue: num(row.revenue),
      ebitda: num(row.ebitda),
      operatingProfit: num(row.operating_profit),
      profit: num(row.profit),
      operatingCash: 0,
      investingCash: 0,
      financingCash: 0,
      cashMovement: 0,
      cashBalance: null,
      cashKnown: false,
      ...cash.get(key),
    };
  }).sort((first, second) => first.year - second.year || first.month - second.month);
}

/**
 * Yearly cash figures, used when the API only reports cash flow by year.
 * Closing cash comes from the ratios endpoint, which accumulates the cash accounts.
 */
export function yearlyCash(cashFlow, annualRows) {
  const result = new Map();
  const closing = new Map((annualRows || []).map(row => [Number(row.year), num(row.cash)]));
  if (cashFlow?.years) {
    const line = label => cashFlow.rows.find(row => row.label === label)?.amounts || [];
    const columns = Object.fromEntries(Object.entries(CASH_LINES).map(([key, label]) => [key, line(label)]));
    cashFlow.years.forEach((value, index) => {
      const year = Number(typeof value === 'object' ? value.year : value);
      result.set(year, {
        operatingCash: num(columns.operating[index]),
        investingCash: num(columns.investing[index]),
        financingCash: num(columns.financing[index]),
        cashMovement: num(columns.movement[index]),
      });
    });
  }
  return { flows: result, closing };
}

const totals = rows => ({
  revenue: sum(rows, 'revenue'),
  ebitda: sum(rows, 'ebitda'),
  operatingProfit: sum(rows, 'operatingProfit'),
  profit: sum(rows, 'profit'),
  operatingCash: sum(rows, 'operatingCash'),
  investingCash: sum(rows, 'investingCash'),
  financingCash: sum(rows, 'financingCash'),
  cashMovement: sum(rows, 'cashMovement'),
});

/**
 * Year-to-date view of one year, compared with the same months of the prior year.
 * The comparison is only offered when every month of the YTD window exists in the prior year.
 */
export function summarise(months, year, fallback = { flows: new Map(), closing: new Map() }) {
  const current = months.filter(row => row.year === year);
  const covered = new Set(current.map(row => row.month));
  const priorRows = months.filter(row => row.year === year - 1 && covered.has(row.month));
  const comparable = current.length > 0 && priorRows.length === current.length;
  const ytd = totals(current);
  const prior = comparable ? totals(priorRows) : null;
  const last = current[current.length - 1] || null;
  const first = current[0] || null;
  const openingIndex = first ? months.indexOf(first) - 1 : -1;
  const cashMonthly = current.length > 0 && current.every(row => row.cashKnown);
  let closingCash = last?.cashBalance ?? null;
  let openingCash = openingIndex >= 0 ? months[openingIndex].cashBalance : null;
  if (!cashMonthly) {
    // Only yearly cash is available: use the year's totals and drop the cash comparison.
    Object.assign(ytd, fallback.flows.get(year) || { operatingCash: null, investingCash: null, financingCash: null, cashMovement: null });
    if (prior) Object.assign(prior, { operatingCash: null, investingCash: null, financingCash: null, cashMovement: null });
    closingCash = fallback.closing.get(year) ?? null;
    openingCash = fallback.closing.get(year - 1) ?? null;
  }
  return {
    cashMonthly,
    year,
    current,
    priorRows: comparable ? priorRows : [],
    comparable,
    ytd,
    prior,
    last,
    window: first && last ? (first.month === last.month ? monthShort(first.month) : `${monthShort(first.month)}–${monthShort(last.month)}`) : '',
    margins: {
      ebitda: ratio(ytd.ebitda, ytd.revenue),
      net: ratio(ytd.profit, ytd.revenue),
      priorEbitda: prior ? ratio(prior.ebitda, prior.revenue) : null,
      priorNet: prior ? ratio(prior.profit, prior.revenue) : null,
    },
    cashConversion: ytd.ebitda > 0 && ytd.operatingCash !== null ? ratio(ytd.operatingCash, ytd.ebitda) : null,
    closingCash,
    openingCash,
  };
}

/** Balance-sheet health for the chosen year, annualising flows when the year is incomplete. */
export function health(annualRows, summary) {
  const annual = (annualRows || []).find(row => Number(row.year) === summary.year);
  if (!annual) return null;
  const monthsCovered = summary.current.length || 12;
  const scale = 12 / monthsCovered;
  const ebitda = num(annual.ebitda) * scale;
  const operatingProfit = num(annual.operatingProfit) * scale;
  const netDebt = num(annual.debt) - num(annual.cash);
  const currentRatio = ratio(num(annual.currentAssets), num(annual.currentLiabilities));
  const leverage = ebitda > 0 ? netDebt / ebitda : null;
  const roce = ratio(operatingProfit, num(annual.capitalEmployed));
  const grade = (value, good, watch, higherIsBetter = true) => {
    if (value === null) return 'unknown';
    if (higherIsBetter) return value >= good ? 'good' : value >= watch ? 'watch' : 'risk';
    return value <= good ? 'good' : value <= watch ? 'watch' : 'risk';
  };
  return {
    annualised: monthsCovered < 12,
    netDebt,
    items: [
      { key: 'current', label: 'Current ratio', value: currentRatio, format: 'multiple', status: grade(currentRatio, 1.5, 1),
        hint: 'Current assets ÷ current liabilities. Guide: 1.5× or more.' },
      { key: 'leverage', label: 'Net debt / EBITDA', value: netDebt <= 0 ? null : leverage, netCash: netDebt <= 0, format: 'multiple',
        status: netDebt <= 0 ? 'good' : grade(leverage, 2, 3.5, false),
        hint: 'Years of EBITDA needed to repay net debt. Guide: 2× or less.' },
      { key: 'roce', label: 'Return on capital', value: roce, format: 'percent', status: grade(roce, 0.12, 0.06),
        hint: 'Operating profit ÷ capital employed. Guide: 12% or more.' },
    ],
  };
}

/** Plain-language items a GM should look at first, most severe first. */
export function attention({ summary, health: wellbeing, status, formatMoney, pct }) {
  const items = [];
  const { ytd, prior, margins, last, comparable, window, year } = summary;
  const add = (tone, title, body, to) => items.push({ tone, title, body, to });

  if (status?.difference && num(status.difference) !== 0) {
    add('critical', `${status.label} trial balance does not balance`,
      `Debits and credits differ by ${formatMoney(status.difference)}. Treat figures as draft until it is fixed.`, 'trialBalance');
  }
  if (status?.unclassified > 0) {
    add('warning', `${status.unclassified} account${status.unclassified === 1 ? '' : 's'} not classified`,
      'Movements on these accounts are left out of the P&L and ratios.', 'accounts');
  }
  if (comparable) {
    const revenueGrowth = growth(ytd.revenue, prior.revenue);
    if (revenueGrowth !== null) {
      add(revenueGrowth < -0.02 ? 'warning' : revenueGrowth > 0.02 ? 'positive' : 'neutral',
        `Revenue ${revenueGrowth >= 0 ? 'up' : 'down'} ${pct(Math.abs(revenueGrowth))} on last year`,
        `${window} ${year}: ${formatMoney(ytd.revenue)} vs ${formatMoney(prior.revenue)}.`, 'ratios');
    }
    const shift = margins.ebitda !== null && margins.priorEbitda !== null ? margins.ebitda - margins.priorEbitda : null;
    if (shift !== null && Math.abs(shift) >= 0.01) {
      add(shift < 0 ? 'warning' : 'positive',
        `EBITDA margin ${shift < 0 ? 'down' : 'up'} ${(Math.abs(shift) * 100).toFixed(1)} pts`,
        `${pct(margins.ebitda)} this year vs ${pct(margins.priorEbitda)} for the same months last year.`, 'profitLoss');
    }
    const priorSame = summary.priorRows.find(row => row.month === last.month);
    const monthGrowth = priorSame ? growth(last.revenue, priorSame.revenue) : null;
    if (monthGrowth !== null && monthGrowth < -0.05) {
      add('warning', `${monthShort(last.month)} revenue ${pct(Math.abs(monthGrowth))} below last year`,
        `${formatMoney(last.revenue)} vs ${formatMoney(priorSame.revenue)} in ${monthShort(last.month)} ${year - 1}.`, 'profitLoss');
    }
  }
  const losses = summary.current.filter(row => row.profit < 0);
  if (losses.length) {
    add('warning', `${losses.length} loss-making month${losses.length === 1 ? '' : 's'}`,
      `${losses.map(row => monthShort(row.month)).join(', ')} closed with a net loss.`, 'profitLoss');
  }
  if (ytd.operatingCash !== null && ytd.operatingCash < 0) {
    add('critical', 'Operations are consuming cash',
      `Operating cash flow is ${formatMoney(ytd.operatingCash)} year to date.`, 'cashFlow');
  } else if (summary.cashConversion !== null && summary.cashConversion < 0.7) {
    add('warning', 'Profit is not turning into cash',
      `Only ${pct(summary.cashConversion)} of EBITDA became operating cash. Check receivables and inventory.`, 'cashFlow');
  }
  (wellbeing?.items || []).filter(item => item.status === 'risk').forEach(item => {
    add('critical', `${item.label} outside the guide`, item.hint, 'ratios');
  });

  const order = { critical: 0, warning: 1, positive: 2, neutral: 3 };
  return items.sort((first, second) => order[first.tone] - order[second.tone]).slice(0, 5);
}
