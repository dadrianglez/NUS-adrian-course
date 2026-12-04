import { decimalAmount } from "./financialValidation";
import { signedMinorUnits } from "./statements";

export type ReportingGrain = "quarter" | "half" | "year";

const PNL = ["revenue", "cogs", "operating", "depreciation", "financial", "tax"] as const;

export interface StoredPeriod {
  id: number;
  year: number;
  month: number;
}

export interface ReportingSpan {
  grain: ReportingGrain;
  year: number;
  part: number;
  label: string;
  months: number[];
  ids: number[];
}

export interface CategoryGroup {
  category: string | null;
  net: string;
  entries: number;
}

/** Fiscal year matches the calendar year: Q1 is January–March, H1 is January–June. */
export function spanMonths(grain: ReportingGrain, part: number): number[] {
  const size = grain === "quarter" ? 3 : grain === "half" ? 6 : 12;
  const count = 12 / size;
  if (!Number.isInteger(part) || part < 1 || part > count) {
    throw new Error("Invalid reporting span.");
  }
  return Array.from({ length: size }, (_, index) => (part - 1) * size + index + 1);
}

export function spanLabel(year: number, grain: ReportingGrain, part: number): string {
  if (grain === "year") return String(year);
  return `${year} ${grain === "quarter" ? "Q" : "H"}${part}`;
}

export function reportingSpans(periods: StoredPeriod[]): ReportingSpan[] {
  const years = [...new Set(periods.map(period => period.year))].sort((first, second) => second - first);
  const grains: ReportingGrain[] = ["year", "half", "quarter"];
  const spans: ReportingSpan[] = [];
  for (const year of years) {
    const inYear = periods.filter(period => period.year === year);
    for (const grain of grains) {
      const parts = grain === "year" ? 1 : grain === "half" ? 2 : 4;
      for (let part = parts; part >= 1; part -= 1) {
        const months = new Set(spanMonths(grain, part));
        const included = inYear
          .filter(period => months.has(period.month))
          .sort((first, second) => first.month - second.month);
        if (included.length === 0) continue;
        spans.push({
          grain,
          year,
          part,
          label: spanLabel(year, grain, part),
          months: included.map(period => period.month),
          ids: included.map(period => period.id),
        });
      }
    }
  }
  return spans;
}

export function profitLossFromGroups(groups: CategoryGroup[]) {
  if (groups.length === 0) return null;
  const amounts = new Map(groups.map(row => [row.category, signedMinorUnits(String(row.net))]));
  const [revenue, cogs, operating, depreciation, financial, tax] = PNL.map(category => amounts.get(category) ?? BigInt(0));
  const grossProfit = revenue + cogs;
  const ebitda = grossProfit + operating;
  const ebit = ebitda + depreciation;
  const pretax = ebit + financial;
  const values = [revenue, -cogs, grossProfit, -operating, ebitda, -depreciation, ebit, financial, pretax, -tax, pretax + tax];
  const difference = groups.reduce((total, row) => total - signedMinorUnits(String(row.net)), BigInt(0));
  const unclassified = groups.find(row => row.category === null)?.entries ?? 0;
  return {
    values: values.map(decimalAmount),
    difference: decimalAmount(difference),
    unclassified: Number(unclassified),
  };
}
