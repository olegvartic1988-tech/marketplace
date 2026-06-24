import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  title: z.string().min(2),
  description: z.string().min(5),
  price: z.number().positive(), // în RON
  stock: z.number().int().min(0),
  category: z.string().optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Neautentificat" }, { status: 401 });
  }

  // Trebuie să aibă profil de vânzător
  const seller = await prisma.seller.findUnique({
    where: { userId: session.user.id },
  });
  if (!seller) {
    return NextResponse.json(
      { error: "Doar vânzătorii pot adăuga produse." },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Date invalide", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { title, description, price, stock, category, imageUrl } = parsed.data;

  const product = await prisma.product.create({
    data: {
      title,
      description,
      priceCents: Math.round(price * 100),
      currency: "ron",
      stock,
      category: category ?? null,
      imageUrl: imageUrl ?? null,
      sellerId: session.user.id,
    },
  });

  return NextResponse.json({ ok: true, id: product.id }, { status: 201 });
}
