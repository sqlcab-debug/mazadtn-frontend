import { useState, useEffect } from "react";
import { LangContext, translations } from "@/components/common/i18n";

export default function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem("mazad_lang") || "fr");

  function setLang(l) {
    setLangState(l);
    localStorage.setItem("mazad_lang", l);
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = l;
  }

  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, []);

  function tr(key) {
    return translations[lang]?.[key] || translations["fr"]?.[key] || key;
  }

  return (
    <LangContext.Provider value={{ lang, setLang, t: tr, dir: lang === "ar" ? "rtl" : "ltr" }}>
      {children}
    </LangContext.Provider>
  );
}