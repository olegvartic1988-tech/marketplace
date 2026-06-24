/** Formatează un preț stocat în cenți într-un string lizibil. */
export function formatPrice(cents: number, currency = "ron"): string {
  return new Intl.NumberFormat("ro-RO", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}
