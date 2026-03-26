import { useEffect, useState } from "react";
import { RefreshCcw } from "lucide-react";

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

export default function ActivityLogViewer() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadLogs = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await apiRequest("/activity-logs");
      setLogs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Impossible de charger les logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Journal d'activité</h2>
          <p className="text-sm text-slate-500">
            Historique local des opérations
          </p>
        </div>

        <button
          onClick={loadLogs}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-slate-50"
        >
          <RefreshCcw className="w-4 h-4" />
          Recharger
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white border rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b bg-slate-50 text-sm font-medium text-slate-700">
          Logs récents
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-500">Chargement...</div>
        ) : logs.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">Aucun log pour le moment.</div>
        ) : (
          <div className="divide-y">
            {logs.map((log) => (
              <div key={log.id} className="p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-900">
                    {log.action || "action"}
                  </span>

                  {log.entity && (
                    <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-600">
                      {log.entity}
                    </span>
                  )}

                  {log.entityId && (
                    <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                      {log.entityId}
                    </span>
                  )}
                </div>

                <div className="mt-2 text-sm text-slate-600 flex flex-wrap gap-4">
                  <span>Utilisateur: {log.userName || log.userEmail || "-"}</span>
                  <span>Date: {log.createdAt ? new Date(log.createdAt).toLocaleString() : "-"}</span>
                </div>

                {log.details && (
                  <div className="mt-2 text-sm text-slate-500">
                    {log.details}
                  </div>
                )}

                {log.metadata && (
                  <pre className="mt-3 text-xs bg-slate-50 border rounded-lg p-3 overflow-auto">
{JSON.stringify(log.metadata, null, 2)}
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}