import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  // Nu aruncăm la build; doar avertizăm. Necesar la runtime pentru plăți.
  console.warn("STRIPE_SECRET_KEY lipsește din variabilele de mediu.");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  // Lasă SDK-ul să folosească versiunea API pe care o fixează el implicit.
  // (Versiunea contului din Dashboard Stripe e cea care contează la runtime.)
  apiVersion: undefined,
  typescript: true,
});

export const PLATFORM_FEE_PERCENT = Number(
  process.env.PLATFORM_FEE_PERCENT ?? "10"
);

/** Calculează comisionul platformei (în cenți) dintr-un total. */
export function calcPlatformFee(totalCents: number): number {
  return Math.round((totalCents * PLATFORM_FEE_PERCENT) / 100);
}
