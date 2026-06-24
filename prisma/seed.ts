import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  // Un vânzător demo
  const seller = await prisma.user.upsert({
    where: { email: "vanzator@demo.ro" },
    update: {},
    create: {
      email: "vanzator@demo.ro",
      name: "Magazin Demo",
      passwordHash,
      role: "SELLER",
      seller: {
        create: {
          displayName: "Magazin Demo",
          bio: "Vânzător de test pentru marketplace.",
        },
      },
    },
  });

  // Un cumpărător demo
  await prisma.user.upsert({
    where: { email: "cumparator@demo.ro" },
    update: {},
    create: {
      email: "cumparator@demo.ro",
      name: "Cumpărător Demo",
      passwordHash,
      role: "BUYER",
    },
  });

  const demoProducts = [
    {
      title: "Cască Bluetooth Pro",
      description: "Căști wireless cu anulare activă a zgomotului, autonomie 30h.",
      priceCents: 24999,
      category: "Electronice",
      imageUrl: "https://picsum.photos/seed/casti/600/400",
      stock: 12,
    },
    {
      title: "Rucsac urban 25L",
      description: "Rucsac rezistent la apă, compartiment laptop 15\".",
      priceCents: 17900,
      category: "Accesorii",
      imageUrl: "https://picsum.photos/seed/rucsac/600/400",
      stock: 30,
    },
    {
      title: "Lampă de birou LED",
      description: "Lampă cu reglaj de intensitate și temperatură a culorii.",
      priceCents: 8950,
      category: "Casă",
      imageUrl: "https://picsum.photos/seed/lampa/600/400",
      stock: 8,
    },
  ];

  for (const p of demoProducts) {
    const existing = await prisma.product.findFirst({
      where: { title: p.title, sellerId: seller.id },
    });
    if (!existing) {
      await prisma.product.create({
        data: { ...p, currency: "ron", sellerId: seller.id },
      });
    }
  }

  console.log("Seed complet. Login demo: vanzator@demo.ro / cumparator@demo.ro (parola: password123)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
