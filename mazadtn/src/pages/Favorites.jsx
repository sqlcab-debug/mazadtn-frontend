import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import LotCard from "../components/lots/LotCard";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [lots, setLots] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    const userData = await base44.auth.me().catch(() => null);
    if (!userData) {
      base44.auth.redirectToLogin();
      return;
    }
    setUser(userData);
    const favs = await base44.entities.Favorite.filter({ user_email: userData.email });
    setFavorites(favs);

    if (favs.length > 0) {
      const allLots = await base44.entities.Lot.list("-created_date", 50);
      const favLotIds = new Set(favs.map((f) => f.lot_id));
      setLots(allLots.filter((l) => favLotIds.has(l.id)));
    }
    setLoading(false);
  }

  async function toggleFavorite(lotId) {
    const existing = favorites.find((f) => f.lot_id === lotId);
    if (existing) {
      await base44.entities.Favorite.delete(existing.id);
      setFavorites((prev) => prev.filter((f) => f.id !== existing.id));
      setLots((prev) => prev.filter((l) => l.id !== lotId));
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-100 rounded w-48" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl border h-64" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Mes favoris</h1>
      <p className="text-sm text-slate-500 mb-6">{lots.length} lot{lots.length !== 1 ? "s" : ""} sauvegardé{lots.length !== 1 ? "s" : ""}</p>

      {lots.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-7 h-7 text-slate-300" />
          </div>
          <p className="text-slate-600 font-medium">Aucun favori pour le moment</p>
          <p className="text-sm text-slate-400 mt-1">Cliquez sur le cÅ“ur d'un lot pour l'ajouter à vos favoris</p>
          <Link to={createPageUrl("Catalogue")} className="text-blue-700 underline text-sm mt-3 inline-block">
            Parcourir le catalogue
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {lots.map((lot) => (
            <LotCard key={lot.id} lot={lot} isFavorite={true} onToggleFavorite={toggleFavorite} />
          ))}
        </div>
      )}
    </div>
  );
}