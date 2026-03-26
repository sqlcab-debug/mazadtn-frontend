import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { X, CheckCircle2, Gavel } from "lucide-react";
import { Button } from "@/components/ui/button";

const sections = [
  {
    num: "1", title: "Objet",
    body: `La plateforme MazadTN est une plateforme électronique permettant la mise en relation entre vendeurs et enchérisseurs dans le cadre de ventes aux enchères publiques en ligne. MazadTN agit exclusivement en qualité de plateforme technologique, intermédiaire numérique et mandataire de mise en relation. MazadTN n'intervient pas en qualité d'autorité judiciaire, d'huissier de justice ou d'officier public.`
  },
  {
    num: "2", title: "Accès à la plateforme",
    body: null,
    custom: (
      <div className="space-y-2">
        <p>L'accès aux enchères est réservé aux personnes physiques majeures et juridiquement capables disposant d'un compte validé, ainsi qu'aux personnes morales (RNE, identifiant fiscal, représentant légal identifié).</p>
        <p className="italic text-slate-500">MazadTN se réserve le droit de refuser toute inscription.</p>
      </div>
    )
  },
  {
    num: "3", title: "Dépôt de garantie (Caution)",
    body: null,
    custom: (
      <div className="space-y-1">
        <p>Afin de participer aux enchères, l'utilisateur doit verser un dépôt de garantie fixé à <strong>5 TND par lot</strong>.</p>
        <p>Le dépôt est déduit du prix final pour l'adjudicataire et remboursé aux enchérisseurs non retenus.</p>
      </div>
    )
  },
  {
    num: "4", title: "Déroulement des enchères",
    body: `Les enchères sont réalisées exclusivement en ligne. Chaque enchère constitue un engagement ferme et irrévocable d'achat. Le prix affiché correspond à l'offre la plus élevée au moment donné. MazadTN peut prolonger automatiquement une vente en cas d'enchère tardive ou suspendre une vente en cas d'anomalie technique.`
  },
  {
    num: "5", title: "Adjudication",
    body: `Le bien est attribué au plus offrant à la clôture de la vente. L'adjudication devient définitive uniquement après validation par le vendeur, confirmation administrative et paiement intégral du prix et des frais. MazadTN se réserve le droit d'annuler une adjudication en cas de non-paiement, d'erreur manifeste ou de fraude.`
  },
  {
    num: "6", title: "Frais applicables",
    body: `L'adjudicataire devra régler une commission MazadTN de 5 % HT du prix d'adjudication, ainsi que des frais plateforme de 1,5 % HT du prix d'adjudication (ou frais fixes selon la catégorie). Les frais sont affichés avant participation.`
  },
  {
    num: "7", title: "Modalités de paiement",
    body: null,
    custom: (
      <div className="space-y-1">
        <p>Le paiement doit intervenir dans un délai maximum de <strong>72 heures</strong> après adjudication.</p>
        <p>Modes acceptés : virement bancaire, paiement électronique, chèque certifié, autres moyens validés par MazadTN.</p>
        <p className="text-red-600">Tout retard entraîne l'annulation de la vente et la conservation du dépôt de garantie.</p>
      </div>
    )
  },
  {
    num: "8", title: "Retrait du bien",
    body: `Le retrait du bien intervient après paiement complet. Les frais de transport, manutention ou transfert restent à la charge de l'acheteur. Les biens sont vendus en l'état, sans garantie.`
  },
  {
    num: "9", title: "Responsabilité",
    body: `MazadTN agit comme intermédiaire technique et ne garantit pas l'état du bien, la conformité technique ou l'usage futur. La responsabilité du vendeur demeure engagée.`
  },
  {
    num: "10", title: "Annulation et défaut de paiement",
    body: `En cas de défaut de paiement, la vente est annulée, le dépôt de garantie est conservé et le bien peut être remis en vente. MazadTN peut suspendre le compte utilisateur.`
  },
  {
    num: "11", title: "Protection des données",
    body: `Les données personnelles sont collectées uniquement pour la gestion des enchères, les obligations légales et la sécurisation des transactions, conformément à la réglementation tunisienne.`
  },
  {
    num: "12", title: "Droit applicable",
    body: `Les présentes CGV sont régies par le droit tunisien. Tout litige relève de la compétence exclusive des tribunaux tunisiens.`
  },
];

export default function TermsGate({ children }) {
  const [show, setShow] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.auth.me().then((u) => {
      if (u) {
        setUser(u);
        // Show modal if terms not accepted yet
        if (!u.terms_accepted) {
          setShow(true);
        }
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleAccept = async () => {
    await base44.auth.updateMe({ terms_accepted: true, terms_accepted_date: new Date().toISOString() });
    setShow(false);
  };

  const handleRefuse = async () => {
    await base44.auth.logout();
  };

  if (loading) return null;

  if (!show) return children;

  return (
    <>
      {children}
      <div className="fixed inset-0 bg-black/70 z-[100] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-200 flex-shrink-0">
            <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center">
              <Gavel className="w-5 h-5 text-blue-700" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Conditions Générales de Vente</h2>
              <p className="text-xs text-slate-500">Veuillez lire et accepter avant d'accéder à MazadTN</p>
            </div>
          </div>

          {/* Scrollable content */}
          <div className="overflow-y-auto flex-1 px-6 py-4 space-y-4">
            {sections.map((s) => (
              <div key={s.num} className="border border-slate-100 rounded-xl overflow-hidden">
                <div className="flex items-center gap-2 bg-blue-50 px-4 py-2">
                  <span className="w-6 h-6 rounded-full bg-blue-700 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{s.num}</span>
                  <span className="font-semibold text-blue-900 text-sm">{s.title}</span>
                </div>
                <div className="px-4 py-3 text-sm text-slate-600 leading-relaxed">
                  {s.custom || <p>{s.body}</p>}
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 space-y-3 flex-shrink-0 rounded-b-2xl">
            <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl hover:bg-slate-100 transition">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
                className="w-5 h-5 cursor-pointer"
              />
              <span className="text-sm font-medium text-slate-700">
                J'ai lu et j'accepte les Conditions Générales de Vente de MazadTN
              </span>
            </label>
            <div className="flex gap-3">
              <Button
                onClick={handleAccept}
                disabled={!accepted}
                className="flex-1 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-50 gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                Accepter et accéder
              </Button>
              <Button
                onClick={handleRefuse}
                variant="outline"
                className="flex-1 rounded-xl border-red-200 text-red-600 hover:bg-red-50"
              >
                Refuser et quitter
              </Button>
            </div>
            <p className="text-xs text-center text-slate-400">En cas de refus, votre compte sera déconnecté et la création annulée.</p>
          </div>
        </div>
      </div>
    </>
  );
}