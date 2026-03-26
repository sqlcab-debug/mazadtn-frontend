import LotCard from "../lots/LotCard";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowRight } from "lucide-react";

export default function FeaturedLots({ lots = [], favorites = [], onToggleFavorite }) {
  if (lots.length === 0) return null;

  const favIds = new Set(favorites.map((f) => f.lot_id));

  return (
    <section className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Enchères en vedette</h2>
          <p className="text-sm text-slate-500 mt-1">Les lots les plus populaires du moment</p>
        </div>
        <Link
          to={createPageUrl("Catalogue")}
          className="hidden sm:flex items-center gap-1 text-sm font-medium text-blue-700 hover:text-blue-800 transition"
        >
          Tout voir <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {lots.map((lot) => (
          <LotCard
            key={lot.id}
            lot={lot}
            isFavorite={favIds.has(lot.id)}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </section>
  );
}