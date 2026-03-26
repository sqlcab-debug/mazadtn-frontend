import { useEffect, useMemo, useState } from "react";
import CatalogueSidebar from "../components/catalogue/CatalogueSidebar";
import CatalogueToolbar from "../components/catalogue/CatalogueToolbar";
import LotCatalogueCard from "../components/catalogue/LotCatalogueCard";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
const PAGE_SIZE = 6;

const ALLOWED_PARENT_CODES = [
  "catalogue-vehicules",
  "catalogue-immobilier",
  "catalogue-equipements-industriels",
  "catalogue-informatique-electronique",
  "catalogue-mobilier-decoration",
  "catalogue-agriculture-elevage",
  "catalogue-materiel-medical",
  "catalogue-outillage-btp",
  "catalogue-textile-habillement",
  "catalogue-cuisine-electromenager",
  "catalogue-divers",
  "catalogue-sport-loisirs",
];

const FALLBACK_PARENT_BY_PREFIX = [
  { prefix: "vehicules-transport-", parentCode: "catalogue-vehicules" },
  { prefix: "agriculture-espaces-verts-", parentCode: "catalogue-agriculture-elevage" },
  { prefix: "cuisine-electromenager-", parentCode: "catalogue-cuisine-electromenager" },
  { prefix: "multimedia-", parentCode: "catalogue-informatique-electronique" },
  { prefix: "mobilier-", parentCode: "catalogue-mobilier-decoration" },
  { prefix: "materiels-travaux-publics-", parentCode: "catalogue-outillage-btp" },
  { prefix: "materiels-industriels-", parentCode: "catalogue-equipements-industriels" },
  { prefix: "sports-loisirs-", parentCode: "catalogue-sport-loisirs" },
  { prefix: "autres-materiels-", parentCode: "catalogue-divers" },
];

async function apiRequest(path) {
  const res = await fetch(`${API_BASE}${path}`);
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

function normalizeArray(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.value)) return data.value;
  return [];
}

function loadFavorites() {
  try {
    return JSON.parse(localStorage.getItem("catalogue_favorites") || "[]");
  } catch {
    return [];
  }
}

function getCategoryName(category) {
  return (
    category?.name_fr ||
    category?.nameFr ||
    category?.label ||
    category?.name ||
    ""
  );
}

function getCategoryCode(category) {
  return String(category?.code || "");
}

function getCategoryId(category) {
  return String(category?.id || "");
}

function resolveParentId(category, parentsByCode) {
  const directParentId = category?.parentId ?? category?.parent_id ?? null;
  if (directParentId) return String(directParentId);

  const code = getCategoryCode(category);
  const fallback = FALLBACK_PARENT_BY_PREFIX.find((x) => code.startsWith(x.prefix));
  if (!fallback) return null;

  const parent = parentsByCode[fallback.parentCode];
  return parent ? getCategoryId(parent) : null;
}

