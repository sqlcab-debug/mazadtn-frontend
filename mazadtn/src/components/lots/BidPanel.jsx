import { useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await res.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    throw new Error(data?.message || data || `Erreur API ${res.status}`);
  }

  return data;
}

function readStoredUser() {
  try {
    const raw =
      localStorage.getItem("auth_user") ||
      sessionStorage.getItem("auth_user");

    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function BidPanel({ lot, bids, onBidCreated }) {
  const user = useMemo(() => readStoredUser(), []);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const currentPrice = Number(
    lot?.currentPrice ??
      lot?.current_price ??
      lot?.startingPrice ??
      lot?.starting_price ??
      0
  );

  const suggestedAmount = currentPrice + 1000;

  const handleBid = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!user?.email) {
      setError("Vous devez être connecté pour enchérir.");
      return;
    }

    const numericAmount = Number(amount || 0);

    if (!Number.isFinite(numericAmount) || numericAmount <= currentPrice) {
      setError(`L'enchère doit être supérieure à ${currentPrice}.`);
      return;
    }

    try {
      setLoading(true);

      const payload = {
        lotId: lot.id,
        userEmail: user.email,
        userName:
          user.full_name ||
          [user.first_name, user.last_name].filter(Boolean).join(" ").trim() ||
          user.email,
        amount: numericAmount,
      };

      const created = await apiRequest("/bids", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSuccess("Enchère enregistrée avec succès.");
      setAmount("");

      if (onBidCreated) {
        await onBidCreated(created);
      }
    } catch (err) {
      setError(err.message || "Impossible d'enregistrer l'enchère");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border rounded-2xl p-5">
        <h3 className="text-lg font-bold text-slate-900 mb-3">Enchérir</h3>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="rounded-xl bg-slate-50 border p-3">
            <div className="text-xs text-slate-500">Prix actuel</div>
            <div className="text-lg font-semibold text-slate-900">
              {currentPrice}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border p-3">
            <div className="text-xs text-slate-500">Proposition</div>
            <div className="text-lg font-semibold text-slate-900">
              {suggestedAmount}
            </div>
          </div>
        </div>

        <form onSubmit={handleBid} className="space-y-3">
          <div>
            <label className="block text-sm mb-1">Montant de l'enchère</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
              placeholder={String(suggestedAmount)}
            />
          </div>

          <button
            type="submit"
            disabled={loading || String(lot?.status || "").toLowerCase() !== "active"}
            className="w-full bg-blue-700 text-white rounded-lg px-3 py-2 hover:bg-blue-800 disabled:opacity-60"
          >
            {loading ? "Envoi..." : "Placer une enchère"}
          </button>

          {String(lot?.status || "").toLowerCase() !== "active" && (
            <div className="text-sm text-amber-700">
              Le lot n'est pas actif. Les enchères sont désactivées.
            </div>
          )}

          {error && <div className="text-sm text-red-600">{error}</div>}
          {success && <div className="text-sm text-emerald-600">{success}</div>}
        </form>
      </div>

      <div className="bg-white border rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b bg-slate-50 text-sm font-medium text-slate-700">
          Historique des enchères
        </div>

        {!bids?.length ? (
          <div className="p-4 text-sm text-slate-500">Aucune enchère pour le moment.</div>
        ) : (
          <div className="divide-y">
            {bids.map((bid) => (
              <div key={bid.id} className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="font-medium text-slate-900">
                      {bid.userName || bid.user_name || bid.userEmail || bid.user_email || "-"}
                    </div>
                    <div className="text-sm text-slate-500">
                      {bid.createdAt
                        ? new Date(bid.createdAt).toLocaleString()
                        : bid.created_at
                        ? new Date(bid.created_at).toLocaleString()
                        : "-"}
                    </div>
                  </div>

                  <div className="text-lg font-semibold text-blue-700">
                    {bid.amount}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}