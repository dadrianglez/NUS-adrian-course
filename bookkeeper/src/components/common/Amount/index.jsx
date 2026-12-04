import React from 'react';
import { toNumber, formatAbs } from '../../../services/money';

/**
 * Money amount. Negatives are red with a true minus sign; with `signed`,
 * positives get a green plus so inflows and outflows read at a glance.
 * `currency` prints the code as a quiet prefix (e.g. "SGD").
 */
export default function Amount({ value, currency, signed = false, decimals = 2, compact = false, className = '', strong = false }) {
  const number = toNumber(value);
  if (!Number.isFinite(number)) return <span className={`al-amount ${className}`}>—</span>;
  const negative = number < 0;
  const positive = signed && number > 0;
  const tone = negative ? 'al-amount--neg' : positive ? 'al-amount--pos' : '';
  const sign = negative ? '−' : positive ? '+' : '';
  const Tag = strong ? 'strong' : 'span';
  return (
    <Tag className={`al-amount ${tone} ${className}`.trim()}>
      {sign}
      {currency && <span className="al-amount__ccy">{currency}</span>}
      {formatAbs(number, { decimals, compact })}
    </Tag>
  );
}
