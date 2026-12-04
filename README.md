# Accounting Lah!

Financial reporting for SMEs, built on the open-source Flatlogic Bookkeeper frontend (MIT) and backend (ISC).

| Folder | What it is |
| --- | --- |
| `bookkeeper/` | React + Vite frontend |
| `bookkeeper-backend/` | Express + TypeORM API on PostgreSQL |

Screens: Dashboard, Company Profile, Chart of Accounts, Trial Balance, P&L, Cash Flow, Ratios, and Users (admins only).

## Run locally

Requires Node.js 24.11+ and PostgreSQL 16.

1. Start PostgreSQL. `docker compose up -d` in `bookkeeper-backend` starts one with the defaults from `.env.example`.
2. Backend: in `bookkeeper-backend`, copy `.env.example` to `.env` and set a random `SECRET`. Then run `npm ci` and `npm start`. Migrations run on startup. The API listens on port 8083.
3. Optional demo data: `psql -f seeds/demo-fictional.sql` (fictional café chain). The SIA files in `seeds/` load the published SIA Group example.
4. Frontend: in `bookkeeper`, copy `.env.example` to `.env`, then run `npm ci --legacy-peer-deps` and `npm start`. Open http://127.0.0.1:5173.

## Tests

- Backend: `npm test` in `bookkeeper-backend`.
- Frontend: `npm run build` and `npm test` in `bookkeeper`. The browser test needs Chrome and uses mocked API responses.

- [Implementation plan](IMPLEMENTATION_PLAN.md)
- [Progress](PROGRESS.md)
- [Third-party licenses](THIRD_PARTY_LICENSES.md)
