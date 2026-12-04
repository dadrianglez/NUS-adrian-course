export function monthlyCashFlow(rows) {
  const totals = new Map();
  function cents(value) {
    const [whole, fraction = ''] = String(value ?? '0').split('.');
    return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
  }
  for (const row of rows) {
    totals.set(row.category, (totals.get(row.category) || 0n) + cents(row.credit) - cents(row.debit));
  }
  function take(...categories) {
    let amount = 0n;
    for (const category of categories) {
      amount += totals.get(category) || 0n;
      totals.delete(category);
    }
    return amount;
  }
  // Depreciation is non-cash: added back in operating activities. Its credit side sits in accumulated
  // depreciation (a non-current asset account), so investing removes it again and shows capex only.
  const depreciation = -(totals.get('depreciation') || 0n);
  const profit = take('revenue', 'cogs', 'operating', 'depreciation', 'financial');
  const capital = take('current_asset', 'current_liability');
  const tax = take('tax');
  const operations = profit + depreciation + capital + tax;
  const investing = take('noncurrent_asset') - depreciation;
  const financing = take('debt', 'equity');
  const cash = -take('cash');
  const other = [...totals.values()].reduce((sum, value) => sum + value, 0n);
  const change = operations + investing + financing + other;
  const lines = [
    ['Profit before taxation', profit], ['Depreciation and amortisation', depreciation],
    ['Change in working capital', capital], ['Taxation', tax],
    ['Net cash from operating activities', operations, true],
    ['Net cash from investing activities', investing, true],
    ['Net cash from financing activities', financing, true],
    ...(other ? [['Unclassified movements', other]] : []),
    ['Net change in cash', change, true], ['Movement in cash accounts', cash, true],
  ];
  return { unbalanced: change !== cash, rows: lines.map(([label, amount, emphasis]) => {
    const digits = (amount < 0n ? -amount : amount).toString().padStart(3, '0');
    return { label, emphasis, amount: (amount < 0n ? '-' : '') + digits.slice(0, -2) + '.' + digits.slice(-2) };
  }) };
}
