-- Illustrative account codes based on items named in the public SIA Group release.
-- The catalog contains no balances and does not represent SIA's internal ledger.
DO $$
DECLARE
  example_org integer;
  example_company integer;
  example_role integer;
  demo_user integer;
BEGIN
  INSERT INTO organizations (name, description)
    VALUES ('SIA Example', 'Illustrative catalog based on published Singapore Airlines Group results')
    ON CONFLICT (name) DO NOTHING;
  SELECT id INTO STRICT example_org FROM organizations WHERE name = 'SIA Example';

  INSERT INTO companies (name, code, country, "organizationId")
    VALUES ('SIA Example', 'SIA-EXAMPLE', 'Singapore', example_org)
    ON CONFLICT (code) DO NOTHING;
  SELECT id INTO STRICT example_company FROM companies
    WHERE code = 'SIA-EXAMPLE' AND "organizationId" = example_org;

  INSERT INTO roles (name, "organizationId", p_general_ledger)
    VALUES ('SIA Example Editor', example_org, ARRAY['read', 'write'])
    ON CONFLICT (name, "organizationId") DO NOTHING;
  SELECT id INTO STRICT example_role FROM roles WHERE name = 'SIA Example Editor' AND "organizationId" = example_org;

  SELECT id INTO STRICT demo_user FROM users WHERE username = 'nus-demo-3f0cae';
  INSERT INTO users_companies ("usersId", "companiesId") VALUES (demo_user, example_company) ON CONFLICT DO NOTHING;
  INSERT INTO users_organizations ("usersId", "organizationsId") VALUES (demo_user, example_org) ON CONFLICT DO NOTHING;
  INSERT INTO user_company_roles (role_id, company_id, user_id)
    VALUES (example_role, example_company, demo_user) ON CONFLICT DO NOTHING;
  UPDATE users SET last_company_selected = example_company WHERE id = demo_user;

  -- reporting_category is copied into account_mapping by accounts_sync_mapping.
  INSERT INTO accounts (company_id, code, description, type, reporting_category)
  SELECT example_company, item.* FROM (VALUES
    ('1000', 'Cash and bank balances', 'a', 'cash'),
    ('1100', 'Fixed deposits', 'a', 'cash'),
    ('1200', 'Trade debtors', 'a', 'current_asset'),
    ('1210', 'Deposits and other debtors', 'a', 'current_asset'),
    ('1250', 'Inventories', 'a', 'current_asset'),
    ('1300', 'Prepayments', 'a', 'current_asset'),
    ('1400', 'Property, plant and equipment', 'a', 'noncurrent_asset'),
    ('1410', 'Right-of-use assets', 'a', 'noncurrent_asset'),
    ('1500', 'Intangible assets', 'a', 'noncurrent_asset'),
    ('1600', 'Long-term investments', 'a', 'noncurrent_asset'),
    ('2100', 'Borrowings', 'l', 'debt'),
    ('2200', 'Lease liabilities', 'l', 'debt'),
    ('2210', 'Trade and other creditors', 'l', 'current_liability'),
    ('2220', 'Sales in advance of carriage', 'l', 'current_liability'),
    ('2230', 'Deferred revenue', 'l', 'current_liability'),
    ('2300', 'Current tax payable', 'l', 'current_liability'),
    ('2310', 'Deferred taxation', 'l', 'current_liability'),
    ('2400', 'Provisions', 'l', 'current_liability'),
    ('2450', 'Defined benefit plans', 'l', 'current_liability'),
    ('4000', 'Passenger flown revenue', 'i', 'revenue'),
    ('4100', 'Cargo flown revenue', 'i', 'revenue'),
    ('5000', 'Fuel cost before hedging', 'e', 'cogs'),
    ('5100', 'Fuel hedging gain or loss', 'e', 'cogs'),
    ('6000', 'Non-fuel expenditure', 'e', 'operating'),
    ('6010', 'Staff costs', 'e', 'operating'),
    ('6020', 'Aircraft maintenance and overhaul costs', 'e', 'cogs'),
    ('6030', 'Commission and incentives', 'e', 'operating'),
    ('6040', 'Landing, parking and overflying charges', 'e', 'cogs'),
    ('6050', 'Handling charges', 'e', 'cogs'),
    ('6060', 'Emission charges', 'e', 'cogs'),
    ('6070', 'Rentals on leased aircraft and engines', 'e', 'cogs'),
    ('6080', 'Inflight meals', 'e', 'cogs'),
    ('6090', 'Advertising and sales costs', 'e', 'operating'),
    ('6100', 'Company accommodation and utilities', 'e', 'operating'),
    ('6110', 'Other passenger costs', 'e', 'cogs'),
    ('6120', 'Crew expenses', 'e', 'cogs'),
    ('6130', 'Other operating expenses', 'e', 'operating'),
    ('6400', 'Depreciation', 'e', 'depreciation'),
    ('6410', 'Amortisation of intangible assets', 'e', 'depreciation'),
    ('7100', 'Share of results of associated companies', 'i', 'financial'),
    ('7110', 'Finance charges', 'e', 'financial'),
    ('7120', 'Interest income', 'i', 'financial'),
    ('7130', 'Loss on disposal of aircraft, spares and spare engines', 'e', 'financial'),
    ('7140', 'Dividends from long-term investments', 'i', 'financial'),
    ('7150', 'Gain on disposal of an associated company', 'i', 'financial'),
    ('7160', 'Other non-operating items', 'i', 'financial'),
    ('7170', 'Share of profits of joint venture companies', 'i', 'financial'),
    ('8000', 'Taxation', 'e', 'tax')
  ) AS item(code, description, type, category)
  ON CONFLICT DO NOTHING;
END $$;
