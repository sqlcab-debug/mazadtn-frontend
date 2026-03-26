import { UserPlus, Search, Gavel, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { useLang } from "@/components/common/i18n";

export default function HowItWorksPreview() {
  const { t } = useLang();

  const steps = [
    { icon: UserPlus, title: t("how_register"), desc: t("how_register_desc"), color: "bg-blue-100 text-blue-700" },
    { icon: Search,   title: t("how_browse"),   desc: t("how_browse_desc"),   color: "bg-amber-100 text-amber-700" },
    { icon: Gavel,    title: t("how_bid"),       desc: t("how_bid_desc"),      color: "bg-green-100 text-green-700" },
    { icon: Truck,    title: t("how_win"),       desc: t("how_win_desc"),      color: "bg-purple-100 text-purple-700" },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h2 className="text-2xl font-bold text-slate-900">{t("how_title")}</h2>
        <p className="text-sm text-slate-500 mt-2">{t("how_subtitle")}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {steps.map((step, i) => (
          <div key={i} className="relative text-center p-6 rounded-2xl bg-white border border-slate-100 hover:shadow-md transition group">
            <div className="absolute -top-3 -left-1 w-7 h-7 bg-blue-700 text-white rounded-full flex items-center justify-center text-xs font-bold">
              {i + 1}
            </div>
            <div className={`w-14 h-14 rounded-2xl ${step.color} flex items-center justify-center mx-auto mb-4`}>
              <step.icon className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">{step.title}</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
          </div>
        ))}
      </div>
      <div className="text-center mt-8">
        <Link
          to={createPageUrl("HowItWorks")}
          className="text-sm font-medium text-blue-700 hover:text-blue-800 underline underline-offset-4"
        >
          {t("how_learn_more")}
        </Link>
      </div>
    </section>
  );
}