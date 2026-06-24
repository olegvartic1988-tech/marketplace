import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";
import { BuyButton } from "./BuyButton";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: { id: string };
}) {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: {
      seller: {
        select: { name: true, seller: { select: { chargesEnabled: true } } },
      },
    },
  });

  if (!product || !product.active) notFound();

  const sellerCanSell = product.seller.seller?.chargesEnabled ?? false;
  const inStock = product.stock > 0;

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.imageUrl ?? "https://picsum.photos/seed/placeholder/800/600"}
          alt={product.title}
          className="w-full object-cover"
        />
      </div>

      <div>
        <h1 className="text-2xl font-bold">{product.title}</h1>
        <p className="mt-1 text-sm text-slate-500">
          Vândut de {product.seller.name}
        </p>
        <p className="mt-4 text-3xl font-bold text-brand">
          {formatPrice(product.priceCents, product.currency)}
        </p>

        <p className="mt-2 text-sm">
          {inStock ? (
            <span className="text-green-600">În stoc: {product.stock} buc.</span>
          ) : (
            <span className="text-red-600">Stoc epuizat</span>
          )}
        </p>

        <p className="mt-6 whitespace-pre-line text-slate-700">
          {product.description}
        </p>

        <div className="mt-8">
          {!sellerCanSell ? (
            <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-700">
              Acest vânzător nu și-a finalizat configurarea plăților încă.
            </p>
          ) : (
            <BuyButton productId={product.id} disabled={!inStock} />
          )}
        </div>
      </div>
    </div>
  );
}
