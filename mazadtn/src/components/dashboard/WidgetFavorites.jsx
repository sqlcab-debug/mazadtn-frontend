import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Heart } from "lucide-react";

export default function WidgetFavorites({ user }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const favs = await base44.entities.Favorite.filter({ user_email: user.email }, "-created_date", 5);
      if (favs.length === 0) { setLoading(false); return; }
      const lotIds = favs.map(f => f.lot_id);
      const lotsData = await Promise.all(lotIds.map(id => base44.entities.Lot.filter({ id })));
      setItems(lotsData.flat());
      setLoading(false);
    })();
  }, [user]);

  if (loading) return <div className="animate-pulse space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-10 bg-slate-100 rounded-lg" />)}</div>;

  return (
    <div className="space-y-2">
      {items.length === 0 ? (
        <p className="text-sm text-slate-400 text-center py-4">Aucun favori</p>
      ) : items.map(lot => (
        <Link key={lot.id} to={createPageUrl("LotDetail") + `?id=${lot.id}`} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition">
          <div className="w-9 h-9 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
            {lot.images?.[0] ? <img src={lot.images[0]} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-slate-200" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-800 truncate">{lot.title}</p>
            <p className="text-xs text-slate-400">{(lot.current_price || lot.starting_price || 0).toLocaleString("fr-TN")} TND</p>
          </div>
          <span className={`text-[10px] px-2 py-0.5 rounded-full ${lot.status === "active" ? "bg-green-50 text-green-600" : "bg-slate-100 text-slate-400"}`}>
            {lot.status === "active" ? "Actif" : "Terminé"}
          </span>
        </Link>
      ))}
      <Link to={createPageUrl("Favorites")} className="block text-center text-xs text-blue-600 hover:underline pt-1">Voir tout †’</Link>
    </div>
  );
}