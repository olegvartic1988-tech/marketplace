import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.redirect(
      new URL("/login", process.env.NEXT_PUBLIC_APP_URL)
    );
  }

  const existing = await prisma.seller.findUnique({
    where: { userId: session.user.id },
  });

  if (!existing) {
    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: { role: "SELLER" },
    });
    await prisma.seller.create({
      data: {
        userId: session.user.id,
        displayName: user.name ?? user.email,
      },
    });
  }

  return NextResponse.redirect(
    new URL("/dashboard", process.env.NEXT_PUBLIC_APP_URL)
  );
}
