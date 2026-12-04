-- Mock FY2026 movements for SIA Example.
-- Published annual SGD millions, split evenly across 12 months.
-- Extra cents land on the first months so the year still adds up.
-- Cash (1000) takes the other side so each month balances. This is not SIA's ledger.
-- Re-running replaces the mock entries for this fiscal year.

DO $$
DECLARE
  example_company integer;
  example_ledger integer;
BEGIN
  SELECT id INTO STRICT example_company FROM companies WHERE code = 'SIA-EXAMPLE';

  INSERT INTO general_ledger (
    period_1_month, period_1_status, period_2_month, period_2_status,
    period_3_month, period_3_status, period_4_month, period_4_status,
    period_5_month, period_5_status, period_6_month, period_6_status,
    period_7_month, period_7_status, period_8_month, period_8_status,
    period_9_month, period_9_status, period_10_month, period_10_status,
    period_11_month, period_11_status, period_12_month, period_12_status,
    current_fiscal_year, is_prior_fiscal_year_closed, current_fiscal_year_opened,
    current_bank_balance, "companyId", calendar_year_period_1
  ) VALUES (
    '1', 1, '2', 1, '3', 1, '4', 1, '5', 1, '6', 1,
    '7', 1, '8', 1, '9', 1, '10', 1, '11', 1, '12', 1,
    2026, false, '2026-01-01', 0, example_company, 2026
  )
  ON CONFLICT ("companyId", current_fiscal_year) DO NOTHING;

  SELECT id INTO STRICT example_ledger FROM general_ledger
    WHERE "companyId" = example_company AND current_fiscal_year = 2026;

  INSERT INTO financial_periods (company_id, ledger_id, month)
  SELECT example_company, example_ledger, month FROM generate_series(1, 12) AS month
  ON CONFLICT (company_id, ledger_id, month) DO NOTHING;

  DELETE FROM trial_balance_entries entry
  USING financial_periods period
  WHERE entry.company_id = period.company_id
    AND entry.period_id = period.id
    AND period.company_id = example_company
    AND period.ledger_id = example_ledger;

  INSERT INTO trial_balance_entries (company_id, period_id, account_id, debit, credit, notes)
  WITH lines(code, annual, credit) AS (
    VALUES
      ('4000', 20522.0, true),
      ('5000', 5024.9, false),
      ('6010', 3927.5, false),
      ('6020', 827.1, false),
      ('6030', 504.2, false),
      ('6040', 990.3, false),
      ('6050', 1519.4, false),
      ('6060', 64.5, false),
      ('6070', 4.8, false),
      ('6080', 778.8, false),
      ('6090', 333.0, false),
      ('6100', 51.9, false),
      ('6110', 245.6, false),
      ('6120', 173.5, false),
      ('6130', 1160.6, false),
      ('6400', 2465.6, false),
      ('6410', 75.8, false),
      ('7100', 828.5, false),
      ('7110', 334.5, false),
      ('7120', 289.4, true),
      ('7130', 3.7, false),
      ('7140', 0.1, true),
      ('7160', 84.1, true),
      ('7170', 36.1, true),
      ('8000', 394.5, false)
  ),
  cents AS (
    SELECT code, credit, round(annual * 100)::bigint AS total_cents
    FROM lines
    WHERE annual <> 0
  ),
  split AS (
    SELECT code, credit, month::smallint AS month,
      ((total_cents / 12) + CASE WHEN month <= (total_cents % 12) THEN 1 ELSE 0 END)::numeric / 100 AS amount
    FROM cents
    CROSS JOIN generate_series(1, 12) AS month
  )
  SELECT example_company, period.id, account.id,
    CASE WHEN split.credit THEN 0 ELSE split.amount END,
    CASE WHEN split.credit THEN split.amount ELSE 0 END,
    'Mock split of the published annual amount'
  FROM split
  JOIN accounts account
    ON account.company_id = example_company AND account.code = split.code AND account.fiscal_year IS NULL
  JOIN financial_periods period
    ON period.company_id = example_company AND period.ledger_id = example_ledger AND period.month = split.month
  WHERE split.amount <> 0;

  INSERT INTO trial_balance_entries (company_id, period_id, account_id, debit, credit, notes)
  SELECT example_company, entry.period_id, cash.id,
    CASE WHEN SUM(entry.credit - entry.debit) > 0 THEN SUM(entry.credit - entry.debit) ELSE 0 END,
    CASE WHEN SUM(entry.debit - entry.credit) > 0 THEN SUM(entry.debit - entry.credit) ELSE 0 END,
    'Mock plug so the month balances'
  FROM trial_balance_entries entry
  JOIN financial_periods period
    ON period.company_id = entry.company_id AND period.id = entry.period_id
  JOIN accounts cash
    ON cash.company_id = example_company AND cash.code = '1000' AND cash.fiscal_year IS NULL
  WHERE entry.company_id = example_company AND period.ledger_id = example_ledger
  GROUP BY entry.period_id, cash.id;
END $$;
