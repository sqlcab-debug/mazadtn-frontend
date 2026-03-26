import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, RefreshCw } from "lucide-react";
import LotCard from "../lots/LotCard";

export default function AIRecommendations({ user, favorites, onToggleFavorite }) {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (user) fetchRecommendations();
  }, [user]);

  async function fetchRecommendations() {
    setLoading(true);
    try {
      // Gather user data in parallel
      const [bids, favLots, allLots] = await Promise.all([
        base44.entities.Bid.filter({ bidder_email: user.email }, "-created_date", 20),
        Promise.all(favorites.slice(0, 10).map(f => base44.entities.Lot.filter({ id: f.lot_id }))),
        base44.entities.Lot.filter({ status: "active" }, "-created_date", 50),
      ]);

      const bidLotIds = [...new Set(bids.map(b => b.lot_id))];
      const bidLots = await Promise.all(bidLotIds.slice(0, 10).map(id => base44.entities.Lot.filter({ id })));

      const favTitles = favLots.flat().map(l => l?.title).filter(Boolean);
      const bidTitles = bidLots.flat().map(l => l?.title).filter(Boolean);
      const viewedHistory = JSON.parse(localStorage.getItem("viewed_lots") || "[]");
      const viewedLots = allLots.filter(l => viewedHistory.includes(l.id)).map(l => l.title);

      const activeLotSummaries = allLots.slice(0, 50).map(l => ({
        id: l.id,
        title: l.title,
        category_id: l.category_id,
        current_price: l.current_price || l.starting_price,
      }));

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un moteur de recommandation pour une plateforme d'enchères tunisienne (MazadTN).

Historique de l'utilisateur :
- Lots sur lesquels il a enchéri : ${bidTitles.join(", ") || "aucun"}
- Lots favoris : ${favTitles.join(", ") || "aucun"}
- Lots récemment consultés : ${viewedLots.join(", ") || "aucun"}

Lots actuellement disponibles (actifs) :
${JSON.stringify(activeLotSummaries, null, 2)}

En te basant sur les préférences de l'utilisateur, sélectionne les IDs des 4 lots les plus pertinents à lui recommander parmi les lots disponibles. Ã‰vite de recommander des lots déjà dans ses favoris ou sur lesquels il a déjà enchéri. Si l'utilisateur n'a pas d'historique, recommande les lots les plus populaires (prix élevés, beaucoup d'enchères).`,
        response_json_schema: {
          type: "object",
          properties: {
            recommended_ids: { type: "array", items: { type: "string" } },
            reason: { type: "string" }
          }
        }
      });

      const recommendedIds = result?.recommended_ids || [];
      const recommended = allLots.filter(l => recommendedIds.includes(l.id));
      setRecommendations(recommended.slice(0, 4));
      setLoaded(true);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  if (!user) return null;
  if (!loaded && !loading) return null;

  const favIds = new Set(favorites.map(f => f.lot_id));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-end justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="bg-purple-100 rounded-lg p-1.5">
              <Sparkles className="w-4 h-4 text-purple-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Recommandés pour vous</h2>
          </div>
          <p className="text-sm text-slate-500">Sélection personnalisée basée sur votre activité</p>
        </div>
        <button
          onClick={fetchRecommendations}
          disabled={loading}
          className="flex items-center gap-1.5 text-sm text-purple-600 hover:text-purple-700 disabled:opacity-50 transition"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Actualiser
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
              <div className="aspect-[4/3] bg-slate-100" />
              <div className="p-4 space-y-3">
                <div className="h-3 bg-slate-100 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
                <div className="h-6 bg-slate-100 rounded w-1/3 mt-4" />
              </div>
            </div>
          ))}
        </div>
      ) : recommendations.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {recommendations.map(lot => (
            <div key={lot.id} className="relative">
              <div className="absolute top-3 left-3 z-10 flex items-center gap-1 bg-purple-600 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow">
                <Sparkles className="w-2.5 h-2.5" /> POUR VOUS
              </div>
              <LotCard lot={lot} isFavorite={favIds.has(lot.id)} onToggleFavorite={onToggleFavorite} />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}