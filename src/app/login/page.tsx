import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-6 text-2xl font-bold">Autentificare</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
      <p className="mt-4 text-sm text-slate-500">
        Cont demo: <code>vanzator@demo.ro</code> / <code>password123</code>
      </p>
    </div>
  );
}
