import Link from "next/link";
import { auth, signOut } from "@/auth";

export async function Navbar() {
  const session = await auth();

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-brand">
          Marketplace
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/" className="text-slate-600 hover:text-slate-900">
            Produse
          </Link>
          {session?.user ? (
            <>
              <Link
                href="/dashboard"
                className="text-slate-600 hover:text-slate-900"
              >
                Dashboard
              </Link>
              <span className="text-slate-400">|</span>
              <span className="text-slate-500">{session.user.email}</span>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
              >
                <button className="rounded-md bg-slate-100 px-3 py-1.5 hover:bg-slate-200">
                  Ieșire
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-slate-600 hover:text-slate-900"
              >
                Autentificare
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-brand px-3 py-1.5 text-white hover:bg-brand-dark"
              >
                Înregistrare
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
