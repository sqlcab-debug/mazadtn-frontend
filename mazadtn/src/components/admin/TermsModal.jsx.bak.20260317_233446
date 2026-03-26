import { X, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function TermsModal({ isOpen, onAccept, onCancel, userEmail }) {
  const [accepted, setAccepted] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-6 border-b border-slate-200 bg-white">
          <h2 className="text-xl font-semibold text-slate-900">Conditions Générales d'Utilisation</h2>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-sm text-slate-600">
          <p className="font-semibold text-slate-900">Bienvenue sur MazadTN</p>
          
          <div className="space-y-3">
            <p>
              En créant un compte sur MazadTN, vous acceptez de respecter nos conditions générales et la législation en vigueur en Tunisie.
            </p>

            <h3 className="font-semibold text-slate-800 mt-4">1. Engagement de l'utilisateur</h3>
            <p>
              L'utilisateur s'engage à utiliser la plateforme MazadTN de manière légale et éthique, en respectant toutes les lois et réglementations applicables en Tunisie.
            </p>

            <h3 className="font-semibold text-slate-800 mt-4">2. Responsabilité des vendeurs</h3>
            <p>
              Les vendeurs et huissiers certifient que les lots proposés à la vente sont légaux et qu'ils disposent du droit de les vendre. Ils s'engagent à respecter les lois de la concurrence et de protection du consommateur.
            </p>

            <h3 className="font-semibold text-slate-800 mt-4">3. Protection des données</h3>
            <p>
              Les données personnelles collectées seront traitées conformément à la loi tunisienne de protection des données personnelles et aux politiques de confidentialité de MazadTN.
            </p>

            <h3 className="font-semibold text-slate-800 mt-4">4. Litiges</h3>
            <p>
              Tout litige découlant de l'utilisation de la plateforme sera soumis à la juridiction compétente en Tunisie.
            </p>

            <h3 className="font-semibold text-slate-800 mt-4">5. Respect de la fiscalité</h3>
            <p>
              Les utilisateurs s'engagent à respecter leurs obligations fiscales selon la législation tunisienne. La TVA (19%) s'applique sur les transactions le cas échéant.
            </p>

            <h3 className="font-semibold text-slate-800 mt-4">6. Sanctions</h3>
            <p>
              La violation de ces conditions peut entraîner la suspension ou la résiliation du compte, ainsi que des poursuites légales.
            </p>

            <h3 className="font-semibold text-slate-800 mt-4">7. Modes de paiement acceptés</h3>
            <ul className="list-disc list-inside space-y-1">
              <li>Virement bancaire</li>
              <li>Paiement électronique</li>
              <li>Chèque certifié</li>
              <li>Autres moyens validés par la plateforme</li>
            </ul>

            <h3 className="font-semibold text-slate-800 mt-4">8. Documents requis pour les professionnels</h3>
            <ul className="list-disc list-inside space-y-1">
              <li>Extrait RNE de moins de 3 mois</li>
              <li>Identifiant fiscal</li>
              <li>Pièce d'identité du représentant légal</li>
            </ul>
          </div>

          <p className="pt-4 border-t text-xs text-slate-500 italic">
            Email: {userEmail}
          </p>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 border-t border-slate-200 bg-slate-50 p-6 space-y-3">
          <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl hover:bg-slate-100 transition">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="w-5 h-5 rounded border-slate-300 cursor-pointer"
            />
            <span className="text-sm font-medium text-slate-700">
              J'accepte les conditions générales et je m'engage à respecter la législation tunisienne
            </span>
          </label>

          <div className="flex gap-3">
            <Button
              onClick={() => onAccept()}
              disabled={!accepted}
              className="flex-1 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-50 gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              J'accepte et je crée le compte
            </Button>
            <Button
              onClick={onCancel}
              variant="outline"
              className="flex-1 rounded-xl"
            >
              Annuler
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}