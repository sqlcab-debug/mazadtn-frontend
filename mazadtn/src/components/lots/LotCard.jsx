import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Heart, MapPin, Gavel } from "lucide-react";
import CountdownTimer from "../common/CountdownTimer";

export default function LotCard({ lot, isFavorite, onToggleFavorite }) {
  const mainImage = lot.images?.[0] || "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=300&fit=crop";

  const conditionLabels = {
    neuf: "Neuf",
    tres_bon: "Très bon",
    bon: "Bon",
    moyen: "Moyen",
    a_reparer: "Ã€ réparer",
  };

  return (
    <div className="lot-card group bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300">
      <Link to={createPageUrl("LotDetail") + `?id=${lot.id}`}>
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          <img
            src={mainImage}
            alt={lot.title}
            className="lot-image w-full h-full object-cover"
          />
          {lot.status === "active" && (
            <div className="absolute top-3 left-3">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-500 text-white text-[10px] font-semibold uppercase tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                En cours
              </span>
            </div>
          )}
          {lot.condition && (
            <div className="absolute bottom-3 left-3">
              <span className="px-2 py-0.5 rounded-md bg-black/60 text-white text-[10px] backdrop-blur-sm">
                {conditionLabels[lot.condition] || lot.condition}
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            {lot.reference && (
              <p className="text-[10px] text-slate-400 font-mono mb-0.5">{lot.reference}</p>
            )}
            <Link to={createPageUrl("LotDetail") + `?id=${lot.id}`}>
              <h3 className="font-semibold text-sm text-slate-900 line-clamp-2 hover:text-blue-700 transition">
                {lot.title}
              </h3>
            </Link>
          </div>
          {onToggleFavorite && (
            <button
              onClick={(e) => { e.preventDefault(); onToggleFavorite(lot.id); }}
              className="flex-shrink-0 p-1.5 rounded-lg hover:bg-slate-50 transition"
            >
              <Heart
                className={`w-4 h-4 ${isFavorite ? "fill-red-500 text-red-500" : "text-slate-300"}`}
              />
            </button>
          )}
        </div>

        {(lot.governorate || lot.city) && (
          <div className="flex items-center gap-1 text-xs text-slate-500 mb-3">
            <MapPin className="w-3 h-3" />
            <span>{[lot.city, lot.governorate].filter(Boolean).join(", ")}</span>
          </div>
        )}

        <div className="flex items-end justify-between pt-3 border-t border-slate-100">
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wide">Enchère actuelle</p>
            <p className="text-lg font-bold text-blue-900">
              {(lot.current_price || lot.starting_price || 0).toLocaleString("fr-TN")} <span className="text-xs font-normal">TND</span>
            </p>
            {lot.tva_applicable && (
              <p className="text-[10px] text-slate-400">+ TVA 19%</p>
            )}
          </div>
          <div className="text-right">
            {lot.bid_count > 0 && (
              <div className="flex items-center gap-1 text-[10px] text-slate-500 mb-1 justify-end">
                <Gavel className="w-3 h-3" />
                {lot.bid_count} enchère{lot.bid_count > 1 ? "s" : ""}
              </div>
            )}
            <CountdownTimer endDate={lot.end_date} />
          </div>
        </div>
      </div>
    </div>
  );
}