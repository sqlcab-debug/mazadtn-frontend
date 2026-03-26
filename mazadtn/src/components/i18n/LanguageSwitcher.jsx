import { useLanguage } from "./LanguageContext";

export default function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();

  return (
    <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1">
      <button
        onClick={() => setLang("fr")}
        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
          lang === "fr" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
        }`}
      >
        FR
      </button>
      <button
        onClick={() => setLang("ar")}
        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
          lang === "ar" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
        }`}
      >
        Ø¹
      </button>
    </div>
  );
}