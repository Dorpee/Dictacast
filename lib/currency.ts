/**
 * Prices are shown and charged in euros for visitors in Europe and in US dollars
 * everywhere else (Panama and Puerto Rico use the dollar). The country comes from
 * Vercel's geolocation header; without it (local dev) euros are used.
 */
export type Currency = "eur" | "usd";

const EUROPE = new Set(
  "AD AT BE BG CH CY CZ DE DK EE ES FI FR GB GI GR HR HU IE IS IT LI LT LU LV MC MT NL NO PL PT RO SE SI SK SM VA".split(" "),
);

export function currencyForCountry(country?: string | null): Currency {
  if (!country) return "eur";
  return EUROPE.has(country.toUpperCase()) ? "eur" : "usd";
}

/** Currency for the current request (server only). */
export function currencyFromHeaders(h: Headers): Currency {
  return currencyForCountry(h.get("x-vercel-ip-country"));
}

/** "1.500 €" or "US$1.500" (Spanish thousands separator). */
export function money(amount: number, currency: Currency) {
  const n = Math.round(amount).toLocaleString("de-DE");
  return currency === "eur" ? `${n} €` : `US$${n}`;
}
