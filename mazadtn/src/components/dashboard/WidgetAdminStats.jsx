import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Package, Users, Gavel, TrendingUp } from "lucide-react";

export default function WidgetAdminStats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      const [lots, bids, users, payments] = await Promise.all([
        base44.entities.Lot.list("-created_date", 200),
        base44.entities.Bid.list("-created_date", 200),
        base44.entities.User.list(),
        base44.entities.Payment.list("-created_date", 200),
      ]);
      setStats({
        activeLots: lots.filter(l => l.status === "active").length,
        totalLots: lots.length,
        totalBids: bids.length,
        totalUsers: users.length,
        revenue: payments.filter(p => p.status === "paid").reduce((sum, p) => sum + (p.total_amount || 0), 0),
      });
    })();
  }, []);

  const items = [
    { label: "Lots actifs", value: stats ? `${stats.activeLots}/${stats.totalLots}` : "€“", icon: Package, color: "bg-green-50 text-green-600" },
    { label: "Enchères totales", value: stats?.totalBids ?? "€“", icon: Gavel, color: "bg-blue-50 text-blue-600" },
    { label: "Utilisateurs", value: stats?.totalUsers ?? "€“", icon: Users, color: "bg-purple-50 text-purple-600" },
    { label: "Revenu encaissé", value: stats ? `${stats.revenue.toLocaleString("fr-TN")} TND` : "€“", icon: TrendingUp, color: "bg-amber-50 text-amber-600" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map(item => (
        <div key={item.label} className="bg-slate-50 rounded-xl p-3 flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${item.color}`}>
            <item.icon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-800 leading-none truncate">{item.value}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">{item.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}