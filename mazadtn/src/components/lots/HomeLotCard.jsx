import { Clock3, Eye, Heart } from "lucide-react";
import { Link } from "react-router-dom";

function formatPrice(value) {
  const n = Number(value || 0);
  return new Intl.NumberFormat("fr-FR").format(n);
}

function getImage(lot) {
  return (
    lot?.imageUrl ||
    lot?.image_url ||
    "https://images.unsplash.com/photo-1580974852861-c381510bc98a?q=80&w=1200&auto=format&fit=crop"
  );
}

function getCategory(lot) {
  return lot?.categoryName || lot?.category || "Matériel";
}

function getLocation(lot) {
  return lot?.location ||
    [lot?.locationCity, lot?.locationGovernorate].filter(Boolean).join(", ") ||
    "Tunisie";
}

export default function HomeLotCard({ lot, badge = "En cours" }) {
  const currentPrice = lot?.currentPrice ?? lot?.current_price ?? lot?.startingPrice ?? 0;

  return (
    <Link
      to={`/lot/${lot.id}`}
      className="group rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-lg transition block"
    >
      <div className="relative">
        <img
          src={getImage(lot)}
          alt={lot?.title || "Lot"}
          className="w-full h-[180px] object-cover group-hover:scale-[1.02] transition"
        />

        <div className="absolute top-3 left-3">
          <span className="inline-flex rounded-full bg-emerald-500 text-white text-[11px] font-semibold px-2.5 py-1">
            {badge}
          </span>
        </div>
      </div>

      <div className="p-4">
        <div className="text-[11px] text-slate-500">{getCategory(lot)}</div>

        <h3 className="mt-1 text-[14px] font-semibold text-slate-900 leading-5 min-h-[40px]">
          {lot?.title || "Lot sans titre"}
        </h3>

        <div className="mt-2 text-[12px] text-slate-500">
          {getLocation(lot)}
        </div>

        <div className="mt-4">
          <div className="text-[11px] text-slate-500">Prix actuel</div>
          <div className="text-[20px] font-bold text-[#123c96]">
            {formatPrice(currentPrice)} <span className="text-[12px] font-medium">TND</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-[12px] text-slate-500">
          <div className="flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" />
            <span>{lot?.viewCount ?? 0}</span>
          </div>

          <div className="flex items-center gap-1">
            <Clock3 className="w-3.5 h-3.5 text-amber-500" />
            <span>Fin proche</span>
          </div>

          <div className="flex items-center gap-1">
            <Heart className="w-3.5 h-3.5" />
            <span>Suivre</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
