-- SIA Group release 02/26, 14 May 2026, Annex A, page 1 (PDF page 8).
-- Public consolidated results for periods ended 31 March. No monthly allocations or ledger entries.
INSERT INTO published_results_demo
  (example, line_no, label, current_year, prior_year, current_half, prior_half, unit)
VALUES
  ('sia', 1, 'Total revenue', 20522.0, 19539.8, 10846.8, 10042.4, 'SGD million'),
  ('sia', 2, 'Total expenditure', 18147.5, 17830.7, 9275.2, 9128.9, 'SGD million'),
  ('sia', 3, 'Operating profit', 2374.5, 1709.1, 1571.6, 913.5, 'SGD million'),
  ('sia', 4, 'Non-operating items', -757.0, 1255.7, -380.1, 1120.3, 'SGD million'),
  ('sia', 5, 'Profit before taxation', 1617.5, 2964.8, 1191.5, 2033.8, 'SGD million'),
  ('sia', 6, 'Profit attributable to owners', 1184.0, 2778.0, 945.5, 2036.0, 'SGD million'),
  ('sia', 7, 'EBITDA', 4493.4, 5741.3, 2638.2, 3452.9, 'SGD million'),
  ('sia', 8, 'EBITDA margin', 21.9, 29.4, 24.3, 34.4, '%')
ON CONFLICT (example, line_no) DO UPDATE SET label = EXCLUDED.label,
  current_year = EXCLUDED.current_year, prior_year = EXCLUDED.prior_year,
  current_half = EXCLUDED.current_half, prior_half = EXCLUDED.prior_half, unit = EXCLUDED.unit;
