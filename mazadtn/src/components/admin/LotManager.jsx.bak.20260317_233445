import { useEffect, useMemo, useState } from "react";
import {
  Edit2,
  ImagePlus,
  Plus,
  RefreshCcw,
  Save,
  Star,
  Trash2,
  Upload,
  X,
  CheckCircle2,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      ...(options.isFormData
        ? {}
        : {
            "Content-Type": "application/json",
          }),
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

const emptyForm = {
  title: "",
  description: "",
  categoryId: "",
  startingPrice: 0,
  currentPrice: 0,
  reservePrice: 0,
  imageUrl: "",
  location: "",
  status: "draft",
  featured: false,
};

const STATUS_OPTIONS = [
  { value: "draft", label: "Brouillon" },
  { value: "active", label: "Actif" },
  { value: "closed", label: "Clôturé" },
  { value: "cancelled", label: "Annulé" },
  { value: "unsold", label: "Invendu" },
];

function getCategoryName(cat) {
  return cat?.nameFr || cat?.name || cat?.code || "Catégorie";
}

function getLotTitle(lot) {
  return lot?.title || lot?.name || "Sans titre";
}

export default function LotManager({ user }) {
  const [lots, setLots] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const categoryMap = useMemo(() => {
    const map = new Map();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const sortedLots = useMemo(() => {
    return [...lots].sort((a, b) => {
      const aDate = new Date(a.createdAt || a.created_date || 0).getTime();
      const bDate = new Date(b.createdAt || b.created_date || 0).getTime();
      return bDate - aDate;
    });
  }, [lots]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [lotsData, categoriesData] = await Promise.all([
        apiRequest("/lots"),
        apiRequest("/categories"),
      ]);

      setLots(Array.isArray(lotsData) ? lotsData : []);
      setCategories(Array.isArray(categoriesData) ? categoriesData : []);
    } catch (err) {
      setError(err.message || "Impossible de charger les lots");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const startEdit = (lot) => {
    setEditingId(lot.id);
    setForm({
      title: lot.title || lot.name || "",
      description: lot.description || "",
      categoryId: lot.categoryId || lot.category_id || "",
      startingPrice: lot.startingPrice ?? lot.starting_price ?? 0,
      currentPrice: lot.currentPrice ?? lot.current_price ?? 0,
      reservePrice: lot.reservePrice ?? lot.reserve_price ?? 0,
      imageUrl: lot.imageUrl || lot.image_url || "",
      location:
        lot.location ||
        [lot.locationCity, lot.locationGovernorate].filter(Boolean).join(", "),
      status: lot.status || "draft",
      featured: !!lot.featured,
    });
  };

  const handleUploadImage = async (file) => {
    if (!file) return;

    try {
      setUploading(true);
      setError("");

      const formData = new FormData();
      formData.append("file", file);

      const data = await apiRequest("/uploads/image", {
        method: "POST",
        body: formData,
        isFormData: true,
      });

      setForm((s) => ({
        ...s,
        imageUrl: data.fileUrl || "",
      }));
    } catch (err) {
      setError(err.message || "Impossible d'uploader l'image");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      setError("Le titre du lot est obligatoire");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description?.trim() || "",
      categoryId: form.categoryId || null,
      startingPrice: Number(form.startingPrice || 0),
      currentPrice: Number(form.currentPrice || 0),
      reservePrice: Number(form.reservePrice || 0),
      imageUrl: form.imageUrl?.trim() || "",
      location: form.location?.trim() || "",
      status: form.status || "draft",
      featured: !!form.featured,
      createdBy: user?.email || null,
      sellerEmail: user?.email || null,
      sellerName: user?.full_name || user?.email || null,
    };

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await apiRequest(`/lots/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/lots", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(err.message || "Impossible d'enregistrer le lot");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (lot) => {
    const ok = window.confirm(`Supprimer le lot "${getLotTitle(lot)}" ?`);
    if (!ok) return;

    try {
      setError("");
      await apiRequest(`/lots/${lot.id}`, {
        method: "DELETE",
      });
      await loadData();
    } catch (err) {
      setError(err.message || "Impossible de supprimer le lot");
    }
  };

  const changeStatus = async (lot, status) => {
    try {
      setError("");
      await apiRequest(`/lots/${lot.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadData();
    } catch (err) {
      setError(err.message || "Impossible de changer le statut");
    }
  };

  const toggleFeatured = async (lot) => {
    try {
      setError("");
      await apiRequest(`/lots/${lot.id}/featured`, {
        method: "PATCH",
        body: JSON.stringify({ featured: !lot.featured }),
      });
      await loadData();
    } catch (err) {
      setError(err.message || "Impossible de changer la mise en avant");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Gestion des lots</h2>
          <p className="text-sm text-slate-500">
            CRUD local connecté au backend NestJS
          </p>
        </div>

        <button
          onClick={loadData}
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
            onSubmit={handleSave}
            className="bg-slate-50 border rounded-2xl p-4 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">
                {editingId ? "Modifier le lot" : "Nouveau lot"}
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
              <label className="block text-sm mb-1">Titre *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="Appartement S+2 à Nabeul"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2 min-h-28"
                placeholder="Description du lot"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Catégorie</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm((s) => ({ ...s, categoryId: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
              >
                <option value="">-- Choisir --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {getCategoryName(cat)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm mb-1">Prix départ</label>
                <input
                  type="number"
                  value={form.startingPrice}
                  onChange={(e) => setForm((s) => ({ ...s, startingPrice: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm mb-1">Prix courant</label>
                <input
                  type="number"
                  value={form.currentPrice}
                  onChange={(e) => setForm((s) => ({ ...s, currentPrice: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm mb-1">Prix réserve</label>
                <input
                  type="number"
                  value={form.reservePrice}
                  onChange={(e) => setForm((s) => ({ ...s, reservePrice: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm mb-1">Image principale</label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm((s) => ({ ...s, imageUrl: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="http://localhost:3000/uploads/..."
                />

                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm cursor-pointer hover:bg-slate-50">
                  <Upload className="w-4 h-4" />
                  {uploading ? "Upload..." : "Choisir"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUploadImage(e.target.files?.[0])}
                  />
                </label>
              </div>

              {form.imageUrl && (
                <div className="rounded-xl border bg-white p-3">
                  <div className="text-xs text-slate-500 mb-2 inline-flex items-center gap-2">
                    <ImagePlus className="w-4 h-4" />
                    Aperçu image
                  </div>
                  <img
                    src={form.imageUrl}
                    alt="Preview"
                    className="w-full max-h-60 object-cover rounded-lg"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm mb-1">Lieu</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((s) => ({ ...s, location: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="Nabeul"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Statut</label>
              <select
                value={form.status}
                onChange={(e) => setForm((s) => ({ ...s, status: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((s) => ({ ...s, featured: e.target.checked }))}
              />
              Mise en avant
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
              Liste des lots
            </div>

            {loading ? (
              <div className="p-6 text-sm text-slate-500">Chargement...</div>
            ) : sortedLots.length === 0 ? (
              <div className="p-6 text-sm text-slate-500">Aucun lot.</div>
            ) : (
              <div className="divide-y">
                {sortedLots.map((lot) => {
                  const catId = lot.categoryId || lot.category_id;
                  const category = categoryMap.get(catId);
                  const imageUrl = lot.imageUrl || lot.image_url || "";

                  return (
                    <div
                      key={lot.id}
                      className="p-4 flex flex-col gap-4"
                    >
                      <div className="flex gap-4">
                        <div className="w-24 h-24 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={getLotTitle(lot)}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-xs text-slate-400">Aucune image</span>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-semibold text-slate-900">
                              {getLotTitle(lot)}
                            </h4>

                            <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-600">
                              {category ? getCategoryName(category) : "Sans catégorie"}
                            </span>

                            <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                              {lot.status || "draft"}
                            </span>

                            {lot.featured && (
                              <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700">
                                En avant
                              </span>
                            )}
                          </div>

                          <div className="mt-1 text-sm text-slate-500 line-clamp-2">
                            {lot.description || "Aucune description"}
                          </div>

                          <div className="mt-2 text-sm text-slate-600 flex flex-wrap gap-4">
                            <span>Départ: {lot.startingPrice ?? lot.starting_price ?? 0}</span>
                            <span>Courant: {lot.currentPrice ?? lot.current_price ?? 0}</span>
                            <span>Réserve: {lot.reservePrice ?? lot.reserve_price ?? 0}</span>
                            <span>Lieu: {lot.location || lot.locationCity || "-"}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col md:flex-row md:items-center gap-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          {STATUS_OPTIONS.map((opt) => (
                            <button
                              key={opt.value}
                              onClick={() => changeStatus(lot, opt.value)}
                              className={`px-3 py-2 rounded-lg border text-sm ${
                                (lot.status || "draft") === opt.value
                                  ? "bg-blue-50 border-blue-200 text-blue-700"
                                  : "hover:bg-slate-50"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>

                        <div className="md:ml-auto flex items-center gap-2 flex-wrap">
                          <button
                            onClick={() => startEdit(lot)}
                            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-slate-50"
                          >
                            <Edit2 className="w-4 h-4" />
                            Modifier
                          </button>

                          <button
                            onClick={() => toggleFeatured(lot)}
                            className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm ${
                              lot.featured
                                ? "bg-amber-50 border-amber-200 text-amber-700"
                                : "hover:bg-slate-50"
                            }`}
                          >
                            {lot.featured ? <CheckCircle2 className="w-4 h-4" /> : <Star className="w-4 h-4" />}
                            {lot.featured ? "Retirer mise en avant" : "Mettre en avant"}
                          </button>

                          <button
                            onClick={() => handleDelete(lot)}
                            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-red-200 text-sm text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                            Supprimer
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}