// Generates seeds/demo-fictional.sql: a completely made-up café chain used only to exercise the app.
// Nothing here is real data. Run: node demo-fictional-generate.js && psql ... -f seeds/demo-fictional.sql
// Deterministic: the same seed always produces the same SQL.
const fs = require("node:fs");
const path = require("node:path");

let seed = 20240101;
function rand() { // mulberry32
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const noise = (pct) => 1 + (rand() * 2 - 1) * pct;
const cents = (n) => Math.round(n * 100);

const ACCOUNTS = [
  ["1000", "Cash at bank - DBS current account", "a", "cash"],
  ["1010", "Petty cash (outlets)", "a", "cash"],
  ["1100", "Fixed deposit", "a", "cash"],
  ["1200", "Trade receivables (catering)", "a", "current_asset"],
  ["1250", "Inventory - coffee beans & ingredients", "a", "current_asset"],
  ["1300", "Prepayments & rental deposits", "a", "current_asset"],
  ["1400", "Kitchen & coffee equipment", "a", "noncurrent_asset"],
  ["1410", "Outlet renovations", "a", "noncurrent_asset"],
  ["1490", "Accumulated depreciation", "a", "noncurrent_asset"],
  ["2100", "Bank term loan", "l", "debt"],
  ["2210", "Trade payables", "l", "current_liability"],
  ["2220", "Accrued expenses", "l", "current_liability"],
  ["2230", "GST payable", "l", "current_liability"],
  ["2240", "CPF payable", "l", "current_liability"],
  ["2300", "Income tax payable", "l", "current_liability"],
  ["3000", "Share capital", "l", "equity"],
  ["3100", "Dividends paid", "l", "equity"],
  ["4000", "Dine-in sales", "i", "revenue"],
  ["4010", "Takeaway & delivery sales", "i", "revenue"],
  ["4020", "Catering & events", "i", "revenue"],
  ["4030", "Retail beans & merchandise", "i", "revenue"],
  ["5000", "Food & beverage ingredients", "e", "cogs"],
  ["5010", "Packaging & disposables", "e", "cogs"],
  ["5020", "Delivery platform commissions", "e", "cogs"],
  ["6000", "Salaries & wages", "e", "operating"],
  ["6010", "CPF employer contributions", "e", "operating"],
  ["6020", "Outlet rental", "e", "operating"],
  ["6030", "Utilities", "e", "operating"],
  ["6040", "Marketing & promotions", "e", "operating"],
  ["6050", "Repairs & maintenance", "e", "operating"],
  ["6060", "Insurance", "e", "operating"],
  ["6070", "Professional fees", "e", "operating"],
  ["6080", "Card & bank charges", "e", "operating"],
  ["6090", "IT & POS subscriptions", "e", "operating"],
  ["6100", "Cleaning & hygiene", "e", "operating"],
  ["6400", "Depreciation - equipment", "e", "depreciation"],
  ["6410", "Depreciation - renovations", "e", "depreciation"],
  ["7000", "Interest income", "i", "financial"],
  ["7100", "Interest expense", "e", "financial"],
  ["8000", "Income tax expense", "e", "tax"],
];

const SEASON = [0.95, 0.9, 1.0, 0.98, 1.02, 1.0, 1.01, 1.0, 0.97, 1.03, 1.06, 1.15];
const OUTLETS = [ // opening month index (0 = Jan 2024)
  { name: "Tiong Bahru", opens: 0 },
  { name: "Tanjong Pagar", opens: 0 },
  { name: "Holland Village", opens: 0 },
  { name: "Tampines", opens: 18, capex: [130000, 95000] }, // Jul 2025
  { name: "Jurong East", opens: 27, capex: [140000, 105000] }, // Apr 2026
];
const RAMP = [0.6, 0.8, 0.95];
const MONTHS = [];
for (let y = 2024; y <= 2026; y++) for (let m = 1; m <= 12; m++) if (!(y === 2026 && m === 12)) MONTHS.push({ y, m });

const out = []; // { y, m, lines: Map(code -> net credit cents), notes: Map(code -> text) }
let prev = { catering: 0, payables: 0, accrued: 0, cpf: 0, inventory: 0 };
let gstQuarter = 0, gstPending = 0, taxYear = { 2024: 0, 2025: 0, 2026: 0 }, loan = 0;
let equipment = 0, renovation = 0, fdBalance = 0;

MONTHS.forEach(({ y, m }, i) => {
  const L = new Map();
  const N = new Map();
  const post = (code, netCredit) => L.set(code, (L.get(code) ?? 0) + cents(netCredit));
  const note = (code, text) => N.set(code, text);

  // Opening funding and fit-out, Jan 2024.
  if (i === 0) {
    post("3000", 600000); note("3000", "Founders' paid-up capital");
    post("2100", 400000); loan += 400000; note("2100", "5-year term loan drawdown");
    post("1400", -280000); equipment += 280000; note("1400", "Fit-out: 3 launch outlets");
    post("1410", -420000); renovation += 420000; note("1410", "Fit-out: 3 launch outlets");
    post("1300", -54000); note("1300", "Rental deposits, 3 outlets");
  }
  for (const o of OUTLETS) if (o.capex && i === o.opens - 1) {
    post("1400", -o.capex[0]); equipment += o.capex[0]; note("1400", `Fit-out: ${o.name} outlet`);
    post("1410", -o.capex[1]); renovation += o.capex[1]; note("1410", `Fit-out: ${o.name} outlet`);
    post("1300", -18000); note("1300", `Rental deposit: ${o.name}`);
  }

  // Revenue.
  const growth = Math.pow(1.006, i);
  let units = 0;
  for (const o of OUTLETS) if (i >= o.opens) units += RAMP[i - o.opens] ?? 1;
  const openOutlets = OUTLETS.filter(o => i >= o.opens).length;
  const base = 112000 * units * growth * SEASON[m - 1];
  const dine = base * 0.58 * noise(0.04);
  const delivery = base * 0.30 * noise(0.06);
  const catering = base * 0.07 * noise(0.25) * (m === 12 ? 1.8 : 1);
  const retail = base * 0.05 * noise(0.1) * (m === 12 ? 1.6 : 1);
  post("4000", dine); post("4010", delivery); post("4020", catering); post("4030", retail);
  const revenue = dine + delivery + catering + retail;
  if (m === 12) note("4020", "Year-end corporate parties");

  // Cost of sales.
  const ingredients = (dine + delivery + catering) * 0.27 * noise(0.03) + retail * 0.45;
  const packaging = (delivery * 0.07 + dine * 0.01) * noise(0.05);
  const commissions = delivery * 0.6 * 0.30 * noise(0.03); // 60% of delivery goes via platforms
  post("5000", -ingredients); post("5010", -packaging); post("5020", -commissions);

  // Operating expenses.
  const wages = (21500 * openOutlets + 12000) * Math.pow(1.003, i) * noise(0.02) * (m === 12 ? 1.08 : 1);
  if (m === 12) note("6000", "Includes year-end bonus accrual");
  const cpf = wages * 0.13;
  const rent = 14500 * openOutlets * (y === 2026 ? 1.04 : 1);
  const utilities = 2700 * openOutlets * noise(0.08) * ([4, 5, 6].includes(m) ? 1.1 : 1);
  const marketing = revenue * 0.028 * noise(0.2) + (OUTLETS.some(o => o.opens === i) ? 9000 : 0);
  if (OUTLETS.some(o => o.opens === i)) note("6040", `Launch campaign: ${OUTLETS.find(o => o.opens === i).name}`);
  let repairs = 900 * openOutlets * noise(0.5);
  if (y === 2025 && m === 8) { repairs += 18500; note("6050", "Espresso machine overhaul (2 outlets)"); }
  const insurance = 1450 + 180 * openOutlets;
  const professional = m === 3 || m === 4 ? 9500 : 2200; // audit season
  if (m === 3 || m === 4) note("6070", "Annual audit & tax filing");
  const cardFees = revenue * 0.7 * 0.016;
  const it = 650 + 240 * openOutlets;
  const cleaning = 950 * openOutlets * noise(0.05);
  post("6000", -wages); post("6010", -cpf); post("6020", -rent); post("6030", -utilities);
  post("6040", -marketing); post("6050", -repairs); post("6060", -insurance); post("6070", -professional);
  post("6080", -cardFees); post("6090", -it); post("6100", -cleaning);

  // Depreciation (equipment and renovation 5 yrs).
  const depEq = equipment / 60, depReno = renovation / 60;
  post("6400", -depEq); post("6410", -depReno); post("1490", depEq + depReno);

  // Finance.
  const interest = loan * 0.055 / 12;
  post("7100", -interest);
  const interestIncome = fdBalance * 0.031 / 12;
  post("7000", interestIncome);
  if (i > 0) { const repay = 400000 / 60; post("2100", -repay); loan -= repay; }
  if (y === 2025 && m === 6) { post("1100", -200000); post("1000", 200000); fdBalance += 200000; note("1100", "Placed 12-month fixed deposit"); }

  // Income tax: accrue 17% on monthly profit before tax.
  const pbt = [...L].filter(([c]) => c >= "4000").reduce((s, [, v]) => s + v, 0) / 100;
  const tax = Math.max(0, pbt * 0.17);
  post("8000", -tax); post("2300", tax); taxYear[y] += tax;
  if (m === 11 && taxYear[y - 1]) { post("2300", -taxYear[y - 1]); note("2300", `Paid YA${y} income tax`); }

  // Working capital.
  const inventoryLevel = ingredients * 0.45;
  post("1250", -(inventoryLevel - prev.inventory));
  post("1200", -(catering - prev.catering)); // catering collected next month
  post("2210", ingredients + packaging - prev.payables); // suppliers paid 30 days
  post("2220", utilities + professional * 0.5 - prev.accrued);
  post("2240", cpf * 2.1 - prev.cpf); // employer + employee share, paid next month
  prev = { inventory: inventoryLevel, catering, payables: ingredients + packaging, accrued: utilities + professional * 0.5, cpf: cpf * 2.1 };
  const gst = revenue * 0.09 * 0.55;
  post("2230", gst); gstQuarter += gst;
  if ([1, 4, 7, 10].includes(m) && gstPending) { post("2230", -gstPending); note("2230", "Quarterly GST filing"); }
  if ([3, 6, 9, 12].includes(m)) { gstPending = gstQuarter; gstQuarter = 0; }

  // Dividend.
  if (y === 2025 && m === 5) { post("3100", -120000); note("3100", "Final dividend FY2024"); }
  if (y === 2026 && m === 5) { post("3100", -180000); note("3100", "Final dividend FY2025"); }

  // Petty cash top-up wobble, then bank balances the month.
  post("1010", (i % 3 === 0 ? -1 : 1) * 400);
  let sum = 0; for (const v of L.values()) sum += v;
  L.set("1000", (L.get("1000") ?? 0) - sum);
  out.push({ y, m, L, N });
});

// Sanity checks.
let bank = 0;
for (const { y, m, L } of out) {
  let s = 0; for (const v of L.values()) s += v;
  if (s !== 0) throw new Error(`Unbalanced ${y}-${m}: ${s}`);
  bank -= L.get("1000");
  if (bank < 0) throw new Error(`Negative bank at ${y}-${m}: ${bank / 100}`);
}
for (const yr of [2024, 2025, 2026]) {
  const rows = out.filter(r => r.y === yr);
  const sumOf = (pred) => rows.reduce((s, r) => s + [...r.L].filter(([c]) => pred(c)).reduce((a, [, v]) => a + v, 0), 0) / 100;
  console.log(yr, "revenue", sumOf(c => c >= "4000" && c < "5000").toFixed(0),
    "net profit", sumOf(c => c >= "4000").toFixed(0));
}
console.log("closing bank", (bank / 100).toFixed(2));

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const amt = (c) => (Math.abs(c) / 100).toFixed(2);
let sql = `-- FICTIONAL DEMO DATA. Kopi Kaki Demo Pte Ltd does not exist; every figure is invented.
-- Generated by demo-fictional-generate.js. Re-running replaces this company's demo data.
-- Jan 2024 - Nov 2026 monthly trial balances; 2024 and 2025 are closed periods; Dec 2026 is left empty to try data entry.
BEGIN;
DO $$
DECLARE
  org integer; company integer; role integer; demo_user integer; ledger integer; period integer;
BEGIN
  SELECT id INTO STRICT demo_user FROM users WHERE username = 'nus-demo-3f0cae';

  INSERT INTO organizations (name, description)
    VALUES ('Kopi Kaki Demo', 'Fictional café chain for testing Accounting Lah!') ON CONFLICT (name) DO NOTHING;
  SELECT id INTO STRICT org FROM organizations WHERE name = 'Kopi Kaki Demo';
  INSERT INTO companies (name, code, country, license_number, "organizationId")
    VALUES ('Kopi Kaki Demo Pte Ltd', 'KOPI-DEMO', 'Singapore', 'UEN 000000000X (fictional)', org) ON CONFLICT (code) DO NOTHING;
  SELECT id INTO STRICT company FROM companies WHERE code = 'KOPI-DEMO';
  INSERT INTO roles (name, "organizationId", p_general_ledger)
    VALUES ('Kopi Kaki Editor', org, ARRAY['read','write']) ON CONFLICT (name, "organizationId") DO NOTHING;
  SELECT id INTO STRICT role FROM roles WHERE name = 'Kopi Kaki Editor' AND "organizationId" = org;
  INSERT INTO users_companies ("usersId", "companiesId") VALUES (demo_user, company) ON CONFLICT DO NOTHING;
  INSERT INTO users_organizations ("usersId", "organizationsId") VALUES (demo_user, org) ON CONFLICT DO NOTHING;
  INSERT INTO user_company_roles (role_id, company_id, user_id) VALUES (role, company, demo_user) ON CONFLICT DO NOTHING;
  UPDATE users SET last_company_selected = company WHERE id = demo_user;

  DELETE FROM trial_balance_entries WHERE company_id = company;
  DELETE FROM financial_periods WHERE company_id = company;
  DELETE FROM general_ledger WHERE "companyId" = company;

  INSERT INTO accounts (company_id, code, description, type, reporting_category)
  SELECT company, a.* FROM (VALUES
${ACCOUNTS.map(a => `    (${a.map(q).join(", ")})`).join(",\n")}
  ) AS a(code, description, type, category)
  ON CONFLICT DO NOTHING;
`;
for (const y of [2024, 2025, 2026]) {
  sql += `
  INSERT INTO general_ledger ("companyId",current_fiscal_year,calendar_year_period_1,current_fiscal_year_opened,
    is_prior_fiscal_year_closed,current_bank_balance,
    period_1_month,period_1_status,period_2_month,period_2_status,period_3_month,period_3_status,
    period_4_month,period_4_status,period_5_month,period_5_status,period_6_month,period_6_status,
    period_7_month,period_7_status,period_8_month,period_8_status,period_9_month,period_9_status,
    period_10_month,period_10_status,period_11_month,period_11_status,period_12_month,period_12_status)
  VALUES (company,${y},${y},'${y}-01-01',${y < 2026},0,'1',1,'2',1,'3',1,'4',1,'5',1,'6',1,'7',1,'8',1,'9',1,'10',1,'11',1,'12',1)
  RETURNING id INTO ledger;
`;
  for (const r of out.filter(r => r.y === y)) {
    const closed = y < 2026 ? "now(), demo_user" : "NULL, NULL";
    sql += `  INSERT INTO financial_periods (company_id, ledger_id, month, closed_at, closed_by) VALUES (company, ledger, ${r.m}, ${closed}) RETURNING id INTO period;
  INSERT INTO trial_balance_entries (company_id, period_id, account_id, debit, credit, notes)
  SELECT company, period, a.id, v.debit, v.credit, v.notes FROM (VALUES
${ACCOUNTS.map(([code]) => {
      const c = r.L.get(code) ?? 0;
      return `    (${q(code)}, ${c < 0 ? amt(c) : "0.00"}, ${c > 0 ? amt(c) : "0.00"}, ${q(r.N.get(code) ?? "")})`;
    }).join(",\n")}
  ) AS v(code, debit, credit, notes)
  JOIN accounts a ON a.company_id = company AND a.fiscal_year IS NULL AND a.code = v.code;
`;
  }
}
sql += `END $$;
COMMIT;
`;
fs.writeFileSync(path.join(__dirname, "demo-fictional.sql"), sql);
console.log("wrote seeds/demo-fictional.sql");
