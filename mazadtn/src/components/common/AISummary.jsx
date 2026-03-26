import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles, ChevronDown, ChevronUp, Loader2 } from "lucide-react";

export default function AISummary({ text, lang = "fr" }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  if (!text || text.trim().length < 100) return null;

  async function generateSummary() {
    if (summary) { setOpen(!open); return; }
    setLoading(true);
    setOpen(true);
    const langLabel = lang === "ar" ? "arabe" : "français";
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Résume ce texte de description de lot d'enchères en 2-3 phrases concises en ${langLabel}. Mets en avant les points clés (état, caractéristiques principales, informations importantes). Texte à résumer:\n\n${text}`,
    });
    setSummary(result);
    setLoading(false);
  }

  return (
    <div className="mt-3">
      <button
        onClick={generateSummary}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg px-3 py-1.5 transition"
      >
        <Sparkles className="w-3.5 h-3.5" />
        {loading ? "Génération..." : summary ? (open ? "Masquer le résumé IA" : "Voir le résumé IA") : "Résumé IA"}
        {!loading && summary && (open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
        {loading && <Loader2 className="w-3 h-3 animate-spin" />}
      </button>

      {open && (
        <div className="mt-2 bg-purple-50 border border-purple-200 rounded-xl p-3.5">
          {loading ? (
            <div className="flex items-center gap-2 text-purple-600 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Analyse en cours...</span>
            </div>
          ) : (
            <p className="text-sm text-purple-900 leading-relaxed">{summary}</p>
          )}
        </div>
      )}
    </div>
  );
}