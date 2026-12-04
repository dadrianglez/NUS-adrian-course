import { decimalAmount } from "./financialValidation";

export const STATEMENT_CATEGORIES = [
  "revenue", "cogs", "operating", "depreciation", "financial", "tax",
  "cash", "current_asset", "current_liability", "noncurrent_asset", "debt", "equity",
  "balance_sheet",
] as const;

const PNL = ["revenue", "cogs", "operating", "depreciation", "financial", "tax"];

export interface CategoryNets {
  year: number;
  month?: number;
  nets: Record<string, bigint>;
}

export interface Queryable {
  query: (sql: string, parameters?: unknown[]) => Promise<Array<Record<string, string | number>>>;
}

export function signedMinorUnits(amount: string): bigint {
  if (!/^-?\d+(\.\d+)?$/.test(amount)) throw new Error("Amount is not a decimal.");
  const negative = amount.startsWith("-");
  const [whole, fraction = ""] = amount.slice(negative ? 1 : 0).split(".");
  const value = BigInt(whole) * BigInt(100) + BigInt(fraction.padEnd(2, "0").slice(0, 2));
  return negative ? -value : value;
}

function blankNets(): Record<string, bigint> {
  const nets: Record<string, bigint> = { unclassified: BigInt(0) };
  for (const category of STATEMENT_CATEGORIES) nets[category] = BigInt(0);
  return nets;
}

function net(row: CategoryNets, ...categories: string[]): bigint {
  return categories.reduce((total, category) => total + (row.nets[category] ?? BigInt(0)), BigInt(0));
}

export function profitBeforeTax(row: CategoryNets): bigint {
  return net(row, "revenue", "cogs", "operating", "depreciation", "financial");
}

export function ebitda(row: CategoryNets): bigint {
  return net(row, "revenue", "cogs", "operating");
}

export function operatingProfit(row: CategoryNets): bigint {
  return ebitda(row) + net(row, "depreciation");
}

export function workingCapital(row: CategoryNets): bigint {
  return net(row, "current_asset", "current_liability");
}

// Depreciation is a non-cash expense: added back in operating activities. Its credit side sits in
// accumulated depreciation (a non-current asset account), so investing removes it again and shows capex only.
export function depreciationAddBack(row: CategoryNets): bigint {
  return -net(row, "depreciation");
}

export function operatingCashFlow(row: CategoryNets): bigint {
  return profitBeforeTax(row) + depreciationAddBack(row) + workingCapital(row) + net(row, "tax");
}

export function investingCashFlow(row: CategoryNets): bigint {
  return net(row, "noncurrent_asset") - depreciationAddBack(row);
}

export function financingCashFlow(row: CategoryNets): bigint {
  return net(row, "debt", "equity");
}

export function unclassifiedMovement(row: CategoryNets): bigint {
  return net(row, "balance_sheet", "unclassified");
}

export function netChange(row: CategoryNets): bigint {
  return operatingCashFlow(row) + investingCashFlow(row) + financingCashFlow(row) + unclassifiedMovement(row);
}

export function cashMovement(row: CategoryNets): bigint {
  return -net(row, "cash");
}

export async function loadCategoryNets(db: Queryable, companyId: number, monthly = false): Promise<CategoryNets[]> {
  const rows = await db.query(`SELECT l.current_fiscal_year AS year, ${monthly ? "p.month" : "0"} AS month, COALESCE(a.reporting_category, '') AS category,
      COALESCE(SUM(t.credit - t.debit), 0)::text AS net
    FROM financial_periods p
    JOIN general_ledger l ON l.id = p.ledger_id AND l."companyId" = p.company_id
    JOIN trial_balance_entries t ON t.period_id = p.id AND t.company_id = p.company_id
    JOIN accounts a ON a.id = t.account_id AND a.company_id = t.company_id
    WHERE p.company_id = $1
    GROUP BY 1, 2, a.reporting_category
    ORDER BY year, month`, [companyId]);
  const byPeriod = new Map<number, CategoryNets>();
  for (const row of rows) {
    const yearNumber = Number(row.year);
    const month = Number(row.month);
    const key = yearNumber * 100 + month;
    let year = byPeriod.get(key);
    if (!year) {
      year = { year: yearNumber, month, nets: blankNets() };
      byPeriod.set(key, year);
    }
    const category = STATEMENT_CATEGORIES.includes(row.category as typeof STATEMENT_CATEGORIES[number])
      ? String(row.category) : "unclassified";
    year.nets[category] += signedMinorUnits(String(row.net));
  }
  return [...byPeriod.values()];
}

export interface CashFlowStatement {
  periods: string[];
  rows: Array<{ label: string; amounts: string[]; emphasis?: boolean }>;
  unbalanced: string[];
}

export function cashFlowStatement(months: CategoryNets[]): CashFlowStatement {
  const lines: Array<[string, (row: CategoryNets) => bigint, boolean?]> = [
    ["Profit before taxation", profitBeforeTax],
    ["Depreciation and amortisation", depreciationAddBack],
    ["Change in working capital", workingCapital],
    ["Taxation", row => net(row, "tax")],
    ["Net cash from operating activities", operatingCashFlow, true],
    ["Net cash from investing activities", investingCashFlow, true],
    ["Net cash from financing activities", financingCashFlow, true],
  ];
  if (months.some(row => unclassifiedMovement(row) !== BigInt(0))) {
    lines.push(["Unclassified movements", unclassifiedMovement]);
  }
  lines.push(["Net change in cash", netChange, true], ["Movement in cash accounts", cashMovement, true]);
  return {
    periods: months.map(row => `${row.year}-${String(row.month).padStart(2, "0")}`),
    rows: lines.map(([label, value, emphasis]) => ({
      label,
      amounts: months.map(row => decimalAmount(value(row))),
      ...(emphasis ? { emphasis: true } : {}),
    })),
    unbalanced: months.map(row => decimalAmount(netChange(row) - cashMovement(row))),
  };
}

export interface AnnualFigures {
  year: number;
  revenue: string;
  ebitda: string;
  operatingProfit: string;
  profit: string;
  operatingCashFlow: string;
  freeCashFlow: string;
  debt: string;
  cash: string;
  currentAssets: string;
  currentLiabilities: string;
  capitalEmployed: string;
}

export function annualFigures(years: CategoryNets[]): AnnualFigures[] {
  let cash = BigInt(0);
  let currentAssets = BigInt(0);
  let currentLiabilities = BigInt(0);
  let noncurrentAssets = BigInt(0);
  let debt = BigInt(0);
  return years.map(row => {
    cash += cashMovement(row);
    currentAssets += -net(row, "current_asset");
    currentLiabilities += net(row, "current_liability");
    noncurrentAssets += -net(row, "noncurrent_asset");
    debt += net(row, "debt");
    return {
      year: row.year,
      revenue: decimalAmount(net(row, "revenue")),
      ebitda: decimalAmount(ebitda(row)),
      operatingProfit: decimalAmount(operatingProfit(row)),
      profit: decimalAmount(net(row, ...PNL)),
      operatingCashFlow: decimalAmount(operatingCashFlow(row)),
      freeCashFlow: decimalAmount(operatingCashFlow(row) + investingCashFlow(row)),
      debt: decimalAmount(debt),
      cash: decimalAmount(cash),
      currentAssets: decimalAmount(cash + currentAssets),
      currentLiabilities: decimalAmount(currentLiabilities),
      capitalEmployed: decimalAmount(cash + currentAssets + noncurrentAssets - currentLiabilities),
    };
  });
}
