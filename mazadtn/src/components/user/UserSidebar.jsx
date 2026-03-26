import {
  User,
  Gavel,
  ShoppingBag,
  MessageSquare,
  FileText,
  CircleHelp,
  Handshake,
  LogOut,
  ChevronRight,
} from "lucide-react";
import mazadLogo from "../../assets/mazadtn-logo.png";

const items = [
  { key: "profile", label: "Mes informations", icon: User },
  { key: "bids", label: "Mes enchères", icon: Gavel },
  { key: "purchases", label: "Mes achats", icon: ShoppingBag },
  { key: "messages", label: "Mes messages", icon: MessageSquare },
  { key: "documents", label: "Mes documents", icon: FileText },
  { key: "help", label: "Aide & FAQ", icon: CircleHelp },
  { key: "sponsor", label: "Espace sponsor", icon: Handshake },
];

export default function UserSidebar({ currentTab, onChange, userName, onLogout }) {
  return (
    <aside className="w-[280px] shrink-0">
      <div className="rounded-[24px] border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="px-5 py-5 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden">
              <img src={mazadLogo} alt="MazadTN" className="w-12 h-12 object-contain" />
            </div>

            <div className="min-w-0">
              <div className="text-[26px] leading-none font-semibold text-[#12356f]">
                Mazad<span className="text-[#57a51f]">TN</span>
              </div>
              <div className="text-sm text-slate-500 truncate">{userName || "Utilisateur"}</div>
            </div>
          </div>
        </div>

        <div className="py-3">
          {items.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.key;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onChange(item.key)}
                className={[
                  "w-full flex items-center justify-between gap-3 px-5 py-4 text-left transition",
                  active
                    ? "bg-blue-50 text-blue-700 border-l-[3px] border-blue-600"
                    : "text-slate-700 hover:bg-slate-50",
                ].join(" ")}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="text-[15px] font-medium">{item.label}</span>
                </span>

                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            );
          })}

          <div className="px-4 pt-3">
            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl border border-red-100 bg-red-50 text-red-600 hover:bg-red-100 transition"
            >
              <LogOut className="w-5 h-5 shrink-0" />
              <span className="text-[15px] font-medium">Déconnexion</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
