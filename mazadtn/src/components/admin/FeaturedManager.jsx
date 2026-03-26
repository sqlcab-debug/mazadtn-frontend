import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, RefreshCcw, Search, Star, StarOff } from "lucide-react";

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

function getLotTitle(lot) {
  return lot?.title || lot?.name || lot?.reference || "Sans titre";
}

function getCategoryName(cat) {
  return cat?.nameFr || cat?.name || cat?.code || "Catégorie";
}

function getLotCategoryId(lot) {
  return (
    lot?.categoryId ||
    lot?.category_id ||
    lot?.category?.id ||
    lot?.category?.uuid ||
    ""
  );
}

function getLotCategoryCode(lot) {
  return (
    lot?.categoryCode ||
    lot?.category_code ||
    lot?.category?.code ||
    ""
  );
}

function lotMatchesCategory(lot, selectedCategoryId, categories) {
  if (!selectedCategoryId) return true;

  const directId = getLotCategoryId(lot);
  if (directId && String(directId) === String(selectedCategoryId)) {
    return true;
  }

  const selectedCategory = categories.find((c) => String(c.id) === String(selectedCategoryId));
  if (!selectedCategory) return false;

  const lotCode = getLotCategoryCode(lot);
  if (lotCode && selectedCategory.code && String(lotCode) === String(selectedCategory.code)) {
    return true;
  }

  const lotName = String(
    lot?.categoryName ||
    lot?.category_name ||
    lot?.category?.nameFr ||
    lot?.category?.name ||
    ""
  ).trim().toLowerCase();

  const selectedNames = [
    selectedCategory.nameFr,
    selectedCategory.name,
    selectedCategory.code,
  ]
    .filter(Boolean)
    .map((v) => String(v).trim().toLowerCase());

  return selectedNames.includes(lotName);
}

export default function FeaturedManager() {
  const [lots, setLots] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const categoryMap = useMemo(() => {
    const map = new Map();
    categories.forEach((c) => map.set(String(c.id), c));
    return map;
  }, [categories]);

  const filteredLots = useMemo(() => {
    const term = search.trim().toLowerCase();

    return [...lots]
      .filter((lot) => {
        if (!lotMatchesCategory(lot, categoryFilter, categories)) {
          return false;
        }

        if (!term) return true;

        const haystack = [
          lot?.title,
          lot?.name,
          lot?.description,
          lot?.reference,
          lot?.location,
          lot?.categoryName,
          lot?.category_name,
          lot?.category?.nameFr,
          lot?.category?.name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return haystack.includes(term);
      })
      .sort((a, b) => {
        if (!!b.featured !== !!a.featured) {
          return Number(!!b.featured) - Number(!!a.featured);
        }

        const aDate = new Date(a.createdAt || a.created_date || 0).getTime();
        const bDate = new Date(b.createdAt || b.created_date || 0).getTime();
        return bDate - aDate;
      });
  }, [lots, search, categoryFilter, categories]);

  const featuredCount = useMemo(
    () => lots.filter((l) => !!l.featured).length,
    [lots],
  );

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
      setError(err.message || "Impossible de charger les données");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleFeatured = async (lot) => {
    try {
      setBusyId(lot.id);
      setError("");

      await apiRequest(`/lots/${lot.id}/featured`, {
        method: "PATCH",
        body: JSON.stringify({
          featured: !lot.featured,
        }),
      });

      setLots((prev) =>
        prev.map((item) =>
          item.id === lot.id ? { ...item, featured: !item.featured } : item
        )
      );
    } catch (err) {
      setError(err.message || "Impossible de changer la mise en avant");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Gestion des lots mis en avant</h2>
          <p className="text-sm text-slate-500">
            Activation locale de la mise en avant depuis le backend NestJS
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-sm px-3 py-2 rounded-lg bg-amber-50 text-amber-700 border border-amber-200">
            Lots en avant : <span className="font-semibold">{featuredCount}</span>
          </div>

          <button
            onClick={loadData}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-slate-50"
          >
            <RefreshCcw className="w-4 h-4" />
            Recharger
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white border rounded-2xl p-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher un lot..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border rounded-lg pl-10 pr-3 py-2"
            />
          </div>

          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {getCategoryName(cat)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b bg-slate-50 text-sm font-medium text-slate-700">
          Liste des lots
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-500">Chargement...</div>
        ) : filteredLots.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">Aucun lot trouvé.</div>
        ) : (
          <div className="divide-y">
            {filteredLots.map((lot) => {
              const category =
                categoryMap.get(String(getLotCategoryId(lot))) ||
                categories.find((c) => c.code && c.code === getLotCategoryCode(lot));

              const imageUrl = lot.imageUrl || lot.image_url || "";

              return (
                <div key={lot.id} className="p-4 flex flex-col md:flex-row gap-4">
                  <div className="w-full md:w-28 h-28 rounded-xl bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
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

                      {category && (
                        <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-600">
                          {getCategoryName(category)}
                        </span>
                      )}

                      <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                        {lot.status || "draft"}
                      </span>

                      {lot.featured && (
                        <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Mis en avant
                        </span>
                      )}
                    </div>

                    <div className="mt-2 text-sm text-slate-500 line-clamp-2">
                      {lot.description || "Aucune description"}
                    </div>

                    <div className="mt-3 text-sm text-slate-600 flex flex-wrap gap-4">
                      <span>Départ: {lot.startingPrice ?? lot.starting_price ?? 0}</span>
                      <span>Courant: {lot.currentPrice ?? lot.current_price ?? 0}</span>
                      <span>Lieu: {lot.location || "-"}</span>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <button
                      onClick={() => toggleFeatured(lot)}
                      disabled={busyId === lot.id}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm ${
                        lot.featured
                          ? "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100"
                          : "hover:bg-slate-50"
                      } disabled:opacity-60`}
                    >
                      {lot.featured ? (
                        <>
                          <StarOff className="w-4 h-4" />
                          Retirer
                        </>
                      ) : (
                        <>
                          <Star className="w-4 h-4" />
                          Mettre en avant
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}