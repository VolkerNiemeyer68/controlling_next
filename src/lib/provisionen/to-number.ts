/** Prisma liefert DECIMAL als Decimal und BIGINT als bigint; die UI arbeitet mit number. */
export type NumericColumn = number | bigint | { toString(): string };

export function toNumber(value: NumericColumn): number {
  return Number(value.toString());
}

export function toNullableNumber(value: NumericColumn | null): number | null {
  return value === null ? null : toNumber(value);
}
