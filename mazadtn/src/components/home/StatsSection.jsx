import { Gavel, Users, ShieldCheck, MapPin } from "lucide-react";
import { useLang } from "@/components/common/i18n";

export default function StatsSection() {
  const { t } = useLang();

  const stats = [
    { icon: Gavel, label: t("stats_lots"), value: "100+", color: "bg-blue-50 text-blue-600" },
    { icon: Users, label: t("stats_bidders"), value: "5 000+", color: "bg-amber-50 text-amber-600" },
    { icon: ShieldCheck, label: t("stats_sold"), value: "100%", color: "bg-green-50 text-green-600" },
    { icon: MapPin, label: t("stats_governorates"), value: "24", color: "bg-purple-50 text-purple-600" },
  ];

  return (
    <section className="bg-white border-y border-slate-100">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <div key={i} className="text-center">
              <div className={`w-12 h-12 rounded-2xl ${stat.color} flex items-center justify-center mx-auto mb-3`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}