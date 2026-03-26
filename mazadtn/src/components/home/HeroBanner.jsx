import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useLang } from "@/components/common/i18n";

export default function HeroBanner() {
  const [current, setCurrent] = useState(0);
  const { lang, t, dir } = useLang();

  const BANNERS = lang === "ar" ? [
    {
      tag: "Ù…Ø¨ÙŠØ¹Ø§Øª Ø­ØµØ±ÙŠØ©",
      title: "Ù…Ø²Ø§Ø¯Ø§Øª Ø¹Ù„Ù†ÙŠØ©",
      subtitle: "Ù…Ø±ÙƒØ¨Ø§Øª ÙˆÙ…Ø¹Ø¯Ø§Øª ÙˆÙ…ÙˆØ§Ø¯ Ù…Ø³ØªØ¹Ù…Ù„Ø© Ù…Ù† Ø§Ù„Ø¬Ù…Ø§Ø¹Ø§Øª Ø§Ù„Ù…Ø­Ù„ÙŠØ© ÙˆØ§Ù„Ø´Ø±ÙƒØ§Øª Ø§Ù„ØªÙˆÙ†Ø³ÙŠØ©. Ø²Ø§ÙŠØ¯ Ø¨ÙƒÙ„ Ø´ÙØ§ÙÙŠØ©.",
      image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&h=500&fit=crop",
      color: "from-amber-500 to-orange-600",
    },
    {
      tag: "Ø¬Ø¯ÙŠØ¯",
      title: "Ù…Ø¹Ø¯Ø§Øª Ø§Ù„Ø¨Ù†Ø§Ø¡ ÙˆØ§Ù„Ø²Ø±Ø§Ø¹Ø©",
      subtitle: "Ø¬Ø±Ø§Ø±Ø§Øª ÙˆØ¬Ø±Ø§ÙØ§Øª ÙˆÙ…Ø¹Ø¯Ø§Øª Ø²Ø±Ø§Ø¹ÙŠØ© Ù…Ø¨Ø§Ø´Ø±Ø© Ù…Ù† Ø§Ù„Ù‡ÙŠØ¦Ø§Øª Ø§Ù„Ø¹Ø§Ù…Ø© Ø§Ù„ØªÙˆÙ†Ø³ÙŠØ© Ø¨Ø£Ø³Ø¹Ø§Ø± ØªÙ†Ø§ÙØ³ÙŠØ©.",
      image: "https://images.unsplash.com/photo-1590579491624-f98f36d4c763?w=800&h=500&fit=crop",
      color: "from-blue-600 to-blue-800",
    },
    {
      tag: "ÙØ±Øµ",
      title: "Ø£Ø«Ø§Ø« ÙˆØ¥Ù„ÙƒØªØ±ÙˆÙ†ÙŠØ§Øª",
      subtitle: "Ø£Ø«Ø§Ø« Ù…ÙƒØªØ¨ÙŠ ÙˆØ£Ø¬Ù‡Ø²Ø© ÙƒÙ…Ø¨ÙŠÙˆØªØ± ÙˆÙ…Ø¹Ø¯Ø§Øª Ø¥Ù„ÙƒØªØ±ÙˆÙ†ÙŠØ© Ù…Ù† ØªØ¬Ø¯ÙŠØ¯ Ø¥Ø¯Ø§Ø±Ø§Øª Ø§Ù„Ø¯ÙˆÙ„Ø© Ø§Ù„ØªÙˆÙ†Ø³ÙŠØ©.",
      image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800&h=500&fit=crop",
      color: "from-emerald-600 to-teal-700",
    },
  ] : [
    {
      tag: "Ventes exclusives",
      title: "Enchères publiques",
      subtitle: "Véhicules, équipements et matériels d'occasion issus des collectivités et entreprises tunisiennes. Enchérissez en toute transparence.",
      image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&h=500&fit=crop",
      color: "from-amber-500 to-orange-600",
    },
    {
      tag: "Nouveau",
      title: "Matériel BTP & Agricole",
      subtitle: "Des tracteurs, bulldozers et équipements agricoles directement des organismes publics tunisiens à des prix compétitifs.",
      image: "https://images.unsplash.com/photo-1590579491624-f98f36d4c763?w=800&h=500&fit=crop",
      color: "from-blue-600 to-blue-800",
    },
    {
      tag: "Opportunités",
      title: "Mobilier & Multimédia",
      subtitle: "Mobilier de bureau, ordinateurs et équipements informatiques issus du renouvellement des administrations tunisiennes.",
      image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800&h=500&fit=crop",
      color: "from-emerald-600 to-teal-700",
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % BANNERS.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [lang]);

  const banner = BANNERS[current] || BANNERS[0];

  return (
    <div className="relative overflow-hidden">
      <div className={`bg-gradient-to-r ${banner.color} transition-all duration-700`}>
        <div className="max-w-7xl mx-auto px-4 py-8 md:py-14">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="text-white">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-medium mb-4">
                <Sparkles className="w-3 h-3" />
                {banner.tag}
              </div>
              <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
                {banner.title}
              </h1>
              <p className="text-white/85 text-sm md:text-base leading-relaxed mb-6 max-w-lg">
                {banner.subtitle}
              </p>
              <Link to={createPageUrl("Catalogue")}>
                <Button className="bg-white text-slate-900 hover:bg-white/90 rounded-xl px-6 py-3 font-semibold gap-2 group">
                  {t("hero_browse")}
                  <ArrowRight className={`w-4 h-4 group-hover:translate-x-1 transition-transform ${dir === "rtl" ? "rotate-180" : ""}`} />
                </Button>
              </Link>
            </div>
            <div className="hidden md:block">
              <div className="rounded-2xl overflow-hidden shadow-2xl shadow-black/20 aspect-[16/10]">
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 mt-8">
            {BANNERS.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === current ? "w-8 bg-white" : "w-2 bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}