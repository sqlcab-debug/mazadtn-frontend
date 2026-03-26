import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Settings2 } from "lucide-react";
import WidgetMyBids from "../components/dashboard/WidgetMyBids";
import WidgetStats from "../components/dashboard/WidgetStats";
import WidgetActiveLots from "../components/dashboard/WidgetActiveLots";
import WidgetFavorites from "../components/dashboard/WidgetFavorites";
import WidgetNotifications from "../components/dashboard/WidgetNotifications";
import WidgetAdminStats from "../components/dashboard/WidgetAdminStats";
import DashboardCustomizer from "../components/dashboard/DashboardCustomizer";

const ALL_WIDGETS = (role) => [
  { id: "stats", label: "Mes statistiques", description: "Enchères, favoris, lots remportés", icon: "ðŸ“Š" },
  { id: "my_bids", label: "Mes enchères récentes", description: "Dernières enchères placées", icon: "ðŸ”¨" },
  { id: "favorites", label: "Mes favoris", description: "Lots sauvegardés", icon: "¤ï¸" },
  { id: "notifications", label: "Notifications", description: "Alertes récentes", icon: "ðŸ””" },
  { id: "active_lots", label: "Lots actifs", description: "Enchères en cours sur la plateforme", icon: "ðŸ“¦" },
  ...(role === "admin" || role === "superviseur" ? [
    { id: "admin_stats", label: "Stats plateforme", description: "Vue globale admin", icon: "ðŸ¢" },
  ] : []),
];

const DEFAULT_WIDGETS = (role) => {
  if (role === "admin") return ["admin_stats", "stats", "my_bids", "active_lots", "notifications"];
  if (role === "superviseur") return ["admin_stats", "active_lots", "notifications"];
  return ["stats", "my_bids", "favorites", "active_lots", "notifications"];
};

const WIDGET_TITLES = {
  stats: "Mes statistiques",
  my_bids: "Mes enchères",
  favorites: "Mes favoris",
  notifications: "Notifications",
  active_lots: "Lots actifs",
  admin_stats: "Stats plateforme",
};

function WidgetWrapper({ id, user }) {
  switch (id) {
    case "stats": return <WidgetStats user={user} />;
    case "my_bids": return <WidgetMyBids user={user} />;
    case "favorites": return <WidgetFavorites user={user} />;
    case "notifications": return <WidgetNotifications user={user} />;
    case "active_lots": return <WidgetActiveLots />;
    case "admin_stats": return <WidgetAdminStats />;
    default: return null;
  }
}

// Full-width widgets
const FULL_WIDTH = ["stats", "admin_stats"];

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [activeWidgets, setActiveWidgets] = useState(null);
  const [prefId, setPrefId] = useState(null);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const u = await base44.auth.me().catch(() => null);
      if (!u) { window.location.href = "/"; return; }
      setUser(u);
      const prefs = await base44.entities.DashboardPreference.filter({ user_email: u.email });
      if (prefs.length > 0 && prefs[0].widgets?.length > 0) {
        setActiveWidgets(prefs[0].widgets);
        setPrefId(prefs[0].id);
      } else {
        setActiveWidgets(DEFAULT_WIDGETS(u.role));
      }
      setLoading(false);
    })();
  }, []);

  async function handleSaveWidgets(widgets) {
    setActiveWidgets(widgets);
    if (prefId) {
      await base44.entities.DashboardPreference.update(prefId, { widgets });
    } else {
      const created = await base44.entities.DashboardPreference.create({ user_email: user.email, widgets });
      setPrefId(created.id);
    }
  }

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[...Array(4)].map((_, i) => <div key={i} className="h-48 bg-slate-100 rounded-2xl animate-pulse" />)}
      </div>
    </div>
  );

  const allWidgets = ALL_WIDGETS(user?.role);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Bonjour, {user?.full_name?.split(" ")[0] || "vous"} ðŸ‘‹
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Votre tableau de bord personnalisé</p>
        </div>
        <button
          onClick={() => setShowCustomizer(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition shadow-sm"
        >
          <Settings2 className="w-4 h-4" />
          Personnaliser
        </button>
      </div>

      {/* Widgets grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {activeWidgets?.map(id => {
          const widget = allWidgets.find(w => w.id === id);
          if (!widget) return null;
          return (
            <div
              key={id}
              className={`bg-white rounded-2xl border border-slate-100 shadow-sm p-5 ${FULL_WIDTH.includes(id) ? "md:col-span-2" : ""}`}
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="text-base">{widget.icon}</span>
                <h2 className="font-semibold text-sm text-slate-800">{WIDGET_TITLES[id]}</h2>
              </div>
              <WidgetWrapper id={id} user={user} />
            </div>
          );
        })}

        {activeWidgets?.length === 0 && (
          <div className="md:col-span-2 text-center py-20 text-slate-400">
            <p className="text-lg mb-2">Aucun widget affiché</p>
            <button onClick={() => setShowCustomizer(true)} className="text-blue-600 text-sm hover:underline">
              Cliquez sur "Personnaliser" pour en ajouter
            </button>
          </div>
        )}
      </div>

      {showCustomizer && (
        <DashboardCustomizer
          allWidgets={allWidgets}
          activeWidgets={activeWidgets}
          onSave={handleSaveWidgets}
          onClose={() => setShowCustomizer(false)}
        />
      )}
    </div>
  );
}