export default function Catalogue() {
  const [categories, setCategories] = useState([]);
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeCategoryId, setActiveCategoryId] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [page, setPage] = useState(1);
  const [favorites, setFavorites] = useState(loadFavorites);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError("");

        const [categoriesData, lotsData] = await Promise.all([
          apiRequest("/categories"),
          apiRequest("/lots"),
        ]);

        setCategories(normalizeArray(categoriesData));
        setLots(normalizeArray(lotsData));
      } catch (err) {
        setError(err.message || "Impossible de charger le catalogue");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  useEffect(() => {
    localStorage.setItem("catalogue_favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    setPage(1);
  }, [activeCategoryId, search, sortBy]);

  function toggleFavorite(lotId) {
    setFavorites((prev) =>
      prev.includes(lotId) ? prev.filter((id) => id !== lotId) : [...prev, lotId]
    );
  }

  const categoryMap = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[getCategoryId(c)] = c;
    });
    return map;
  }, [categories]);

  const parentsByCode = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      const code = getCategoryCode(c);
      if (ALLOWED_PARENT_CODES.includes(code)) {
        map[code] = c;
      }
    });
    return map;
  }, [categories]);

  const countsByCategory = useMemo(() => {
    const map = {};

    lots.forEach((lot) => {
      const lotCategoryId = String(lot.categoryId || lot.category_id || "");
      if (!lotCategoryId) return;

      map[lotCategoryId] = (map[lotCategoryId] || 0) + 1;

      const category = categoryMap[lotCategoryId];
      if (!category) return;

      const parentId = resolveParentId(category, parentsByCode);
      if (parentId) {
        map[parentId] = (map[parentId] || 0) + 1;
      }
    });

    return map;
  }, [lots, categoryMap, parentsByCode]);

  const activeCategory = activeCategoryId !== "all" ? categoryMap[String(activeCategoryId)] : null;

  const activeParentCategory = useMemo(() => {
    if (!activeCategory) return null;

    const activeCode = getCategoryCode(activeCategory);
    if (ALLOWED_PARENT_CODES.includes(activeCode)) return activeCategory;

    const parentId = resolveParentId(activeCategory, parentsByCode);
    if (!parentId) return null;

    return categoryMap[parentId] || null;
  }, [activeCategory, parentsByCode, categoryMap]);

  const breadcrumbItems = useMemo(() => {
    const items = [{ label: "Catalogue", id: "all" }];

    if (!activeCategory || activeCategoryId === "all") return items;

    if (activeParentCategory) {
      items.push({
        label: getCategoryName(activeParentCategory),
        id: getCategoryId(activeParentCategory),
      });
    }

    const activeId = getCategoryId(activeCategory);
    const parentId = activeParentCategory ? getCategoryId(activeParentCategory) : null;

    if (activeId && activeId !== parentId) {
      items.push({
        label: getCategoryName(activeCategory),
        id: activeId,
      });
    }

    return items;
  }, [activeCategory, activeParentCategory, activeCategoryId]);

  const activeCategoryName =
    activeCategoryId === "all"
      ? "Catalogue des enchères"
      : getCategoryName(activeCategory) || "Catalogue des enchères";

  const filteredLots = useMemo(() => {
    let result = [...lots];

    if (activeCategoryId !== "all") {
      result = result.filter((lot) => {
        const lotCategoryId = String(lot.categoryId || lot.category_id || "");
        if (!lotCategoryId) return false;

        if (lotCategoryId === String(activeCategoryId)) return true;

        const lotCategory = categoryMap[lotCategoryId];
        if (!lotCategory) return false;

        const parentId = resolveParentId(lotCategory, parentsByCode);
        return parentId === String(activeCategoryId);
      });
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter((lot) =>
        [
          lot.title,
          lot.description,
          lot.reference,
          lot.locationCity,
          lot.location_city,
          lot.locationGovernorate,
          lot.location_governorate,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }

    if (sortBy === "price_asc") {
      result.sort((a, b) => Number(a.currentPrice ?? a.current_price ?? 0) - Number(b.currentPrice ?? b.current_price ?? 0));
    } else if (sortBy === "price_desc") {
      result.sort((a, b) => Number(b.currentPrice ?? b.current_price ?? 0) - Number(a.currentPrice ?? a.current_price ?? 0));
    } else if (sortBy === "ending") {
      result.sort((a, b) => new Date(a.endsAt || a.ends_at || 0) - new Date(b.endsAt || b.ends_at || 0));
    } else {
      result.sort((a, b) => new Date(b.createdAt || b.created_at || 0) - new Date(a.createdAt || a.created_at || 0));
    }

    return result;
  }, [lots, activeCategoryId, search, sortBy, categoryMap, parentsByCode]);

  const totalPages = Math.max(1, Math.ceil(filteredLots.length / PAGE_SIZE));
  const pagedLots = filteredLots.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="min-h-[calc(100vh-120px)] bg-[#f7f8fb]">
      <div className="max-w-[1480px] mx-auto px-4 py-8">
        <div className="flex items-start gap-6">
          <CatalogueSidebar
            categories={categories}
            activeCategoryId={activeCategoryId}
            onChangeCategory={setActiveCategoryId}
            countsByCategory={countsByCategory}
            totalCount={lots.length}
          />

          <section className="flex-1 min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-slate-500">
              {breadcrumbItems.map((item, index) => (
                <div key={`${item.id}-${index}`} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveCategoryId(item.id)}
                    className="hover:text-blue-700 transition"
                  >
                    {item.label}
                  </button>
                  {index < breadcrumbItems.length - 1 && (
                    <span className="text-slate-300">/</span>
                  )}
                </div>
              ))}
            </div>

            <div className="mb-4">
              <h1 className="text-[24px] font-semibold text-slate-900 mb-2">
                {activeCategoryName}
              </h1>
              <div className="text-sm text-slate-500">
                {filteredLots.length} lot(s) disponible(s)
              </div>
            </div>

            <CatalogueToolbar
              search={search}
              onSearchChange={setSearch}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />

            <div className="mt-6">
              {loading ? (
                <div className="rounded-[22px] border border-slate-200 bg-white shadow-sm px-6 py-12 text-slate-500">
                  Chargement du catalogue...
                </div>
              ) : error ? (
                <div className="rounded-[22px] border border-red-200 bg-red-50 shadow-sm px-6 py-12 text-red-600">
                  {error}
                </div>
              ) : filteredLots.length === 0 ? (
                <div className="rounded-[22px] border border-dashed border-slate-300 bg-white shadow-sm px-6 py-12 text-slate-500">
                  Aucun lot trouvé.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {pagedLots.map((lot) => (
                      <LotCatalogueCard
                        key={lot.id}
                        lot={lot}
                        isFavorite={favorites.includes(lot.id)}
                        onToggleFavorite={toggleFavorite}
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-center gap-3 mt-8">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="h-10 px-4 rounded-xl border border-slate-300 bg-white disabled:opacity-50"
                    >
                      Précédent
                    </button>

                    <div className="text-sm text-slate-600">
                      Page {page} / {totalPages}
                    </div>

                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="h-10 px-4 rounded-xl border border-slate-300 bg-white disabled:opacity-50"
                    >
                      Suivant
                    </button>
                  </div>
                </>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
