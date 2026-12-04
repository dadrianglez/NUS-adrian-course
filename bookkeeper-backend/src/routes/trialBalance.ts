import { Application, Request, Response } from "express";
import { EntityManager } from "typeorm";
import { BASE_ROLES } from "../constants";
import requireAssignedCompany from "../middleware/selectedCompany";
import authenticate from "../middleware/validators/auth";
import GeneralLedger from "../models/GeneralLedger";
import Users from "../models/Users";
import { getRepository } from "../services/db";
import { decimalAmount, minorUnits, validateTrialBalance } from "../services/financialValidation";
import { annualFigures, loadCategoryNets } from "../services/statements";

interface BalanceRow {
  id: number;
  code: string;
  name: string;
  type: string | null;
  category: string | null;
  debit: string | null;
  credit: string | null;
  net: string | null;
  notes: string | null;
  editable: boolean;
}

async function loadBalance(db: EntityManager, company: number, year: number, month: number) {
  const [period] = await db.query(`SELECT p.id, p.closed_at FROM financial_periods p
    JOIN general_ledger l ON l.id = p.ledger_id AND l."companyId" = p.company_id
    WHERE p.company_id = $1 AND l.current_fiscal_year = $2 AND p.month = $3`, [company, year, month]);
  const rows: BalanceRow[] = await db.query(`SELECT a.id, a.code, a.description AS name, a.type,
      m.category, e.debit::text, e.credit::text, (e.debit-e.credit)::text AS net, e.notes,
      (a.fiscal_year IS NULL AND a.status = 1) AS editable
    FROM accounts a
    LEFT JOIN account_mapping m ON m.company_id = a.company_id AND m.account_id = a.id
    LEFT JOIN trial_balance_entries e
      ON e.company_id = a.company_id AND e.account_id = a.id AND e.period_id = $2
    WHERE a.company_id = $1 AND ((a.fiscal_year IS NULL AND a.status = 1) OR e.account_id IS NOT NULL)
    ORDER BY a.code, a.id`, [company, period?.id ?? null]);
  const totals = validateTrialBalance(rows.map(row => ({
    classified: row.category !== null,
    movement: row.debit === null || row.credit === null ? undefined : { debit: row.debit, credit: row.credit },
  })));
  return { period, rows, totals: { ...totals, status: period?.closed_at ? "Closed" : totals.status } };
}

function readPeriod(req: Request, res: Response) {
  const year = req.query.year;
  const month = req.query.month;
  if (typeof year !== "string" || !/^[1-9]\d{3}$/.test(year) ||
    typeof month !== "string" || !/^(?:[1-9]|1[0-2])$/.test(month)) {
    res.status(400).json({ message: "Choose a valid financial year and month." });
    return null;
  }
  return { year: Number(year), month: Number(month) };
}

