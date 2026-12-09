export type Cents = number;
export function parseMoney(text: string): Cents {
  const match = text.match(/(\d+(?:\.\d{1,2})?)/);
  if (!match) {
    throw new Error(`Cannot parse money from "${text}"`);
  }
  return Math.round(Number.parseFloat(match[1]) * 100);
}
export function sum(values: Cents[]): Cents {
  return values.reduce((acc, v) => acc + v, 0);
}
export function taxOf(amount: Cents, rate: number): Cents {
  return Math.round(amount * rate);
}
export function formatMoney(cents: Cents): string {
  return `$${(cents / 100).toFixed(2)}`;
}
