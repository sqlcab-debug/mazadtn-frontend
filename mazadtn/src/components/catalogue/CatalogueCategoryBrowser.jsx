import { ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";

function getCategoryName(category) {
  return (
    category.name_fr ||
    category.nameFr ||
    category.label ||
    category.name ||
    "Catégorie"
  );
}

function CountBadge({ value, active = false }) {
  return (
    <span
      className={[
        "inline-flex items-center justify-center min-w-[28px] h-5 px-1.5 rounded-md text-[11px] font-medium",
        active
          ? "bg-slate-800 text-white"
          : "bg-slate-100 text-slate-600",
      ].join(" ")}
    >
      {value}
    </span>
  );
}

export default function CatalogueCategoryBrowser({
  categories,
  countsByCategory,
  activeCategoryId,
  onChangeCategory,
  totalCount,
}) {
  const { parents, childrenByParent } = useMemo(() => {
    const parents = categories
      .filter((c) => !(c.parent_id || c.parentId))
      .sort(
        (a, b) =>
          Number(a.sort_order ?? a.sortOrder ?? 0) -
          Number(b.sort_order ?? b.sortOrder ?? 0)
      );

    const children = categories
      .filter((c) => c.parent_id || c.parentId)
      .sort(
        (a, b) =>
          Number(a.sort_order ?? a.sortOrder ?? 0) -
          Number(b.sort_order ?? b.sortOrder ?? 0)
      );

    const map = {};
    for (const child of children) {
      const parentKey = String(child.parent_id || child.parentId);
      if (!map[parentKey]) map[parentKey] = [];
      map[parentKey].push(child);
    }

    return { parents, childrenByParent: map };
  }, [categories]);

  const [selectedParentId, setSelectedParentId] = useState(null);

  const selectedParent =
    parents.find((p) => String(p.id) === String(selectedParentId)) || null;

  const selectedChildren = selectedParent
    ? childrenByParent[String(selectedParent.id)] || []
    : [];

  const groupedColumns = useMemo(() => {
    if (!selectedChildren.length) return [];

    const desiredColumns = 4;
    const perColumn = Math.ceil(selectedChildren.length / desiredColumns);
    const cols = [];

    for (let i = 0; i < desiredColumns; i++) {
      const slice = selectedChildren.slice(i * perColumn, (i + 1) * perColumn);
      if (slice.length) cols.push(slice);
    }

    return cols;
  }, [selectedChildren]);

  return (
    <div className="rounded-[20px] border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="grid grid-cols-[260px_1fr] min-h-[430px]">
        <aside className="border-r border-slate-200 bg-white">
          <div className="py-2">
            {parents.map((parent) => {
              const parentId = String(parent.id);
              const active = parentId === String(selectedParentId);
              const count = countsByCategory[parentId] || 0;

              return (
                <button
                  key={parentId}
                  type="button"
                  onClick={() => {
                    setSelectedParentId(parentId);
                    onChangeCategory(parentId);
                  }}
                  className={[
                    "w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition",
                    active
                      ? "bg-blue-50 text-slate-900"
                      : "text-slate-800 hover:bg-slate-50",
                  ].join(" ")}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="truncate text-[15px] font-medium">
                      {getCategoryName(parent)}
                    </span>
                    <CountBadge value={count} active={active} />
                  </div>

                  <ChevronRight className="w-4 h-4 shrink-0 text-slate-400" />
                </button>
              );
            })}
          </div>
        </aside>

        <section className="px-7 py-6 bg-white">
          {!selectedParent ? (
            <div className="h-full flex items-start">
              <div>
                <h3 className="text-[20px] font-semibold text-slate-900 mb-2">
                  Toutes les catégories
                </h3>
                <p className="text-slate-500 text-[15px]">
                  Cliquez sur une catégorie à gauche pour afficher ses sous-catégories.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-8">
                <button
                  type="button"
                  onClick={() => onChangeCategory(String(selectedParent.id))}
                  className="text-[15px] font-semibold text-slate-900 underline underline-offset-2 hover:text-blue-700"
                >
                  Voir toute l€™offre {getCategoryName(selectedParent)}
                </button>
                <CountBadge value={countsByCategory[String(selectedParent.id)] || 0} />
              </div>

              {groupedColumns.length === 0 ? (
                <div className="text-slate-500 text-[15px]">
                  Aucune sous-catégorie disponible.
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-x-14 gap-y-8">
                  {groupedColumns.map((column, index) => (
                    <div key={index} className="space-y-4">
                      {column.map((child) => {
                        const childId = String(child.id);
                        const childCount = countsByCategory[childId] || 0;
                        const active = String(activeCategoryId) === childId;

                        return (
                          <button
                            key={childId}
                            type="button"
                            onClick={() => onChangeCategory(childId)}
                            className="block w-full text-left"
                          >
                            <div
                              className={[
                                "inline-flex items-center gap-2 text-[15px] leading-6 transition",
                                active
                                  ? "text-blue-700 font-semibold"
                                  : "text-slate-800 hover:text-blue-700",
                              ].join(" ")}
                            >
                              <span>{getCategoryName(child)}</span>
                              <CountBadge value={childCount} active={active} />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}