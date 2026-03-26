import LotCard from "../lots/LotCard";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowRight, Flame, Star } from "lucide-react";

export default function FeaturedSection({ featuredLots = [], recentLots = [], favorites = [], onToggleFavorite }) {
  const favIds = new Set(favorites.map((f) => f.lot_id));

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-12">
      {/* Lots à la une */}
      {featuredLots.length > 0 && (
        <section>
          <div className="flex items-end justify-between mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="bg-amber-100 rounded-lg p-1.5">
                  <Star className="w-4 h-4 text-amber-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Lots à la une</h2>
              </div>
              <p className="text-sm text-slate-500">Sélection exclusive mise en avant par nos équipes</p>
            </div>
            <Link to={createPageUrl("Catalogue") + "?featured=true"} className="hidden sm:flex items-center gap-1 text-sm font-medium text-amber-600 hover:text-amber-700 transition">
              Voir tous <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Featured cards - larger hero style */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredLots.slice(0, 3).map((lot, i) => (
              <div key={lot.id} className={`relative ${i === 0 ? "sm:col-span-2 lg:col-span-1" : ""}`}>
                <div className="absolute top-3 left-3 z-10 flex items-center gap-1 bg-amber-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow">
                  <Star className="w-2.5 h-2.5" /> Ã€ LA UNE
                </div>
                <LotCard lot={lot} isFavorite={favIds.has(lot.id)} onToggleFavorite={onToggleFavorite} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Enchères populaires */}
      {recentLots.length > 0 && (
        <section>
          <div className="flex items-end justify-between mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="bg-blue-100 rounded-lg p-1.5">
                  <Flame className="w-4 h-4 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Enchères populaires</h2>
              </div>
              <p className="text-sm text-slate-500">Les lots les plus actifs du moment</p>
            </div>
            <Link to={createPageUrl("Catalogue")} className="hidden sm:flex items-center gap-1 text-sm font-medium text-blue-700 hover:text-blue-800 transition">
              Tout voir <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {recentLots.map((lot) => (
              <LotCard key={lot.id} lot={lot} isFavorite={favIds.has(lot.id)} onToggleFavorite={onToggleFavorite} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}