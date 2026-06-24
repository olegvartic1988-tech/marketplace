import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: { order?: string };
}) {
  const orderId = searchParams.order;
  const order = orderId
    ? await prisma.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      })
    : null;

  return (
    <div className="mx-auto max-w-md text-center">
      <div className="mb-4 text-5xl">✅</div>
      <h1 className="text-2xl font-bold">Comandă plasată!</h1>
      <p className="mt-2 text-slate-600">
        Mulțumim pentru cumpărătură. Vânzătorul a fost notificat.
      </p>

      {order && (
        <div className="mt-6 rounded-lg border border-slate-200 bg-white p-4 text-left">
          <p className="text-sm text-slate-500">Comandă #{order.id.slice(-8)}</p>
          {order.items.map((i: (typeof order.items)[number]) => (
            <div key={i.id} className="mt-2 flex justify-between text-sm">
              <span>
                {i.titleSnapshot} × {i.quantity}
              </span>
              <span>{formatPrice(i.priceCents * i.quantity, order.currency)}</span>
            </div>
          ))}
          <div className="mt-3 flex justify-between border-t pt-2 font-semibold">
            <span>Total</span>
            <span>{formatPrice(order.totalCents, order.currency)}</span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Status: {order.status === "PAID" ? "Plătit" : "Se confirmă plata..."}
          </p>
        </div>
      )}

      <Link
        href="/"
        className="mt-6 inline-block rounded-md bg-brand px-4 py-2 text-white hover:bg-brand-dark"
      >
        Înapoi la magazin
      </Link>
    </div>
  );
}
