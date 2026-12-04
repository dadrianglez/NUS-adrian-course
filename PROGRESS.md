# Progress

## Accounting Lah!

- The separate `accounting-lah` application was moved to the Windows Recycle Bin at the user's request. Development returned to the local Bookkeeper checkout.

## Bookkeeper P&L dashboard

- Replaced the dashboard route with a monthly P&L. The existing Bookkeeper backend aggregates PostgreSQL Trial Balance entries by reporting category for the authenticated user's selected company. Unbalanced periods show the exact debit-minus-credit difference. Reports are drafts and show when accounts lack a reporting category.
- Verified net profit, exact decimal discrepancies, unknown-period handling, and company access against temporary PostgreSQL fixtures. The local Demo User has no selected company, so its dashboard displays the company-selection message.
- Creating financial periods, importing or editing their movements, and configuring the reporting category from the UI remain pending.
- Redesigned the dashboard as a General Manager overview (`src/components/public/Dashboard`). It shows year-to-date KPIs against the same months of the prior year, monthly revenue against the prior year, margin trend, cash position, where revenue goes, a monthly scorecard, balance-sheet health against rule-of-thumb guides, and a ranked "needs your attention" list. It reads only the existing endpoints. It falls back to yearly cash figures when `/cash-flow` reports years instead of months, which is what the API process on port 8083 returned on 4 Dec 2026.

## Accounting Lah! branding and company profile

- Branded the current Bookkeeper-based app as Accounting Lah! in the browser, manifest, sign-in screen, and navigation. Kept the upstream attribution and license.
- Replaced the profile landing screen with Company Profile and redirected the former personal profile URL. The profile lists assigned companies and shows the selected company's details. The P&L follows the saved selection. Removed sample company names and unrelated settings links from the account menu.
- Added a local P&L example using the published SIA Group figures from Annex A, page 1 of the 14 May 2026 release (`nr-q4fy2526.pdf`). The local seed preserves the annual and second-half figures and the prior-year comparisons as exact decimals. Verified the values in PostgreSQL and the rendered dashboard.
- Exposed Chart of Accounts in the main navigation, reusing the Bookkeeper accounts storage through a company-scoped master catalog. The `chart_of_accounts` view reads from that storage and an index prevents duplicate master account codes within a company. Verified creation, duplicate rejection, search, editing, and deactivation against PostgreSQL.
- Loaded 48 illustrative accounts for SIA Example based on the public release and the audited consolidated statements (`FS-fy2526.pdf`, printed pages 16 and 18). The example P&L opens automatically for this company. The account codes are illustrative and no monthly SIA movements were created.
- Installed the Accounting Lah! logo in the app and verified the header displays the logo and DEMO SIA without repeating the company name.
- Added a monthly Trial Balance with exact decimal validation, transactional saves, audit history, and read-only protection for closed periods.
- Loaded January–December 2025 as an allocation of SIA's published FY2025/26 income-statement totals. Verified all 12 periods balance and that revenue and consolidated net profit reconcile to the annual report. Published annual account amounts remain available in the Trial Balance page.
- Added seven management ratios with annual SIA comparatives and the monthly performance trend. Cash flow, liquidity, and leverage use published balances. Monthly trends use the 2025 allocation.

## Repository inspection

- Cloned the original frontend (`bf56689970f94bf4900fa5ebe89236946df929f8`) and backend (`a52c1bf196a92f3562dc1662be89e81ab139bebc`) into separate checkouts.
- Identified the frontend shell, dashboard charts, authentication flow, account forms and ledger tables as reuse candidates.
- Identified PostgreSQL migrations, Express authentication and selected-company access checks, user-company roles, accounts and general ledger as backend reuse candidates. Existing account budgets represent a different accounting concept from actual monthly movement.
- Frontend MIT notice is present. Backend declares ISC in its package manifest and the checkout has no standalone license notice. Installed dependency and bundled asset review is pending.

## Original baseline

- Node 24.15.0 and npm 11.12.1 satisfy the upstream requirements.
- Both locked dependency installs succeeded outside the sandbox after initial sandbox failures. Both applications built successfully. The backend suite passed, as did the frontend Chrome suite using upstream API fixtures.
- A dedicated local PostgreSQL 16 container (`nus-bookkeeper-baseline`, port 55432) ran the original backend migrations. The original API issued a JWT for a disposable PostgreSQL-backed account on port 18083 because port 8080 was already occupied. The account and temporary API process were cleaned up. The PostgreSQL container is still available. Browser-to-live-API company selection remains unverified.
- Frontend production dependency audit reported zero findings. The full install reported one critical finding in the broader dependency tree.

## Implementation status

- Local course development is proceeding using the backend's declared ISC license. See [Third-party license review](THIRD_PARTY_LICENSES.md).
- Added and applied the PostgreSQL migration for monthly periods, Trial Balance entries, and financial audit records. Composite foreign keys bind entries and periods to the correct company. Monthly amounts are stored as `numeric(18,2)`, with no opening or closing balance columns.
- Added a backend validation function using integer minor units. Automated checks passed for precision, discrepancies, missing classifications, incomplete rows, and invalid amounts.
- Added `account_mapping`, the P&L classification of each account. Existing reporting categories were copied into it, and account saves keep the mapping aligned. The trial balance and P&L read the classification from this table.
- API and UI wiring, close/reopen enforcement, reports, demo seed, and end-to-end acceptance tests remain pending.
