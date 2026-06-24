import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { Prisma } from "@prisma/client";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

// Webhook-urile au nevoie de body-ul brut pentru verificarea semnăturii.
export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !secret) {
    return NextResponse.json(
      { error: "Semnătură webhook lipsă." },
      { status: 400 }
    );
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch (err) {
    console.error("Verificare webhook eșuată:", err);
    return NextResponse.json({ error: "Semnătură invalidă." }, { status: 400 });
  }

  switch (event.type) {
    // Plata a fost finalizată cu succes
    case "checkout.session.completed": {
      const sessionObj = event.data.object as Stripe.Checkout.Session;
      const orderId = sessionObj.metadata?.orderId;
      if (!orderId) break;

      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });
      if (!order || order.status === "PAID") break;

      await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
        await tx.order.update({
          where: { id: orderId },
          data: {
            status: "PAID",
            stripePaymentIntentId:
              typeof sessionObj.payment_intent === "string"
                ? sessionObj.payment_intent
                : null,
            shippingName: sessionObj.customer_details?.name ?? null,
            shippingAddress:
              sessionObj.customer_details?.address?.line1 ?? null,
            shippingCity: sessionObj.customer_details?.address?.city ?? null,
            shippingPostalCode:
              sessionObj.customer_details?.address?.postal_code ?? null,
            shippingCountry:
              sessionObj.customer_details?.address?.country ?? null,
          },
        });

        // Decrementează stocul pentru fiecare produs cumpărat
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          });
        }
      });
      break;
    }

    // Contul Connect al unui vânzător s-a actualizat (onboarding terminat etc.)
    case "account.updated": {
      const account = event.data.object as Stripe.Account;
      await prisma.seller.updateMany({
        where: { stripeAccountId: account.id },
        data: {
          chargesEnabled: account.charges_enabled,
          payoutsEnabled: account.payouts_enabled,
          onboardingComplete:
            account.details_submitted === true && account.charges_enabled,
        },
      });
      break;
    }

    default:
      // Ignoră alte evenimente
      break;
  }

  return NextResponse.json({ received: true });
}
