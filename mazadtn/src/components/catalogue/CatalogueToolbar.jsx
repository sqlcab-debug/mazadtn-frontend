import { ArrowUpDown, Search, SlidersHorizontal } from "lucide-react";

export default function CatalogueToolbar({
  search,
  onSearchChange,
  sortBy,
  onSortChange,
}) {
  return (
    <div className="rounded-[22px] border border-slate-200 bg-white shadow-sm p-4">
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Rechercher..."
            className="w-full h-12 rounded-2xl border border-slate-300 bg-slate-50 pl-12 pr-4 text-[15px] outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="relative">
            <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="h-12 min-w-[190px] rounded-2xl border border-slate-300 bg-slate-50 pl-10 pr-10 text-[15px] outline-none"
            >
              <option value="recent">Plus récents</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
              <option value="ending">Fin proche</option>
            </select>
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-2 h-12 px-5 rounded-2xl border border-slate-300 bg-slate-50 text-slate-700"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filtres
          </button>
        </div>
      </div>
    </div>
  );
}