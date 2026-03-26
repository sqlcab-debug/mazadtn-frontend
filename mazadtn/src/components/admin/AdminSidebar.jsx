import {
  Activity,
  CreditCard,
  Gavel,
  QrCode,
  Star,
  Tag,
  Users,
  Wrench,
  Boxes
} from "lucide-react";

const items = [
  { key: "sales", label: "Ventes", icon: Gavel },
  { key: "lots", label: "Lots", icon: Boxes },
  { key: "featured", label: "Mise en avant", icon: Star },
  { key: "payments", label: "Paiements", icon: CreditCard },
  { key: "categories", label: "Catégories", icon: Tag },
  { key: "users", label: "Utilisateurs", icon: Users },
  { key: "activity", label: "Activité", icon: Activity },
  { key: "maintenance", label: "Maintenance", icon: Wrench },
  { key: "qr", label: "Paiement QR", icon: QrCode },
];

export default function AdminSidebar({ currentTab, onChange }) {
  return (
    <aside className="w-[230px] shrink-0">
      <div className="rounded-[22px] bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="py-2">
          {items.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.key;

            return (
              <button
                type="button"
                key={item.key}
                onClick={() => onChange(item.key)}
                className={[
                  "w-full flex items-center gap-3 px-5 py-4 text-left transition",
                  active
                    ? "bg-blue-50 text-blue-700 border-l-[3px] border-blue-600"
                    : "text-slate-700 hover:bg-slate-50"
                ].join(" ")}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="text-[15px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
