const assert = require("node:assert/strict");
const { profitLossFromGroups, reportingSpans, spanMonths } = require("../dist/services/reportingPeriods");

assert.deepEqual(spanMonths("quarter", 1), [1, 2, 3]);
assert.deepEqual(spanMonths("quarter", 2), [4, 5, 6]);
assert.deepEqual(spanMonths("quarter", 4), [10, 11, 12]);
assert.deepEqual(spanMonths("half", 1), [1, 2, 3, 4, 5, 6]);
assert.deepEqual(spanMonths("half", 2), [7, 8, 9, 10, 11, 12]);
assert.deepEqual(spanMonths("year", 1), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
assert.throws(() => spanMonths("half", 3));

const periods = [1, 2, 3, 4, 10, 11, 12].map((month, index) => ({ id: index + 1, year: 2026, month }));
const spans = reportingSpans(periods);
const labels = spans.map(span => `${span.label}:${span.months.join(",")}`);
assert.deepEqual(labels, [
  "2026:1,2,3,4,10,11,12",
  "2026 H2:10,11,12",
  "2026 H1:1,2,3,4",
  "2026 Q4:10,11,12",
  "2026 Q2:4",
  "2026 Q1:1,2,3",
]);

const report = profitLossFromGroups([
  { category: "revenue", net: "100.00", entries: 1 },
  { category: "cogs", net: "-40.00", entries: 1 },
  { category: "cash", net: "-60.00", entries: 1 },
]);
assert.equal(report.values[0], "100.00");
assert.equal(report.values[1], "40.00");
assert.equal(report.values[2], "60.00");
assert.equal(report.values[10], "60.00");
assert.equal(report.difference, "0.00");
assert.equal(report.unclassified, 0);

const draft = profitLossFromGroups([{ category: null, net: "1.50", entries: 2 }]);
assert.equal(draft.values[10], "0.00");
assert.equal(draft.difference, "-1.50");
assert.equal(draft.unclassified, 2);
assert.equal(profitLossFromGroups([]), null);

console.log("Calendar quarters, halves, and years consolidate the monthly trial balance.");
