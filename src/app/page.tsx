import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await prisma.product.findMany({
    where: { active: true, stock: { gt: 0 } },
    orderBy: { createdAt: "desc" },
    include: { seller: { select: { name: true } } },
    take: 60,
  });

  return (
    <div>
      <section className="mb-8 rounded-xl bg-gradient-to-r from-brand to-brand-dark px-6 py-10 text-white">
        <h1 className="text-3xl font-bold">Cumpără și vinde ușor</h1>
        <p className="mt-2 max-w-xl text-blue-100">
          Marketplace cu mai mulți vânzători. Listează produse în câteva minute,
          iar plățile sunt gestionate securizat prin Stripe.
        </p>
      </section>

      <h2 className="mb-4 text-xl font-semibold">Produse recente</h2>

      {products.length === 0 ? (
        <p className="text-slate-500">
          Niciun produs încă. Rulează <code>npm run db:seed</code> sau adaugă
          unul din dashboard.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p: (typeof products)[number]) => (
            <ProductCard
              key={p.id}
              id={p.id}
              title={p.title}
              priceCents={p.priceCents}
              currency={p.currency}
              imageUrl={p.imageUrl}
              sellerName={p.seller.name}
            />
          ))}
        </div>
      )}
    </div>
  );
}
