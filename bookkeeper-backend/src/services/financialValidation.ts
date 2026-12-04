export interface MonthlyMovement {
  debit: string;
  credit: string;
}

export function minorUnits(amount: string): bigint {
  if (typeof amount !== "string" || !/^\d{1,16}(?:\.\d{1,2})?$/.test(amount)) {
    throw new Error("Enter a nonnegative amount with up to 16 whole digits and two decimal places.");
  }
  const [whole, fraction = ""] = amount.split(".");
  return BigInt(whole) * BigInt(100) + BigInt(fraction.padEnd(2, "0"));
}

export function decimalAmount(amount: bigint): string {
  const absolute = (amount < BigInt(0) ? -amount : amount).toString().padStart(3, "0");
  return `${amount < BigInt(0) ? "-" : ""}${absolute.slice(0, -2)}.${absolute.slice(-2)}`;
}

export function validateTrialBalance(rows: Array<{ movement?: MonthlyMovement; classified: boolean }>) {
  let debits = BigInt(0);
  let credits = BigInt(0);
  let completed = 0;
  let unclassified = 0;
  for (const { movement, classified } of rows) {
    if (!classified) unclassified += 1;
    if (!movement) continue;
    debits += minorUnits(movement.debit);
    credits += minorUnits(movement.credit);
    completed += 1;
  }
  const pending = rows.length - completed;
  const difference = debits - credits;
  const status = difference !== BigInt(0) ? "Unbalanced"
    : completed > 0 && pending === 0 && unclassified === 0 ? "Balanced" : "Draft";
  return {
    totalDebits: decimalAmount(debits),
    totalCredits: decimalAmount(credits),
    difference: decimalAmount(difference),
    completed,
    pending,
    unclassified,
    status,
  };
}
