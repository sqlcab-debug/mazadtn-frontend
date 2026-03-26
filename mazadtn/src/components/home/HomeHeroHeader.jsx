import { Search } from "lucide-react";
import { Link } from "react-router-dom";
import HeaderAuthActions from "../common/HeaderAuthActions";

export default function HomeHeroHeader({ search, setSearch, onSearchSubmit }) {
  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") {
      onSearchSubmit?.();
    }
  };

  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-[1400px] mx-auto px-4 py-4">
        <div className="flex flex-col xl:flex-row xl:items-center gap-4 xl:gap-6">
          <div className="flex items-center gap-3 min-w-[220px]">
            <div className="w-14 h-14 rounded-xl bg-white flex items-center justify-center shadow-sm border border-slate-200 overflow-hidden">
              <img
                src="/logo192.png"
                alt="MazadTN"
                className="w-12 h-12 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>

            <div>
              <div className="text-[15px] font-bold text-slate-900">MazadTN</div>
              <div className="text-sm text-slate-500">Enchères en ligne</div>
            </div>
          </div>

          <div className="flex-1">
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch?.(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Rechercher un lot, véhicule, équipement..."
                className="w-full h-12 rounded-2xl border border-slate-300 bg-slate-50 pl-12 pr-4 text-sm outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap xl:flex-nowrap">
            <button className="px-3 h-10 rounded-xl border border-slate-300 bg-white text-sm text-slate-700 hover:bg-slate-50">
              TN عربي
            </button>

            <HeaderAuthActions />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 md:gap-4 text-sm">
          <Link
            to="/"
            className="px-4 py-2 rounded-xl bg-blue-50 text-blue-700 font-medium"
          >
            Accueil
          </Link>

          <Link
            to="/catalogue"
            className="px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100"
          >
            Catalogue
          </Link>

          <Link
            to="/sellers"
            className="px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100"
          >
            Vendeurs
          </Link>

          <Link
            to="/how-it-works"
            className="px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100"
          >
            Comment ça marche
          </Link>
        </div>
      </div>
    </div>
  );
}
