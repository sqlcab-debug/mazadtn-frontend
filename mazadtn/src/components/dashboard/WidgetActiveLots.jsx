import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Clock } from "lucide-react";

function timeLeft(endDate) {
  const diff = new Date(endDate) - new Date();
  if (diff <= 0) return "Terminé";
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (h > 48) return `${Math.floor(h / 24)}j`;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function WidgetActiveLots() {
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Lot.filter({ status: "active" }, "-bid_count", 5).then(data => {
      setLots(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="animate-pulse space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-12 bg-slate-100 rounded-lg" />)}</div>;

  return (
    <div className="space-y-2">
      {lots.map(lot => (
        <Link key={lot.id} to={createPageUrl("LotDetail") + `?id=${lot.id}`} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
            {lot.images?.[0] ? <img src={lot.images[0]} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-slate-200" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-800 truncate">{lot.title}</p>
            <p className="text-xs text-slate-400">{(lot.current_price || lot.starting_price || 0).toLocaleString("fr-TN")} TND €¢ {lot.bid_count || 0} enchères</p>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-slate-500 flex-shrink-0">
            <Clock className="w-3 h-3" />
            {timeLeft(lot.end_date)}
          </div>
        </Link>
      ))}
      <Link to={createPageUrl("Catalogue")} className="block text-center text-xs text-blue-600 hover:underline pt-1">Voir le catalogue †’</Link>
    </div>
  );
}