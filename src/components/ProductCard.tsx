import Link from "next/link";
import { formatPrice } from "@/lib/money";

type Props = {
  id: string;
  title: string;
  priceCents: number;
  currency: string;
  imageUrl: string | null;
  sellerName: string | null;
};

export function ProductCard({
  id,
  title,
  priceCents,
  currency,
  imageUrl,
  sellerName,
}: Props) {
  return (
    <Link
      href={`/products/${id}`}
      className="group overflow-hidden rounded-lg border border-slate-200 bg-white transition hover:shadow-md"
    >
      <div className="aspect-[3/2] w-full overflow-hidden bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl ?? "https://picsum.photos/seed/placeholder/600/400"}
          alt={title}
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <h3 className="line-clamp-1 font-semibold text-slate-900">{title}</h3>
        {sellerName && (
          <p className="text-xs text-slate-500">de {sellerName}</p>
        )}
        <p className="mt-2 font-bold text-brand">
          {formatPrice(priceCents, currency)}
        </p>
      </div>
    </Link>
  );
}
