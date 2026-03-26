import { X, Gavel, Clock3, User } from "lucide-react";
import { useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

function statusBadgeClass(status) {
  const s = String(status || "").toLowerCase();

  if (s === "winning") {
    return "bg-emerald-100 text-emerald-700 border border-emerald-200";
  }

  if (s === "outbid") {
    return "bg-slate-100 text-slate-600 border border-slate-200";
  }

  return "bg-amber-100 text-amber-700 border border-amber-200";
}

function formatAmount(value) {
  const num = Number(value || 0);
  if (!Number.isFinite(num)) return value || "-";
  return num.toLocaleString("fr-FR", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  });
}

function formatDate(value) {
  if (!value) return "-";
  try {
    return new Date(value).toLocaleString("fr-FR");
  } catch {
    return "-";
  }
}

export default function AdminLotBidsModal({ lotId, onClose }) {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${API_BASE}/bids/lot/${lotId}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data?.message || `Erreur API ${res.status}`);
        }

        setBids(data.value || []);
      } catch (e) {
        setError(e.message || "Impossible de charger l€™historique des enchères");
      } finally {
        setLoading(false);
      }
    }

    if (lotId) {
      load();
    }
  }, [lotId]);

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center px-4 py-6">
      <div className="w-full max-w-[860px] rounded-[24px] bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Gavel className="w-5 h-5" />
            </div>

            <div>
              <h2 className="text-[18px] font-bold text-slate-900">
                Historique des enchères
              </h2>
              <div className="text-sm text-slate-500">
                Consultation détaillée des offres sur ce lot
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-700 hover:bg-slate-50 flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {loading && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-8 text-slate-500">
              Chargement...
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-600">
              {error}
            </div>
          )}

          {!loading && !error && (
            <>
              <div className="grid grid-cols-3 gap-4 mb-5">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <div className="text-xs text-slate-500 mb-1">Nombre total d€™enchères</div>
                  <div className="text-xl font-bold text-slate-900">{bids.length}</div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <div className="text-xs text-slate-500 mb-1">Meilleure enchère</div>
                  <div className="text-xl font-bold text-slate-900">
                    {bids.length ? `${formatAmount(bids[0].amount)} TND` : "-"}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <div className="text-xs text-slate-500 mb-1">Statut dominant</div>
                  <div className="text-xl font-bold text-slate-900">
                    {bids.length ? (bids[0].status || "-") : "-"}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="text-left px-4 py-3 font-semibold text-slate-700">Montant</th>
                        <th className="text-left px-4 py-3 font-semibold text-slate-700">Statut</th>
                        <th className="text-left px-4 py-3 font-semibold text-slate-700">Utilisateur</th>
                        <th className="text-left px-4 py-3 font-semibold text-slate-700">Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {!bids.length ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                            Aucune enchère pour ce lot.
                          </td>
                        </tr>
                      ) : (
                        bids.map((b, index) => (
                          <tr
                            key={b.id}
                            className={`border-b border-slate-100 last:border-b-0 ${
                              index === 0 ? "bg-blue-50/40" : "bg-white"
                            }`}
                          >
                            <td className="px-4 py-3">
                              <div className="font-semibold text-slate-900">
                                {formatAmount(b.amount)} TND
                              </div>
                            </td>

                            <td className="px-4 py-3">
                              <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${statusBadgeClass(b.status)}`}>
                                {b.status || "-"}
                              </span>
                            </td>

                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2 text-slate-700">
                                <User className="w-4 h-4 text-slate-400" />
                                <span>{b.userEmail || b.userName || "-"}</span>
                              </div>
                            </td>

                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2 text-slate-600">
                                <Clock3 className="w-4 h-4 text-slate-400" />
                                <span>{formatDate(b.bidTime)}</span>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end mt-6">
            <button
              onClick={onClose}
              className="h-10 px-4 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm hover:bg-slate-50"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}