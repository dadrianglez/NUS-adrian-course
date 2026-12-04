import { Application } from "express";
import requireAssignedCompany from "../middleware/selectedCompany";
import authenticate from "../middleware/validators/auth";
import Companies from "../models/Companies";
import Users from "../models/Users";
import { getRepository } from "../services/db";
import {
  profitLossFromGroups,
  reportingSpans,
  ReportingGrain,
  StoredPeriod,
} from "../services/reportingPeriods";

const GRAINS = new Set<ReportingGrain>(["quarter", "half", "year"]);

export default function registerProfitLoss(app: Application) {
  app.get("/api/profit-loss", authenticate([]), requireAssignedCompany, async (req, res, next) => {
    try {
      const companyId = (req.user as Users).lastCompanySelected.id;
      const db = await getRepository(Companies);
      const rows: Array<{ id: number; month: number; year: number }> = await db.query(`
        SELECT p.id, p.month::int AS month, l.current_fiscal_year::int AS year
        FROM financial_periods p
        JOIN general_ledger l ON l.id = p.ledger_id AND l."companyId" = p.company_id
        WHERE p.company_id = $1
        ORDER BY year DESC, month DESC`, [companyId]);
      const periods: StoredPeriod[] = rows.map(row => ({
        id: Number(row.id), month: Number(row.month), year: Number(row.year),
      }));
      const spans = reportingSpans(periods);
      const listed = periods.map(({ id, month, year }) => ({ id, month, year }));
      const catalog = spans.map(({ grain, year, part, label, months }) => ({ grain, year, part, label, months }));

      const requested = req.query.grain;
      if (requested !== undefined && (typeof requested !== "string" || !GRAINS.has(requested as ReportingGrain))) {
        return res.status(400).json({ message: "Choose a month, quarter, half-year, or year." });
      }
      const grain = requested as ReportingGrain | undefined;

      let periodIds: number[];
      let period: { id: number; month: number; year: number } | {
        grain: ReportingGrain; year: number; part: number; months: number[]; label: string;
      };
      if (!grain) {
        const chosen = req.query.period === undefined ? periods[0]
          : periods.find(item => String(item.id) === req.query.period);
        if (!chosen) {
          if (req.query.period !== undefined) return res.sendStatus(404);
          return res.json({ periods: listed, spans: catalog, report: null });
        }
        periodIds = [chosen.id];
        period = { id: chosen.id, month: chosen.month, year: chosen.year };
      } else {
        const year = req.query.year;
        const part = grain === "year" ? "1" : req.query.part;
        if (typeof year !== "string" || !/^[1-9]\d{3}$/.test(year) || typeof part !== "string" || !/^[1-4]$/.test(part)) {
          return res.status(400).json({ message: "Choose a valid year and period." });
        }
        const span = spans.find(item => item.grain === grain && item.year === Number(year) && item.part === Number(part));
        if (!span) return res.sendStatus(404);
        periodIds = span.ids;
        period = { grain: span.grain, year: span.year, part: span.part, months: span.months, label: span.label };
      }

      const groups = await db.query(`SELECT m.category AS category,
        SUM(t.credit - t.debit)::text AS net, COUNT(DISTINCT t.account_id)::int AS entries
        FROM trial_balance_entries t
        JOIN accounts a ON a.id = t.account_id AND a.company_id = t.company_id
        LEFT JOIN account_mapping m ON m.company_id = t.company_id AND m.account_id = t.account_id
        WHERE t.company_id = $1 AND t.period_id = ANY($2::int[])
        GROUP BY m.category`, [companyId, periodIds]);
      return res.json({ periods: listed, spans: catalog, period, report: profitLossFromGroups(groups) });
    } catch (error) {
      next(error);
    }
  });
}
