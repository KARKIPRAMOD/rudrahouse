import { CURRENCY } from "./config";

const formatters = new Map<string, Intl.NumberFormat>();

/** Format an amount in minor units (paise / cents). */
export function formatMoney(minor: number, currency: string = CURRENCY) {
  const code = currency.toUpperCase();
  let f = formatters.get(code);
  if (!f) {
    f = new Intl.NumberFormat(code === "INR" ? "en-IN" : "en", {
      style: "currency",
      currency: code,
      maximumFractionDigits: minor % 100 === 0 ? 0 : 2,
    });
    formatters.set(code, f);
  }
  return f.format(minor / 100);
}
