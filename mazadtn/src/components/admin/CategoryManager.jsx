import { useEffect, useMemo, useState } from "react";
import { Edit2, Plus, RefreshCcw, Save, ToggleLeft, ToggleRight, Trash2, X } from "lucide-react";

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

function slugify(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

const emptyForm = {
  code: "",
  nameFr: "",
  nameAr: "",
  nameEn: "",
  sortOrder: 0,
  isActive: true,
};

export default function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const sortedCategories = useMemo(() => {
    return [...categories].sort((a, b) => {
      if ((a.sortOrder ?? 0) !== (b.sortOrder ?? 0)) {
        return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
      }
      return String(a.nameFr || "").localeCompare(String(b.nameFr || ""));
    });
  }, [categories]);

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await apiRequest("/categories");
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Impossible de charger les catégories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      code: cat.code || "",
      nameFr: cat.nameFr || "",
      nameAr: cat.nameAr || "",
      nameEn: cat.nameEn || "",
      sortOrder: cat.sortOrder ?? 0,
      isActive: !!cat.isActive,
    });
  };

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();

    if (!form.nameFr.trim()) {
      setError("Le nom français est obligatoire");
      return;
    }

    const payload = {
      nameFr: form.nameFr.trim(),
      nameAr: form.nameAr?.trim() || null,
      nameEn: form.nameEn?.trim() || null,
      sortOrder: Number(form.sortOrder || 0),
      isActive: !!form.isActive,
    };

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await apiRequest(`/categories/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      resetForm();
      await loadCategories();
    } catch (err) {
      setError(err.message || "Impossible d'enregistrer la catégorie");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (cat) => {
    try {
      setError("");
      await apiRequest(`/categories/${cat.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          isActive: !cat.isActive,
        }),
      });
      await loadCategories();
    } catch (err) {
      setError(err.message || "Impossible de modifier le statut");
    }
  };

  const handleDelete = async (cat) => {
    const ok = window.confirm(`Supprimer la catégorie "${cat.nameFr}" ?`);
    if (!ok) return;

    try {
      setError("");
      await apiRequest(`/categories/${cat.id}`, {
        method: "DELETE",
      });
      await loadCategories();
    } catch (err) {
      setError(err.message || "Impossible de supprimer la catégorie");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Gestion des catégories</h2>
          <p className="text-sm text-slate-500">
            CRUD local connecté au backend NestJS
          </p>
        </div>

        <button
          onClick={loadCategories}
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

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-1">
          <form
            onSubmit={handleCreateOrUpdate}
            className="bg-slate-50 border rounded-2xl p-4 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">
                {editingId ? "Modifier la catégorie" : "Nouvelle catégorie"}
              </h3>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
                >
                  <X className="w-4 h-4" />
                  Annuler
                </button>
              )}
            </div>

            <div>
              <label className="block text-sm mb-1">Code</label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm((s) => ({ ...s, code: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="vehicules"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Nom FR *</label>
              <input
                type="text"
                value={form.nameFr}
                onChange={(e) => setForm((s) => ({ ...s, nameFr: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="Véhicules"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Nom AR</label>
              <input
                type="text"
                value={form.nameAr}
                onChange={(e) => setForm((s) => ({ ...s, nameAr: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="Ù…Ø±ÙƒØ¨Ø§Øª"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Nom EN</label>
              <input
                type="text"
                value={form.nameEn}
                onChange={(e) => setForm((s) => ({ ...s, nameEn: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="Vehicles"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Ordre</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm((s) => ({ ...s, sortOrder: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((s) => ({ ...s, isActive: e.target.checked }))}
              />
              Catégorie active
            </label>

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {saving ? "Enregistrement..." : editingId ? "Mettre à jour" : "Créer"}
            </button>
          </form>
        </div>

        <div className="xl:col-span-2">
          <div className="bg-white border rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b bg-slate-50 text-sm font-medium text-slate-700">
              Liste des catégories
            </div>

            {loading ? (
              <div className="p-6 text-sm text-slate-500">Chargement...</div>
            ) : sortedCategories.length === 0 ? (
              <div className="p-6 text-sm text-slate-500">Aucune catégorie.</div>
            ) : (
              <div className="divide-y">
                {sortedCategories.map((cat) => (
                  <div
                    key={cat.id}
                    className="p-4 flex flex-col md:flex-row md:items-center gap-4 md:gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-slate-900">{cat.nameFr}</h4>
                        <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-600">
                          {cat.code}
                        </span>
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            cat.isActive
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {cat.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <div className="mt-1 text-sm text-slate-500 flex flex-wrap gap-3">
                        <span>AR: {cat.nameAr || "-"}</span>
                        <span>EN: {cat.nameEn || "-"}</span>
                        <span>Ordre: {cat.sortOrder ?? 0}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => startEdit(cat)}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-slate-50"
                      >
                        <Edit2 className="w-4 h-4" />
                        Modifier
                      </button>

                      <button
                        onClick={() => toggleActive(cat)}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-slate-50"
                      >
                        {cat.isActive ? (
                          <ToggleRight className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <ToggleLeft className="w-4 h-4 text-slate-500" />
                        )}
                        {cat.isActive ? "Désactiver" : "Activer"}
                      </button>

                      <button
                        onClick={() => handleDelete(cat)}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-red-200 text-sm text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                        Supprimer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
