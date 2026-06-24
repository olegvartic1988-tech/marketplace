"use client";

import { useState } from "react";

export function ConnectStripe({ completed }: { completed: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function connect() {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/connect", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) {
      setError(data.error ?? "Nu s-a putut porni configurarea Stripe.");
      setLoading(false);
      return;
    }
    window.location.href = data.url;
  }

  return (
    <div>
      <button
        onClick={connect}
        disabled={loading}
        className="rounded-md bg-brand px-4 py-2 text-white hover:bg-brand-dark disabled:opacity-50"
      >
        {loading
          ? "Se deschide Stripe..."
          : completed
            ? "Continuă configurarea Stripe"
            : "Conectează Stripe"}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
