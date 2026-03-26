import { Flame, Gem, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import HomeHeroCarousel from "../components/home/HomeHeroCarousel";
import HomeSection from "../components/home/HomeSection";
import HomeLotCard from "../components/lots/HomeLotCard";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

async function apiRequest(path) {
  const res = await fetch(`${API_BASE}${path}`);
  const text = await res.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    throw new Error(data?.message || data || `Erreur API ${res.status}`);
  }

  return data;
}

export default function Home() {
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await apiRequest("/lots");
        setLots(Array.isArray(data) ? data : []);
      } catch {
        setLots([]);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const featured = useMemo(() => lots.slice(0, 1), [lots]);
  const popular = useMemo(() => lots.slice(0, 8), [lots]);
  const recommended = useMemo(() => lots.slice(1, 5), [lots]);

  return (
    <div className="bg-slate-50">
      <HomeHeroCarousel />

      <div className="max-w-[1400px] mx-auto px-4 py-8">
        <HomeSection
          icon={<Gem className="w-4 h-4 text-amber-500" />}
          title="Lots à la une"
          subtitle="Les meilleures opportunités en cours sur la plateforme"
          action="Voir tout →"
        >
          {loading ? (
            <div className="text-sm text-slate-500">Chargement...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {featured.map((lot) => (
                <HomeLotCard key={lot.id} lot={lot} badge="À la une" />
              ))}
            </div>
          )}
        </HomeSection>

        <HomeSection
          icon={<Flame className="w-4 h-4 text-violet-500" />}
          title="Enchères populaires"
          subtitle="Les lots les plus actifs du moment"
          action="Tout voir →"
        >
          {loading ? (
            <div className="text-sm text-slate-500">Chargement...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {popular.map((lot, idx) => (
                <HomeLotCard
                  key={lot.id}
                  lot={lot}
                  badge={idx < 2 ? "Très suivi" : "En cours"}
                />
              ))}
            </div>
          )}
        </HomeSection>

        <HomeSection
          icon={<Sparkles className="w-4 h-4 text-fuchsia-500" />}
          title="Recommandés pour vous"
          subtitle="Sélection personnalisée basée sur votre activité"
          action="Actualiser"
        >
          {loading ? (
            <div className="text-sm text-slate-500">Chargement...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {recommended.map((lot) => (
                <HomeLotCard key={lot.id} lot={lot} badge="Recommandé" />
              ))}
            </div>
          )}
        </HomeSection>
      </div>
    </div>
  );
}
