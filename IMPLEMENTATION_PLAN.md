# Financial Management System V1

1. Pin both Bookkeeper revisions, verify the SPDX declarations and retained notices, and inventory the licenses of installed dependencies and bundled assets.
2. Install the locked dependencies. Build and test both original applications, start PostgreSQL, apply the original migrations, and verify real login and company selection.
3. Extend Bookkeeper’s Express and TypeORM application. Reuse companies as financial tenants, existing users and company memberships for identity, existing accounts for the chart, and the general ledger for financial years. Add organization-scoped constraints, monthly periods, movement entries, report classifications, and audit records where required.
4. Reuse the React shell and ledger forms. Add hierarchical account editing and a monthly grid with Excel paste, CSV/XLSX import and export, previous movements, and transactional batch saves.
5. Validate exact decimal totals, completion, and classification. Serialize saves, closing, and reopening against the same period. Record changes with actor and timestamp and preserve the closed report’s classifications.
6. Build monthly, quarterly, annual and YTD P&Ls with account drill-down, comparisons and exports. Require every contributing month to be closed for an approved report.
7. Connect the existing dashboard and charts to report totals. Enforce administrator, editor and viewer access across financial APIs and review legacy routes for tenant access. Update the sidebar.
8. Seed a development-only SME and three roles, run automated calculation and authorization tests and a live PostgreSQL acceptance test, then document setup, environment variables, APIs, licenses and limitations.
