# Financial Management System V1

This workspace contains the original Bookkeeper checkouts and the implementation plan for the SME financial management application. The V1 financial workflows remain pending.

## Run the original applications

Use Node.js 24.11 or later and npm. Start a dedicated PostgreSQL database named `bookkeeper_seed`. Set `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, and `PGDATABASE` before starting the backend. Copy the backend's `.env.example` to `.env`, use a private random `SECRET`, and set `PORT=8080` for the original frontend’s development configuration.

In `bookkeeper-backend`, run `npm ci` and `npm start`. Startup applies the original PostgreSQL migrations. The upstream README documents the initial administrator requirement. In another terminal, run `npm ci --legacy-peer-deps` and `npm start` in `bookkeeper`, then open `http://127.0.0.1:5173`.

Run `npm test` in `bookkeeper-backend` for the upstream API tests. Run `npm run build` and `npm test` in `bookkeeper` for the upstream browser suite, which requires Chrome and uses API fixtures.

- [Implementation plan](IMPLEMENTATION_PLAN.md)
- [Progress and blockers](PROGRESS.md)
- [Third-party license review](THIRD_PARTY_LICENSES.md)
