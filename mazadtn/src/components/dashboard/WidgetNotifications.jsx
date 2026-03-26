import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Bell, Gavel, Trophy, Clock, CreditCard } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const ICONS = { outbid: Gavel, lot_won: Trophy, ending_soon: Clock, payment_received: CreditCard };

export default function WidgetNotifications({ user }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    base44.entities.Notification.filter({ user_email: user.email }, "-created_date", 5).then(data => {
      setNotifications(data);
      setLoading(false);
    });
  }, [user]);

  if (loading) return <div className="animate-pulse space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-10 bg-slate-100 rounded-lg" />)}</div>;

  return (
    <div className="space-y-2">
      {notifications.length === 0 ? (
        <p className="text-sm text-slate-400 text-center py-4">Aucune notification</p>
      ) : notifications.map(n => {
        const Icon = ICONS[n.type] || Bell;
        return (
          <div key={n.id} className={`flex items-start gap-3 p-2.5 rounded-xl ${!n.read ? "bg-blue-50" : "hover:bg-slate-50"} transition`}>
            <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center flex-shrink-0 border border-slate-100">
              <Icon className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-800">{n.title}</p>
              <p className="text-[10px] text-slate-400 truncate">{n.message}</p>
            </div>
            {!n.read && <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1" />}
          </div>
        );
      })}
      <Link to={createPageUrl("Profile")} className="block text-center text-xs text-blue-600 hover:underline pt-1">Voir tout †’</Link>
    </div>
  );
}