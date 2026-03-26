import { Clock3, Heart, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";

function formatPrice(value) {
  const n = Number(value || 0);
  if (!Number.isFinite(n)) return value || "-";
  return n.toLocaleString("fr-FR");
}

function getImageUrl(lot) {
  return (
    lot.imageUrl ||
    lot.image_url ||
    lot.coverImage ||
    "https://placehold.co/600x420/eef2f7/94a3b8?text=MazadTN"
  );
}

function getConditionLabel(value) {
  const v = String(value || "").toLowerCase();
  if (v === "excellent") return "Excellent";
  if (v === "good") return "Bon";
  if (v === "fair") return "Très bon";
  if (v === "poor") return "Usé";
  return value || "Bon";
}

function getTimeLabel(dateValue) {
  if (!dateValue) return "€”";
  const end = new Date(dateValue).getTime();
  const now = Date.now();
  const diff = Math.max(0, end - now);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);

  return `${days}j ${hours}h ${minutes}m`;
}

export default function LotCatalogueCard({ lot, isFavorite, onToggleFavorite }) {
  const navigate = useNavigate();

  const title = lot.title || "Lot";
  const city = lot.locationCity || lot.location_city || "";
  const governorate = lot.locationGovernorate || lot.location_governorate || "";
  const price = lot.currentPrice ?? lot.current_price ?? lot.startingPrice ?? lot.starting_price;
  const bidCount = lot.bidCount ?? lot.bid_count ?? 0;

  return (
    <article className="rounded-[22px] overflow-hidden border border-slate-200 bg-white shadow-sm hover:shadow-md transition">
      <button
        type="button"
        onClick={() => navigate(`/lot/${lot.id}`)}
        className="block w-full text-left"
      >
        <div className="relative">
          <img
            src={getImageUrl(lot)}
            alt={title}
            className="w-full h-[240px] object-cover bg-slate-100"
          />

          <div className="absolute top-4 left-4 inline-flex items-center rounded-full bg-emerald-500 text-white px-3 h-7 text-xs font-semibold">
            — EN COURS
          </div>

          <div className="absolute bottom-3 left-3 inline-flex items-center rounded-lg bg-black/55 text-white px-2.5 h-7 text-xs">
            {getConditionLabel(lot.condition)}
          </div>
        </div>
      </button>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-3">
          <button
            type="button"
            onClick={() => navigate(`/lot/${lot.id}`)}
            className="min-w-0 text-left"
          >
            <div className="text-xs text-slate-400 mb-1">
              {lot.reference || lot.lotNumber || ""}
            </div>
            <h3 className="text-[18px] font-semibold text-slate-900 leading-snug truncate">
              {title}
            </h3>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite?.(lot.id)}
            className={isFavorite ? "text-red-500 shrink-0" : "text-slate-300 hover:text-red-500 shrink-0"}
          >
            <Heart className="w-5 h-5" fill={isFavorite ? "currentColor" : "none"} />
          </button>
        </div>

        <div className="flex items-center gap-2 text-slate-500 text-sm mb-4">
          <MapPin className="w-4 h-4 shrink-0" />
          <span className="truncate">
            {[city, governorate].filter(Boolean).join(", ") || "Tunisie"}
          </span>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <div className="text-xs uppercase tracking-wide text-slate-400 mb-2">
            Enchère actuelle
          </div>

          <div className="flex items-end justify-between gap-3 mb-1">
            <div>
              <div className="text-[18px] font-bold text-[#2248a6]">
                {formatPrice(price)} <span className="text-sm font-medium">TND</span>
              </div>
              <div className="text-xs text-slate-400 mt-1">+ TVA 19%</div>
            </div>

            <div className="text-xs text-slate-500 whitespace-nowrap">
              {bidCount} enchère{Number(bidCount) > 1 ? "s" : ""}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 text-[#f59e0b] text-sm mt-3">
            <Clock3 className="w-4 h-4" />
            <span>{getTimeLabel(lot.endsAt || lot.ends_at)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}