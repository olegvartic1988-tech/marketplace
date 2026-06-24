import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { stripe, calcPlatformFee } from "@/lib/stripe";

const schema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive().default(1),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { error: "Trebuie să fii autentificat pentru a cumpăra." },
      { status: 401 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Date invalide" }, { status: 400 });
  }
  const { productId, quantity } = parsed.data;

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { seller: { include: { seller: true } } },
  });

  if (!product || !product.active) {
    return NextResponse.json({ error: "Produs indisponibil." }, { status: 404 });
  }
  if (product.stock < quantity) {
    return NextResponse.json({ error: "Stoc insuficient." }, { status: 400 });
  }

  const sellerProfile = product.seller.seller;
  if (!sellerProfile?.stripeAccountId || !sellerProfile.chargesEnabled) {
    return NextResponse.json(
      { error: "Vânzătorul nu poate primi plăți încă." },
      { status: 400 }
    );
  }

  // Cumpărătorul nu-și poate cumpăra propriul produs
  if (product.sellerId === session.user.id) {
    return NextResponse.json(
      { error: "Nu-ți poți cumpăra propriul produs." },
      { status: 400 }
    );
  }

  const totalCents = product.priceCents * quantity;
  const feeCents = calcPlatformFee(totalCents);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  // Creează comanda în starea PENDING
  const order = await prisma.order.create({
    data: {
      buyerId: session.user.id,
      status: "PENDING",
      totalCents,
      currency: product.currency,
      platformFeeCents: feeCents,
      items: {
        create: {
          productId: product.id,
          titleSnapshot: product.title,
          priceCents: product.priceCents,
          quantity,
        },
      },
    },
  });

  // Stripe Checkout cu "destination charge": platforma încasează,
  // reține comisionul (application_fee_amount) și transferă restul vânzătorului.
  const checkout = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: product.currency,
            product_data: {
              name: product.title,
              images: product.imageUrl ? [product.imageUrl] : undefined,
            },
            unit_amount: product.priceCents,
          },
          quantity,
        },
      ],
      payment_intent_data: {
        application_fee_amount: feeCents,
        transfer_data: {
          destination: sellerProfile.stripeAccountId,
        },
      },
      shipping_address_collection: {
        allowed_countries: ["RO", "MD", "DE", "FR", "IT", "ES", "GB"],
      },
      success_url: `${baseUrl}/checkout/success?order=${order.id}`,
      cancel_url: `${baseUrl}/products/${product.id}?canceled=1`,
      metadata: { orderId: order.id },
    }
  );

  await prisma.order.update({
    where: { id: order.id },
    data: { stripeSessionId: checkout.id },
  });

  return NextResponse.json({ url: checkout.url });
}
