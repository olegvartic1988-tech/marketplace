import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

// Creează (sau reutilizează) un cont Stripe Connect Express și returnează
// link-ul de onboarding pentru vânzător.
export async function POST() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Neautentificat" }, { status: 401 });
  }

  const seller = await prisma.seller.findUnique({
    where: { userId: session.user.id },
    include: { user: true },
  });
  if (!seller) {
    return NextResponse.json(
      { error: "Nu ai un profil de vânzător." },
      { status: 403 }
    );
  }

  let accountId = seller.stripeAccountId;

  // Creează contul Connect dacă nu există
  if (!accountId) {
    const account = await stripe.accounts.create({
      type: "express",
      email: seller.user.email,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      business_type: "individual",
      metadata: { sellerId: seller.id },
    });
    accountId = account.id;
    await prisma.seller.update({
      where: { id: seller.id },
      data: { stripeAccountId: accountId },
    });
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const accountLink = await stripe.accountLinks.create({
    account: accountId,
    refresh_url: `${baseUrl}/dashboard?stripe=refresh`,
    return_url: `${baseUrl}/dashboard?stripe=return`,
    type: "account_onboarding",
  });

  return NextResponse.json({ url: accountLink.url });
}
