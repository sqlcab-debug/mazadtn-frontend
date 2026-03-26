import { CalendarDays, Gavel, Pencil, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";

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

function statusClass(status) {
  const s = String(status || "").toLowerCase();
  if (s === "active") return "bg-emerald-100 text-emerald-700";
  if (s === "preparing") return "bg-slate-100 text-slate-600";
  if (s === "draft") return "bg-amber-100 text-amber-700";
  if (s === "closed") return "bg-violet-100 text-violet-700";
  if (s === "cancelled") return "bg-red-100 text-red-600";
  return "bg-slate-100 text-slate-600";
}

function formatDate(value) {
  if (!value) return "-";
  try {
    return new Date(value).toLocaleDateString("fr-FR");
  } catch {
    return "-";
  }
}

function toDatetimeLocal(value) {
  if (!value) return "";
  try {
    const d = new Date(value);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return "";
  }
}

function SaleCard({ sale, onDelete, onEdit }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-700 shrink-0">
          <Gavel className="w-6 h-6" />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[18px] font-semibold text-slate-900">{sale.title}</h3>

            <span className={`px-2.5 py-1 rounded-full text-[12px] font-medium ${statusClass(sale.status)}`}>
              {sale.status || "-"}
            </span>

            <span className="px-2.5 py-1 rounded-full text-[12px] font-medium bg-blue-50 text-slate-500">
              {(sale.lotsCount ?? 0)} lot{(sale.lotsCount ?? 0) > 1 ? "s" : ""}
            </span>
          </div>

          <div className="text-sm text-slate-500 mt-1">
            {sale.sellerName || sale.seller_name || "-"}
          </div>

          <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-slate-500">
            <div className="flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4" />
              <span>
                {formatDate(sale.startsAt || sale.starts_at)} → {formatDate(sale.endsAt || sale.ends_at)}
              </span>
            </div>

            <div className="text-amber-600 font-medium">
              ⦿ Caution : {sale.depositAmount || sale.deposit_amount || "-"} TND
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 text-slate-400 shrink-0">
        <button
          type="button"
          className="hover:text-blue-600 transition"
          title="Modifier"
          onClick={() => onEdit?.(sale)}
        >
          <Pencil className="w-5 h-5" />
        </button>

        <button
          type="button"
          className="hover:text-red-500 transition"
          title="Supprimer"
          onClick={() => onDelete?.(sale)}
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

function SaleModal({ open, mode = "create", initialData = null, onClose, onSaved }) {
  const isEdit = mode === "edit";

  const [form, setForm] = useState({
    title: "",
    description: "",
    sellerName: "SQLFM",
    status: "draft",
    startsAt: "",
    endsAt: "",
    depositAmount: "50",
    isFeatured: false,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setError("");

    if (isEdit && initialData) {
      setForm({
        title: initialData.title || "",
        description: initialData.description || "",
        sellerName: initialData.sellerName || initialData.seller_name || "SQLFM",
        status: initialData.status || "draft",
        startsAt: toDatetimeLocal(initialData.startsAt || initialData.starts_at),
        endsAt: toDatetimeLocal(initialData.endsAt || initialData.ends_at),
        depositAmount: String(initialData.depositAmount || initialData.deposit_amount || "50"),
        isFeatured: !!(initialData.isFeatured || initialData.is_featured),
      });
    } else {
      setForm({
        title: "",
        description: "",
        sellerName: "SQLFM",
        status: "draft",
        startsAt: "",
        endsAt: "",
        depositAmount: "50",
        isFeatured: false,
      });
    }
  }, [open, isEdit, initialData]);

  if (!open) return null;

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setSaving(true);

      const payload = {
        title: form.title,
        description: form.description,
        sellerName: form.sellerName,
        status: form.status,
        startsAt: form.startsAt || null,
        endsAt: form.endsAt || null,
        depositAmount: form.depositAmount || null,
        isFeatured: !!form.isFeatured,
      };

      if (isEdit && initialData?.id) {
        await apiRequest(`/sales/${initialData.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/sales", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      await onSaved();
      onClose();
    } catch (err) {
      setError(err.message || "Impossible d’enregistrer la vente");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center px-4">
      <div className="w-full max-w-2xl rounded-[24px] bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-bold text-slate-900">
            {isEdit ? "Modifier la vente" : "Nouvelle vente"}
          </h3>

          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={submit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm text-slate-600 mb-1">Titre</label>
            <input
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-300 px-3"
              placeholder="Ex: Vente Sport"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-slate-600 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              className="w-full min-h-[90px] rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-600 mb-1">Vendeur</label>
              <input
                value={form.sellerName}
                onChange={(e) => updateField("sellerName", e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 px-3"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-600 mb-1">Statut</label>
              <select
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 px-3"
              >
                <option value="draft">draft</option>
                <option value="preparing">preparing</option>
                <option value="active">active</option>
                <option value="closed">closed</option>
                <option value="cancelled">cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-slate-600 mb-1">Début</label>
              <input
                type="datetime-local"
                value={form.startsAt}
                onChange={(e) => updateField("startsAt", e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 px-3"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-600 mb-1">Fin</label>
              <input
                type="datetime-local"
                value={form.endsAt}
                onChange={(e) => updateField("endsAt", e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 px-3"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-600 mb-1">Caution</label>
              <input
                value={form.depositAmount}
                onChange={(e) => updateField("depositAmount", e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 px-3"
              />
            </div>

            <div className="flex items-center gap-2 mt-7">
              <input
                id="isFeaturedSale"
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => updateField("isFeatured", e.target.checked)}
              />
              <label htmlFor="isFeaturedSale" className="text-sm text-slate-600">
                Mettre en avant
              </label>
            </div>
          </div>

          {error && <div className="text-sm text-red-600">{error}</div>}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-4 rounded-xl border border-slate-300 bg-white text-slate-700"
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={saving}
              className="h-11 px-5 rounded-xl bg-blue-700 text-white font-semibold"
            >
              {saving ? "Enregistrement..." : isEdit ? "Mettre à jour" : "Créer la vente"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminSalesPanel() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openCreate, setOpenCreate] = useState(false);
  const [editingSale, setEditingSale] = useState(null);

  const loadSales = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await apiRequest("/sales");
      setSales(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Impossible de charger les ventes");
      setSales([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSales();
  }, []);

  const deleteSale = async (sale) => {
    const ok = window.confirm(`Supprimer la vente "${sale.title}" ?`);
    if (!ok) return;

    try {
      await apiRequest(`/sales/${sale.id}`, { method: "DELETE" });
      await loadSales();
    } catch (err) {
      alert(err.message || "Impossible de supprimer la vente");
    }
  };

  return (
    <section className="flex-1">
      <div className="rounded-[26px] border border-slate-200 bg-white shadow-sm p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-[18px] font-bold text-slate-900">Gestion des ventes</h2>

          <button
            type="button"
            onClick={() => setOpenCreate(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-blue-700 text-white px-5 h-11 font-semibold hover:bg-blue-800 transition"
          >
            <Plus className="w-4 h-4" />
            Nouvelle vente
          </button>
        </div>

        {loading ? (
          <div className="text-slate-500">Chargement...</div>
        ) : error ? (
          <div className="text-red-600">{error}</div>
        ) : (
          <div className="space-y-4">
            {!sales.length ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-slate-500">
                Aucune vente pour le moment.
              </div>
            ) : (
              sales.map((sale) => (
                <SaleCard
                  key={sale.id}
                  sale={sale}
                  onDelete={deleteSale}
                  onEdit={setEditingSale}
                />
              ))
            )}
          </div>
        )}
      </div>

      <SaleModal
        open={openCreate}
        mode="create"
        initialData={null}
        onClose={() => setOpenCreate(false)}
        onSaved={loadSales}
      />

      <SaleModal
        open={!!editingSale}
        mode="edit"
        initialData={editingSale}
        onClose={() => setEditingSale(null)}
        onSaved={loadSales}
      />
    </section>
  );
}
