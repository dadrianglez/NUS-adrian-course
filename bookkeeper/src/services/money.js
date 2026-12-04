// Single source for how money is shown across the app.
// Companies have no currency field yet, so reports default to Singapore dollars.
export const DEFAULT_CURRENCY = 'SGD';

export const currencyOf = company => (company && company.currency) || DEFAULT_CURRENCY;

const cache = new Map();
function formatter(decimals, compact) {
  const key = `${decimals}:${compact}`;
  if (!cache.has(key)) {
    cache.set(key, new Intl.NumberFormat('en-SG', compact
      ? { notation: 'compact', maximumFractionDigits: 1 }
      : { minimumFractionDigits: decimals, maximumFractionDigits: decimals }));
  }
  return cache.get(key);
}

export const toNumber = value => {
  if (value === null || value === undefined || value === '') return NaN;
  return Number(String(value).replace(/,/g, ''));
};

const MINUS = '−';

/** Absolute amount with grouping, e.g. 1,284,500.30 */
export const formatAbs = (value, { decimals = 2, compact = false } = {}) => {
  const number = toNumber(value);
  if (!Number.isFinite(number)) return '—';
  return formatter(decimals, compact).format(Math.abs(number));
};

/** Signed plain-text amount, e.g. −12,500.00 or +4,000.00 when `signed`. */
export const formatSigned = (value, options = {}) => {
  const number = toNumber(value);
  if (!Number.isFinite(number)) return '—';
  const sign = number < 0 ? MINUS : (options.signed && number > 0 ? '+' : '');
  return `${sign}${formatAbs(number, options)}`;
};

/** Amount with an explicit currency code, e.g. SGD 1,284,500.30 / −SGD 12,500.00 */
export const formatMoney = (value, currency = DEFAULT_CURRENCY, options = {}) => {
  const number = toNumber(value);
  if (!Number.isFinite(number)) return '—';
  const sign = number < 0 ? MINUS : (options.signed && number > 0 ? '+' : '');
  return `${sign}${currency} ${formatAbs(number, options)}`;
};
