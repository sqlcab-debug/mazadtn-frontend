import { Wrench, Clock } from "lucide-react";

export default function Maintenance() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 flex items-center justify-center px-4">
      <div className="text-center max-w-lg">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <img
            src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699f74f591efb08b84606297/f28a6d56f_41872.jpg"
            alt="MazadTN"
            className="h-20 w-auto object-contain rounded-2xl"
          />
        </div>

        {/* Icon */}
        <div className="w-20 h-20 bg-amber-400/20 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-amber-400/30">
          <Wrench className="w-10 h-10 text-amber-400" />
        </div>

        <h1 className="text-3xl font-bold text-white mb-3">Maintenance en cours</h1>
        <p className="text-blue-200 text-lg mb-2">
          Notre plateforme est temporairement indisponible.
        </p>
        <p className="text-blue-300 text-sm mb-8">
          Nous effectuons une mise à jour pour améliorer votre expérience. Nous serons de retour très bientôt.
        </p>

        <div className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 p-6 mb-8">
          <div className="flex items-center justify-center gap-3 text-blue-200">
            <Clock className="w-5 h-5 text-amber-400" />
            <span className="text-sm">Retour prévu dans quelques instants</span>
          </div>
        </div>

        <p className="text-blue-400 text-xs">
          Pour toute urgence, contactez-nous à{" "}
          <a href="mailto:contact@mazadtn.tn" className="text-amber-400 underline hover:text-amber-300">
            contact@mazadtn.tn
          </a>
        </p>

        {/* Arabic */}
        <div className="mt-8 pt-6 border-t border-white/10" dir="rtl">
          <p className="text-blue-200 text-sm">Ø§Ù„Ù…ÙˆÙ‚Ø¹ ÙÙŠ ÙˆØ¶Ø¹ Ø§Ù„ØµÙŠØ§Ù†Ø©ØŒ Ø³Ù†Ø¹ÙˆØ¯ Ù‚Ø±ÙŠØ¨Ø§Ù‹</p>
        </div>
      </div>
    </div>
  );
}