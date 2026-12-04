-- FS-fy2526.pdf, printed page 16. SGD millions, expense amounts in positive presentation.
-- Account codes are illustrative. Monthly demo movements are a flat split in demo-sia-monthly.sql.
INSERT INTO published_results_demo (example, line_no, label, current_year, prior_year, unit)
SELECT 'sia-annual-accounts', code, label, current_year, prior_year, 'SGD million'
FROM (VALUES
  (5000, 'Fuel costs', 5024.9, 5385.5),
  (6010, 'Staff costs', 3927.5, 3764.5),
  (6020, 'Aircraft maintenance and overhaul costs', 827.1, 643.5),
  (6030, 'Commission and incentives', 504.2, 505.1),
  (6040, 'Landing, parking and overflying charges', 990.3, 909.1),
  (6050, 'Handling charges', 1519.4, 1390.4),
  (6060, 'Emission charges', 64.5, 45.3),
  (6070, 'Rentals on leased aircraft and engines', 4.8, 2.0),
  (6080, 'Inflight meals', 778.8, 741.5),
  (6090, 'Advertising and sales costs', 333.0, 325.4),
  (6100, 'Company accommodation and utilities', 51.9, 50.7),
  (6110, 'Other passenger costs', 245.6, 240.6),
  (6120, 'Crew expenses', 173.5, 164.3),
  (6130, 'Other operating expenses', 1160.6, 1281.8),
  (6400, 'Depreciation', 2465.6, 2308.2),
  (6410, 'Amortisation of intangible assets', 75.8, 72.8),
  (7100, 'Share of results of associated companies', -828.5, 17.1),
  (7110, 'Finance charges', -334.5, -395.5),
  (7120, 'Interest income', 289.4, 492.0),
  (7130, 'Loss on disposal of aircraft, spares and spare engines', -3.7, -13.6),
  (7140, 'Dividends from long-term investments', 0.1, 2.1),
  (7150, 'Gain on disposal of an associated company', 0.0, 1097.9),
  (7160, 'Other non-operating items', 84.1, 15.6),
  (7170, 'Share of profits of joint venture companies', 36.1, 40.1),
  (8000, 'Taxation', -394.5, -152.6)
) AS detail(code, label, current_year, prior_year)
ON CONFLICT (example, line_no) DO UPDATE SET label = EXCLUDED.label,
  current_year = EXCLUDED.current_year, prior_year = EXCLUDED.prior_year;
