import { ChevronDown, ChevronRight, LayoutGrid } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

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

function getCategoryName(category) {
  return (
    category.name_fr ||
    category.nameFr ||
    category.label ||
    category.name ||
    "Catégorie"
  );
}

function getCode(category) {
  return String(category?.code || "");
}

function getId(category) {
  return String(category?.id || "");
}

function resolveParentId(category, parentsByCode) {
  const directParentId = category?.parentId ?? category?.parent_id ?? null;
  if (directParentId) return String(directParentId);

  const code = getCode(category);
  const fallback = FALLBACK_PARENT_BY_PREFIX.find((x) => code.startsWith(x.prefix));
  if (!fallback) return null;

  const parent = parentsByCode[fallback.parentCode];
  return parent ? getId(parent) : null;
}

function CountBadge({ value, active = false }) {
  return (
    <span
      className={[
        "inline-flex items-center justify-center min-w-[28px] h-5 px-1.5 rounded-md text-[11px] font-medium",
        active
          ? "bg-blue-600 text-white"
          : "bg-slate-100 text-slate-600",
      ].join(" ")}
    >
      {value}
    </span>
  );
}

export default function CatalogueSidebar({
  categories,
  activeCategoryId,
  onChangeCategory,
  countsByCategory,
  totalCount,
}) {
  const [openParentId, setOpenParentId] = useState(null);

  const { parents, childrenByParent } = useMemo(() => {
    const parents = categories
      .filter((c) => {
        const code = getCode(c);
        const isActive = c.is_active ?? c.isActive ?? true;
        return ALLOWED_PARENT_CODES.includes(code) && isActive;
      })
      .sort(
        (a, b) =>
          Number(a.sort_order ?? a.sortOrder ?? 0) -
          Number(b.sort_order ?? b.sortOrder ?? 0)
      );

    const parentsByCode = {};
    for (const parent of parents) {
      parentsByCode[getCode(parent)] = parent;
    }

    const grouped = {};

    for (const category of categories) {
      const id = getId(category);
      const code = getCode(category);
      const isActive = category.is_active ?? category.isActive ?? true;

      if (!id || !code || !isActive) continue;
      if (ALLOWED_PARENT_CODES.includes(code)) continue;

      const parentId = resolveParentId(category, parentsByCode);
      if (!parentId) continue;

      if (!grouped[parentId]) grouped[parentId] = [];
      grouped[parentId].push(category);
    }

    Object.keys(grouped).forEach((parentId) => {
      grouped[parentId].sort(
        (a, b) =>
          Number(a.sort_order ?? a.sortOrder ?? 0) -
          Number(b.sort_order ?? b.sortOrder ?? 0)
      );
    });

    return { parents, childrenByParent: grouped };
  }, [categories]);

  useEffect(() => {
    if (activeCategoryId === "all") return;

    const active = categories.find((c) => getId(c) === String(activeCategoryId));
    if (!active) return;

    const activeId = getId(active);
    const activeCode = getCode(active);

    const isParent = ALLOWED_PARENT_CODES.includes(activeCode);
    if (isParent) {
      setOpenParentId(activeId);
      return;
    }

    for (const [parentId, children] of Object.entries(childrenByParent)) {
      if (children.some((x) => getId(x) === activeId)) {
        setOpenParentId(parentId);
        return;
      }
    }
  }, [activeCategoryId, categories, childrenByParent]);

  function handleParentClick(parentId) {
    setOpenParentId((prev) => (String(prev) === String(parentId) ? null : parentId));
    onChangeCategory(parentId);
  }

  return (
    <aside className="w-[260px] shrink-0">
      <div className="rounded-[22px] border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="px-4 py-4 border-b border-slate-100 bg-slate-50">
          <h3 className="text-[16px] font-semibold text-slate-800">Catégories</h3>
        </div>

        <div className="py-2">
          <button
            type="button"
            onClick={() => {
              setOpenParentId(null);
              onChangeCategory("all");
            }}
            className={[
              "w-full flex items-center justify-between px-4 py-3 text-left transition",
              activeCategoryId === "all"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-700 hover:bg-slate-50",
            ].join(" ")}
          >
            <span className="flex items-center gap-3 min-w-0">
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <span className="truncate">Tous les lots</span>
            </span>
            <CountBadge value={totalCount} active={activeCategoryId === "all"} />
          </button>

          {parents.map((category) => {
            const categoryId = getId(category);
            const isOpen = String(openParentId) === categoryId;
            const isActiveParent = String(activeCategoryId) === categoryId;
            const count = countsByCategory[categoryId] || 0;
            const children = childrenByParent[categoryId] || [];

            return (
              <div key={categoryId}>
                <button
                  type="button"
                  onClick={() => handleParentClick(categoryId)}
                  className={[
                    "w-full flex items-center justify-between px-4 py-3 text-left transition",
                    isActiveParent
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-700 hover:bg-slate-50",
                  ].join(" ")}
                >
                  <span className="truncate pr-2 font-medium">{getCategoryName(category)}</span>

                  <span className="flex items-center gap-2 shrink-0">
                    <CountBadge value={count} active={isActiveParent} />
                    {children.length > 0 ? (
                      isOpen ? (
                        <ChevronDown className="w-4 h-4 text-slate-300" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                      )
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-200" />
                    )}
                  </span>
                </button>

                <div
                  className={[
                    "overflow-hidden transition-all duration-200 ease-out",
                    isOpen && children.length > 0 ? "max-h-[1200px] opacity-100" : "max-h-0 opacity-0",
                  ].join(" ")}
                >
                  {children.length > 0 && (
                    <div className="pb-2">
                      {children.map((child) => {
                        const childId = getId(child);
                        const childActive = String(activeCategoryId) === childId;
                        const childCount = countsByCategory[childId] || 0;

                        return (
                          <button
                            key={childId}
                            type="button"
                            onClick={() => onChangeCategory(childId)}
                            className={[
                              "w-full flex items-center justify-between px-8 py-2.5 text-left text-sm transition",
                              childActive
                                ? "bg-slate-100 text-blue-700 font-medium"
                                : "text-slate-600 hover:bg-slate-50",
                            ].join(" ")}
                          >
                            <span className="truncate pr-2">{getCategoryName(child)}</span>
                            <CountBadge value={childCount} active={childActive} />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