export default function registerTrialBalance(app: Application) {
  app.use("/api/trial-balance", authenticate([]), requireAssignedCompany);
  app.get("/api/trial-balance/ratios", async (req, res, next) => {
    try {
      const company = (req.user as Users).lastCompanySelected.id;
      const db = await getRepository(GeneralLedger);
      const monthly = await db.query(`SELECT l.current_fiscal_year AS year, p.month,
        COALESCE(SUM(t.credit-t.debit) FILTER (WHERE a.reporting_category='revenue'),0)::text AS revenue,
        COALESCE(SUM(t.credit-t.debit) FILTER (WHERE a.reporting_category IN ('revenue','cogs','operating')),0)::text AS ebitda,
        COALESCE(SUM(t.credit-t.debit) FILTER (WHERE a.reporting_category IN ('revenue','cogs','operating','depreciation')),0)::text AS operating_profit,
        COALESCE(SUM(t.credit-t.debit) FILTER (WHERE a.reporting_category IN ('revenue','cogs','operating','depreciation','financial','tax')),0)::text AS profit
        FROM financial_periods p JOIN general_ledger l ON l.id=p.ledger_id AND l."companyId"=p.company_id
        JOIN trial_balance_entries t ON t.period_id=p.id AND t.company_id=p.company_id
        JOIN accounts a ON a.id=t.account_id AND a.company_id=t.company_id
        WHERE p.company_id=$1 GROUP BY l.current_fiscal_year,p.month ORDER BY year,p.month`, [company]);
      const annual = annualFigures(await loadCategoryNets(db, company));
      return res.json({ monthly, annual });
    } catch (error) { next(error); }
  });
  app.get("/api/trial-balance", async (req, res, next) => {
    const period = readPeriod(req, res);
    if (!period) return;
    try {
      const db = await getRepository(GeneralLedger);
      const company = (req.user as Users).lastCompanySelected.id;
      return res.json(await loadBalance(db.manager, company, period.year, period.month));
    } catch (error) { next(error); }
  });

  app.put("/api/trial-balance", async (req, res, next) => {
    const period = readPeriod(req, res);
    if (!period) return;
    const user = req.user as Users;
    const company = user.lastCompanySelected.id;
    const year = period.year;
    const month = period.month;
    const data = req.body?.entries;
    if (!Array.isArray(data) || data.length === 0 || data.length > 1000) {
      return res.status(400).json({ message: "Provide between 1 and 1000 account entries." });
    }
    let entries: Array<{ account: number; debit: string; credit: string; notes: string }>;
    try {
      const accounts = new Set<number>();
      entries = data.map(row => {
        if (!Number.isInteger(row?.account) || row.account < 1 || row.account > 2147483647 || accounts.has(row.account) ||
          typeof row.notes !== "string" || row.notes.length > 1000) throw new Error("Check for duplicate accounts or invalid notes.");
        accounts.add(row.account);
        return { account: row.account, debit: decimalAmount(minorUnits(row.debit)),
          credit: decimalAmount(minorUnits(row.credit)), notes: row.notes };
      });
    } catch (error) { return res.status(400).json({ message: error.message }); }

    try {
      const db = await getRepository(GeneralLedger);
      const permitted = user.roles?.some(role => role === BASE_ROLES.admin || role === BASE_ROLES.superUser) ||
        (await db.query(`SELECT 1 FROM user_company_roles membership JOIN roles r ON r.id = membership.role_id
          WHERE membership.user_id = $1 AND membership.company_id = $2 AND 'write' = ANY(r.p_general_ledger) LIMIT 1`, [user.id, company])).length > 0;
      if (!permitted) return res.status(403).json({ message: "You do not have permission to edit this trial balance." });
      const result = await db.manager.transaction(async manager => {
        const allowed = await manager.query(`SELECT id FROM accounts WHERE company_id = $1 AND status = 1
          AND fiscal_year IS NULL AND id = ANY($2::integer[])`, [company, entries.map(entry => entry.account)]);
        if (allowed.length !== entries.length) return 400;
        const settings: Record<string, number> = { currentFiscalYear: year, calendarYearPeriod1: year };
        for (let number = 1; number <= 12; number++) settings[`period${number}Month`] = number;
        const ledgers = manager.getRepository(GeneralLedger);
        await ledgers.createQueryBuilder().insert().values(new GeneralLedger({ ...settings, company: user.lastCompanySelected }))
          .orIgnore().execute();
        const [ledger] = await manager.query(`SELECT id FROM general_ledger WHERE "companyId" = $1 AND current_fiscal_year = $2`, [company, year]);
        await manager.query(`INSERT INTO financial_periods (company_id,ledger_id,month) VALUES ($1,$2,$3)
          ON CONFLICT (company_id,ledger_id,month) DO NOTHING`, [company, ledger.id, month]);
        const [stored] = await manager.query(`SELECT id, closed_at FROM financial_periods
          WHERE company_id = $1 AND ledger_id = $2 AND month = $3 FOR UPDATE`, [company, ledger.id, month]);
        if (stored.closed_at) return 409;
        const previous = await manager.query(`SELECT account_id, debit, credit, notes FROM trial_balance_entries
          WHERE company_id = $1 AND period_id = $2 AND account_id = ANY($3::integer[])`, [company, stored.id, entries.map(entry => entry.account)]);
        await manager.query(`INSERT INTO trial_balance_entries (company_id,period_id,account_id,debit,credit,notes)
          SELECT $1,$2,account,debit,credit,notes FROM jsonb_to_recordset($3::jsonb)
            AS entry(account integer,debit numeric,credit numeric,notes text)
          ON CONFLICT (company_id,period_id,account_id) DO UPDATE SET
            debit=EXCLUDED.debit,credit=EXCLUDED.credit,notes=EXCLUDED.notes`, [company, stored.id, JSON.stringify(entries)]);
        await manager.query(`INSERT INTO financial_audit_logs (company_id, actor_id, action, entity_id, previous_value, new_value)
          VALUES ($1,$2,'trial_balance_saved',$3,$4,$5)`, [company, user.id, stored.id, JSON.stringify(previous), JSON.stringify(entries)]);
        return 200;
      });
      if (result === 400) return res.status(400).json({ message: "Select active accounts from this company." });
      if (result === 409) return res.status(409).json({ message: "This period is closed." });
      return res.json(await loadBalance(db.manager, company, year, month));
    } catch (error) { next(error); }
  });
}
