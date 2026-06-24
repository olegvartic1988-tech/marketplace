"use client";

import { useState } from "react";

export function BuyButton({
  productId,
  disabled,
}: {
  productId: string;
  disabled?: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buy() {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity: 1 }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) {
      setError(data.error ?? "Nu s-a putut iniția plata.");
      setLoading(false);
      return;
    }
    // Redirect către Stripe Checkout
    window.location.href = data.url;
  }

  return (
    <div>
      <button
        onClick={buy}
        disabled={disabled || loading}
        className="rounded-md bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
      >
        {loading ? "Se redirecționează..." : "Cumpără acum"}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
