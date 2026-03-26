import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Gavel, TrendingUp, TrendingDown } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function WidgetMyBids({ user }) {
  const [bids, setBids] = useState([]);
  const [lots, setLots] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const myBids = await base44.entities.Bid.filter({ bidder_email: user.email }, "-created_date", 5);
      setBids(myBids);
      const lotIds = [...new Set(myBids.map(b => b.lot_id))];
      const lotsData = await Promise.all(lotIds.map(id => base44.entities.Lot.filter({ id })));
      const map = {};
      lotsData.flat().forEach(l => { map[l.id] = l; });
      setLots(map);
      setLoading(false);
    })();
  }, [user]);

  const statusColors = {
    winning: "text-green-600 bg-green-50",
    won: "text-blue-600 bg-blue-50",
    outbid: "text-red-600 bg-red-50",
    active: "text-amber-600 bg-amber-50",
    cancelled: "text-slate-500 bg-slate-50",
  };
  const statusLabels = { winning: "En tête", won: "Remporté", outbid: "Surenchéri", active: "Actif", cancelled: "Annulé" };

  if (loading) return <div className="animate-pulse space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-10 bg-slate-100 rounded-lg" />)}</div>;

  return (
    <div className="space-y-2">
      {bids.length === 0 ? (
        <p className="text-sm text-slate-400 text-center py-4">Aucune enchère placée</p>
      ) : (
        bids.map(bid => {
          const lot = lots[bid.lot_id];
          return (
            <Link key={bid.id} to={createPageUrl("LotDetail") + `?id=${bid.lot_id}`} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition group">
              <div className="w-9 h-9 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                {lot?.images?.[0] ? <img src={lot.images[0]} className="w-full h-full object-cover" /> : <Gavel className="w-4 h-4 text-slate-300 m-auto mt-2.5" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-800 truncate">{lot?.title || bid.lot_id}</p>
                <p className="text-xs text-slate-400">{bid.amount.toLocaleString("fr-TN")} TND</p>
              </div>
              <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${statusColors[bid.status] || "bg-slate-50 text-slate-500"}`}>
                {statusLabels[bid.status] || bid.status}
              </span>
            </Link>
          );
        })
      )}
      <Link to={createPageUrl("MyBids")} className="block text-center text-xs text-blue-600 hover:underline pt-1">Voir tout †’</Link>
    </div>
  );
}