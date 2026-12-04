const assert = require('node:assert/strict');
const { minorUnits, validateTrialBalance } = require('../dist/services/financialValidation');

const row = (debit, credit, classified = true) => ({ movement: { debit, credit }, classified });

const balanced = validateTrialBalance([row('0.10', '0'), row('0.20', '0'), row('0', '0.30')]);
assert.equal(balanced.status, 'Balanced');
assert.equal(balanced.totalDebits, '0.30');
assert.equal(balanced.difference, '0.00');

const unbalanced = validateTrialBalance([row('9999999999999999.98', '9999999999999999.99')]);
assert.equal(unbalanced.status, 'Unbalanced');
assert.equal(unbalanced.difference, '-0.01');

const incomplete = validateTrialBalance([row('0.00', '0.00', false), { classified: true }]);
assert.equal(incomplete.status, 'Draft');
assert.equal(incomplete.completed, 1);
assert.equal(incomplete.pending, 1);
assert.equal(incomplete.unclassified, 1);
assert.equal(validateTrialBalance([]).status, 'Draft');

for (const invalid of ['0.001', '-1.00', '1e3', '10000000000000000', 'NaN', 0.1]) {
  assert.throws(() => minorUnits(invalid));
}

console.log('Trial Balance precision, balance, completion and classification checks passed.');
