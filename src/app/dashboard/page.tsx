import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/money";
import { ConnectStripe } from "./ConnectStripe";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      seller: true,
      products: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!user) redirect("/login");

  const isSeller = !!user.seller;

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        {isSeller && (
          <Link
            href="/dashboard/products/new"
            className="rounded-md bg-brand px-4 py-2 text-white hover:bg-brand-dark"
          >
            + Produs nou
          </Link>
        )}
      </div>

      {!isSeller ? (
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="font-semibold">Vrei să vinzi?</h2>
          <p className="mt-1 text-sm text-slate-600">
            Contul tău este de tip cumpărător. Activează vânzarea pentru a lista
            produse.
          </p>
          <form action="/api/become-seller" method="post" className="mt-4">
            <button className="rounded-md bg-brand px-4 py-2 text-white hover:bg-brand-dark">
              Devino vânzător
            </button>
          </form>
        </div>
      ) : (
        <>
          <section className="mb-8 rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="font-semibold">Configurare plăți (Stripe)</h2>
            {user.seller?.chargesEnabled ? (
              <p className="mt-2 text-sm text-green-600">
                ✓ Contul tău Stripe este activ. Poți primi plăți.
              </p>
            ) : (
              <>
                <p className="mt-1 text-sm text-slate-600">
                  Trebuie să-ți conectezi un cont Stripe pentru a primi banii din
                  vânzări.
                </p>
                <div className="mt-4">
                  <ConnectStripe
                    completed={user.seller?.onboardingComplete ?? false}
                  />
                </div>
              </>
            )}
          </section>

          <h2 className="mb-4 text-lg font-semibold">
            Produsele tale ({user.products.length})
          </h2>
          {user.products.length === 0 ? (
            <p className="text-slate-500">Niciun produs încă.</p>
          ) : (
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Produs</th>
                    <th className="px-4 py-3">Preț</th>
                    <th className="px-4 py-3">Stoc</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {user.products.map((p: (typeof user.products)[number]) => (
                    <tr key={p.id} className="border-t border-slate-100">
                      <td className="px-4 py-3">
                        <Link
                          href={`/products/${p.id}`}
                          className="text-brand hover:underline"
                        >
                          {p.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        {formatPrice(p.priceCents, p.currency)}
                      </td>
                      <td className="px-4 py-3">{p.stock}</td>
                      <td className="px-4 py-3">
                        {p.active ? "Activ" : "Inactiv"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
