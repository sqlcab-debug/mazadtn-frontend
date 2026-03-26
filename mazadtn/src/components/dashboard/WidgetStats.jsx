import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Gavel, Heart, Trophy, CreditCard } from "lucide-react";

export default function WidgetStats({ user }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [bids, favs, payments] = await Promise.all([
        base44.entities.Bid.filter({ bidder_email: user.email }),
        base44.entities.Favorite.filter({ user_email: user.email }),
        base44.entities.Payment.filter({ buyer_email: user.email }),
      ]);
      setStats({
        totalBids: bids.length,
        activeBids: bids.filter(b => b.status === "winning" || b.status === "active").length,
        wonLots: bids.filter(b => b.status === "won").length,
        favorites: favs.length,
        paid: payments.filter(p => p.status === "paid").length,
      });
    })();
  }, [user]);

  const items = [
    { label: "Enchères totales", value: stats?.totalBids ?? "€“", icon: Gavel, color: "bg-blue-50 text-blue-600" },
    { label: "En tête", value: stats?.activeBids ?? "€“", icon: Gavel, color: "bg-green-50 text-green-600" },
    { label: "Lots remportés", value: stats?.wonLots ?? "€“", icon: Trophy, color: "bg-amber-50 text-amber-600" },
    { label: "Favoris", value: stats?.favorites ?? "€“", icon: Heart, color: "bg-red-50 text-red-500" },
    { label: "Paiements effectués", value: stats?.paid ?? "€“", icon: CreditCard, color: "bg-purple-50 text-purple-600" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {items.map(item => (
        <div key={item.label} className="bg-slate-50 rounded-xl p-3 flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${item.color}`}>
            <item.icon className="w-4 h-4" />
          </div>
          <div>
            <p className="text-lg font-bold text-slate-800 leading-none">{item.value}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">{item.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}