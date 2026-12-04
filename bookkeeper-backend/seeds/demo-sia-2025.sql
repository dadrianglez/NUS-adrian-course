BEGIN;

-- Published annual management metrics, in SGD millions. Never stored as monthly balances.
INSERT INTO published_results_demo (example, line_no, label, current_year, prior_year, unit)
VALUES ('sia-ratios', 1, 'Operating cash flow', 5103.0, 4707.7, 'SGD million'),
       ('sia-ratios', 2, 'Capital expenditure', 2628.5, 1768.0, 'SGD million'),
       ('sia-ratios', 3, 'Total debt', 10644.7, 12914.3, 'SGD million'),
       ('sia-ratios', 4, 'Cash and bank balances', 7931.2, 8257.1, 'SGD million'),
       ('sia-ratios', 5, 'Current assets', 13441.0, 11396.0, 'SGD million'),
       ('sia-ratios', 6, 'Current liabilities', 13890.1, 13955.1, 'SGD million'),
       ('sia-ratios', 7, 'Capital employed (total assets less current liabilities)', 29522.6, 29131.7, 'SGD million')
ON CONFLICT (example, line_no) DO UPDATE SET current_year=EXCLUDED.current_year, prior_year=EXCLUDED.prior_year;

DO $$
DECLARE
  company integer;
  ledger integer;
  cash_account integer;
BEGIN
  SELECT id INTO STRICT company FROM companies WHERE code = 'SIA-EXAMPLE';
  SELECT id INTO STRICT cash_account FROM chart_of_accounts WHERE company_id = company AND code = '1000';
  INSERT INTO accounts (company_id,code,description,type,reporting_category)
    VALUES (company,'4900','Consolidated revenue','i','revenue') ON CONFLICT DO NOTHING;

  INSERT INTO general_ledger ("companyId",current_fiscal_year,calendar_year_period_1,current_fiscal_year_opened,
    is_prior_fiscal_year_closed,current_bank_balance,
    period_1_month,period_1_status,period_2_month,period_2_status,period_3_month,period_3_status,
    period_4_month,period_4_status,period_5_month,period_5_status,period_6_month,period_6_status,
    period_7_month,period_7_status,period_8_month,period_8_status,period_9_month,period_9_status,
    period_10_month,period_10_status,period_11_month,period_11_status,period_12_month,period_12_status)
  VALUES (company,2025,2025,'2025-01-01',false,0,
    '1',1,'2',1,'3',1,'4',1,'5',1,'6',1,'7',1,'8',1,'9',1,'10',1,'11',1,'12',1)
  ON CONFLICT ("companyId",current_fiscal_year) DO NOTHING;
  SELECT id INTO STRICT ledger FROM general_ledger WHERE "companyId"=company AND current_fiscal_year=2025;

  IF EXISTS (SELECT 1 FROM financial_periods p JOIN trial_balance_entries t ON t.period_id=p.id AND t.company_id=p.company_id
      WHERE p.company_id=company AND p.ledger_id=ledger AND t.notes <> 'Annual allocation')
    OR EXISTS (SELECT 1 FROM financial_periods p WHERE p.company_id=company AND p.ledger_id=ledger AND p.closed_at IS NOT NULL)
  THEN RAISE EXCEPTION '2025 contains user-entered or closed periods'; END IF;

  INSERT INTO financial_periods (company_id,ledger_id,month)
    SELECT company,ledger,month FROM generate_series(1,12) AS month ON CONFLICT DO NOTHING;

  WITH annual AS (
    SELECT line_no::text AS code,
      (current_year * 1000000 * CASE WHEN line_no BETWEEN 5000 AND 6999 THEN -1 ELSE 1 END)::bigint AS amount
    FROM published_results_demo WHERE example='sia-annual-accounts'
    UNION ALL
    SELECT '4900', (current_year * 1000000)::bigint FROM published_results_demo WHERE example='sia' AND line_no=1
  ), weighted AS (
    SELECT annual.*, p.id AS period, p.month, 75 + (get_byte(decode(md5(code || ':' || p.month),'hex'),0) % 51) AS weight
    FROM annual CROSS JOIN financial_periods p WHERE p.company_id=company AND p.ledger_id=ledger
  ), partial AS (
    SELECT *, trunc(amount::numeric * weight / SUM(weight) OVER (PARTITION BY code)) AS portion FROM weighted
  ), allocated AS (
    SELECT code,period,CASE WHEN month=12 THEN amount-SUM(CASE WHEN month<>12 THEN portion ELSE 0 END) OVER (PARTITION BY code)
      ELSE portion END AS net_credit FROM partial
  ), journal AS (
    SELECT a.id AS account_id,s.period,s.net_credit FROM allocated s
    JOIN chart_of_accounts a ON a.company_id=company AND a.code=s.code
    UNION ALL
    SELECT cash_account,period,-SUM(net_credit) FROM allocated GROUP BY period
  )
  INSERT INTO trial_balance_entries (company_id,period_id,account_id,debit,credit,notes)
  SELECT company,p.id,a.id,GREATEST(-COALESCE(j.net_credit,0),0),GREATEST(COALESCE(j.net_credit,0),0),'Annual allocation'
  FROM financial_periods p CROSS JOIN accounts a
  LEFT JOIN journal j ON j.account_id=a.id AND j.period=p.id
  WHERE p.company_id=company AND p.ledger_id=ledger AND a.company_id=company AND a.fiscal_year IS NULL AND a.status=1
  ON CONFLICT (company_id,period_id,account_id) DO UPDATE SET debit=EXCLUDED.debit,credit=EXCLUDED.credit,notes=EXCLUDED.notes;
END $$;

COMMIT;
