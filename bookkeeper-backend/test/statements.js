const assert = require('node:assert/strict');
const { annualFigures, cashFlowStatement } = require('../dist/services/statements');

function year(nets) {
  const row = { year: 2025, month: 1, nets: { unclassified: 0n } };
  for (const [category, amount] of Object.entries(nets)) row.nets[category] = BigInt(amount);
  return row;
}

const books = year({
  revenue: 10000n,
  operating: -4000n,
  depreciation: -1000n,
  tax: -500n,
  current_asset: -2000n,
  current_liability: 1500n,
  noncurrent_asset: -3000n,
  debt: 2500n,
  cash: -3500n,
});

const statement = cashFlowStatement([books, { ...year({ revenue: 700n, cash: -700n }), month: 2 }]);
assert.deepEqual(statement.periods, ['2025-01', '2025-02']);
assert.deepEqual(statement.rows.find(row => row.label === 'Net change in cash').amounts, ['35.00', '7.00']);
const line = label => statement.rows.find(row => row.label === label).amounts[0];
assert.equal(line('Profit before taxation'), '50.00');
assert.equal(line('Depreciation and amortisation'), '10.00');
assert.equal(line('Change in working capital'), '-5.00');
assert.equal(line('Taxation'), '-5.00');
assert.equal(line('Net cash from operating activities'), '50.00');
assert.equal(line('Net cash from investing activities'), '-40.00');
assert.equal(line('Net cash from financing activities'), '25.00');
assert.equal(line('Net change in cash'), '35.00');
assert.equal(line('Movement in cash accounts'), '35.00');
assert.deepEqual(statement.unbalanced, ['0.00', '0.00']);

const [figures] = annualFigures([books]);
assert.equal(figures.revenue, '100.00');
assert.equal(figures.ebitda, '60.00');
assert.equal(figures.operatingProfit, '50.00');
assert.equal(figures.profit, '45.00');
assert.equal(figures.operatingCashFlow, '50.00');
assert.equal(figures.freeCashFlow, '10.00');
assert.equal(figures.cash, '35.00');
assert.equal(figures.debt, '25.00');
assert.equal(figures.currentAssets, '55.00');
assert.equal(figures.currentLiabilities, '15.00');
assert.equal(figures.capitalEmployed, '70.00');

console.log('Cash flow and ratios tie back to classified trial balance movements.');
