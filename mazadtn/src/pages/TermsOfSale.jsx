import { Gavel, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const sections = [
  {
    num: "1",
    title: "Objet",
    content: (
      <div className="space-y-2">
        <p>La plateforme MazadTN est une plateforme électronique permettant la mise en relation entre vendeurs et enchérisseurs dans le cadre de ventes aux enchères publiques en ligne.</p>
        <p className="font-medium text-slate-700">MazadTN agit exclusivement en qualité de :</p>
        <ul className="space-y-1">
          {["Plateforme technologique", "Intermédiaire numérique", "Mandataire de mise en relation"].map(i => (
            <li key={i} className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />{i}</li>
          ))}
        </ul>
        <p className="text-slate-500 italic text-xs">MazadTN n'intervient pas en qualité d'autorité judiciaire, d'huissier de justice ou d'officier public.</p>
      </div>
    ),
  },
  {
    num: "2",
    title: "Accès à la plateforme",
    content: (
      <div className="space-y-3">
        <p>L'accès aux enchères est réservé :</p>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="bg-blue-50 rounded-xl p-3">
            <p className="font-semibold text-blue-800 mb-1">Personnes physiques</p>
            <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
              <li>Majeures et juridiquement capables</li>
              <li>Disposant d'un compte validé</li>
            </ul>
          </div>
          <div className="bg-amber-50 rounded-xl p-3">
            <p className="font-semibold text-amber-800 mb-1">Personnes morales</p>
            <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
              <li>Registre national des entreprises (RNE)</li>
              <li>Identifiant fiscal</li>
              <li>Représentant légal identifié</li>
            </ul>
          </div>
        </div>
        <p className="text-slate-500 text-sm italic">MazadTN se réserve le droit de refuser toute inscription.</p>
      </div>
    ),
  },
  {
    num: "3",
    title: "Dépôt de garantie (Caution)",
    content: (
      <div className="space-y-2">
        <p>Afin de participer aux enchères, l'utilisateur doit verser un dépôt de garantie fixé à :</p>
        <div className="bg-blue-700 text-white rounded-xl px-4 py-2 inline-block font-bold text-base">ðŸ‘‰ 5 TND par lot</div>
        <p className="font-medium text-slate-700 mt-2">Le dépôt permet :</p>
        <ul className="list-disc list-inside text-slate-600 space-y-1">
          <li>La validation des enchères</li>
          <li>La prévention des enchères abusives</li>
        </ul>
        <p className="font-medium text-slate-700 mt-2">Le dépôt est :</p>
        <ul className="list-disc list-inside text-slate-600 space-y-1">
          <li>Déduit du prix final pour l'adjudicataire</li>
          <li>Remboursé aux enchérisseurs non retenus</li>
        </ul>
      </div>
    ),
  },
  {
    num: "4",
    title: "Déroulement des enchères",
    content: (
      <ul className="list-disc list-inside text-slate-600 space-y-1.5">
        <li>Les enchères sont réalisées exclusivement en ligne.</li>
        <li>Chaque enchère constitue un engagement ferme et irrévocable d'achat.</li>
        <li>Le prix affiché correspond à l'offre la plus élevée au moment donné.</li>
        <li>MazadTN peut prolonger automatiquement une vente en cas d'enchère tardive.</li>
        <li>MazadTN peut suspendre une vente en cas d'anomalie technique.</li>
      </ul>
    ),
  },
  {
    num: "5",
    title: "Adjudication",
    content: (
      <div className="space-y-2">
        <p>Le bien est attribué au plus offrant à la clôture de la vente.</p>
        <p className="font-medium text-slate-700">L'adjudication devient définitive uniquement après :</p>
        <ul className="space-y-1">
          {["Validation par le vendeur", "Confirmation administrative", "Paiement intégral du prix et des frais"].map(i => (
            <li key={i} className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />{i}</li>
          ))}
        </ul>
        <p className="font-medium text-slate-700 mt-2">MazadTN se réserve le droit d'annuler une adjudication en cas de :</p>
        <ul className="list-disc list-inside text-slate-600 space-y-1">
          <li>Non-paiement</li>
          <li>Erreur manifeste</li>
          <li>Fraude</li>
        </ul>
      </div>
    ),
  },
  {
    num: "6",
    title: "Frais applicables",
    content: (
      <div className="space-y-3">
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
          <p className="font-semibold text-slate-800 mb-1">Frais acheteur</p>
          <p className="text-slate-600">Commission MazadTN : <span className="font-bold text-blue-700">5 % HT</span> du prix d'adjudication</p>
        </div>
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
          <p className="font-semibold text-slate-800 mb-1">Frais plateforme</p>
          <p className="text-slate-600"><span className="font-bold text-blue-700">1,5 % HT</span> du prix d'adjudication, ou frais fixes selon la catégorie du bien.</p>
        </div>
        <p className="text-xs text-slate-500 italic">Les frais sont affichés avant participation.</p>
      </div>
    ),
  },
  {
    num: "7",
    title: "Modalités de paiement",
    content: (
      <div className="space-y-2">
        <p>Le paiement doit intervenir dans un délai maximum de : <span className="font-bold text-blue-700">72 heures</span> après adjudication.</p>
        <p className="font-medium text-slate-700">Modes acceptés :</p>
        <ul className="list-disc list-inside text-slate-600 space-y-1">
          <li>Virement bancaire</li>
          <li>Paiement électronique</li>
          <li>Chèque certifié</li>
          <li>Autres moyens validés par MazadTN</li>
        </ul>
        <p className="font-medium text-slate-700 mt-2">Tout retard entraîne :</p>
        <ul className="list-disc list-inside text-red-600 space-y-1">
          <li>Annulation de la vente</li>
          <li>Conservation du dépôt de garantie</li>
        </ul>
      </div>
    ),
  },
  {
    num: "8",
    title: "Retrait du bien",
    content: (
      <ul className="list-disc list-inside text-slate-600 space-y-1.5">
        <li>Le retrait du bien intervient après paiement complet.</li>
        <li>Les frais de transport, manutention ou transfert restent à la charge de l'acheteur.</li>
        <li>Les biens sont vendus en l'état, sans garantie.</li>
      </ul>
    ),
  },
  {
    num: "9",
    title: "Responsabilité",
    content: (
      <div className="space-y-2">
        <p>MazadTN agit comme intermédiaire technique.</p>
        <p className="font-medium text-slate-700">MazadTN ne garantit pas :</p>
        <ul className="list-disc list-inside text-slate-600 space-y-1">
          <li>L'état du bien</li>
          <li>La conformité technique</li>
          <li>L'usage futur du bien</li>
        </ul>
        <p className="text-slate-500 italic text-sm">La responsabilité du vendeur demeure engagée.</p>
      </div>
    ),
  },
  {
    num: "10",
    title: "Annulation et défaut de paiement",
    content: (
      <div className="space-y-2">
        <p className="font-medium text-slate-700">En cas de défaut de paiement :</p>
        <ul className="list-disc list-inside text-slate-600 space-y-1">
          <li>La vente est annulée</li>
          <li>Le dépôt de garantie est conservé</li>
          <li>Le bien peut être remis en vente</li>
        </ul>
        <p className="text-slate-500 italic text-sm">MazadTN peut suspendre le compte utilisateur.</p>
      </div>
    ),
  },
  {
    num: "11",
    title: "Protection des données",
    content: (
      <div className="space-y-2">
        <p>Les données personnelles sont collectées uniquement pour :</p>
        <ul className="list-disc list-inside text-slate-600 space-y-1">
          <li>Gestion des enchères</li>
          <li>Obligations légales</li>
          <li>Sécurisation des transactions</li>
        </ul>
        <p className="text-xs text-slate-500 italic">Conformément à la réglementation tunisienne relative à la protection des données personnelles.</p>
      </div>
    ),
  },
  {
    num: "12",
    title: "Droit applicable",
    content: (
      <div className="space-y-2">
        <p>Les présentes CGV sont régies par le droit tunisien.</p>
        <p>Tout litige relève de la compétence exclusive des tribunaux tunisiens.</p>
      </div>
    ),
  },
];

export default function TermsOfSale() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-100 rounded-2xl mb-4">
          <Gavel className="w-7 h-7 text-blue-700" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Conditions Générales de Vente</h1>
        <p className="text-slate-500 text-sm">Plateforme MazadTN €” en vigueur à compter du 1er janvier 2025</p>
      </div>

      {/* Sections */}
      <div className="space-y-6">
        {sections.map((s) => (
          <div key={s.num} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="flex items-center gap-3 px-5 py-3 bg-blue-50 border-b border-blue-100">
              <span className="w-7 h-7 rounded-full bg-blue-700 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                {s.num}
              </span>
              <h2 className="font-semibold text-blue-900 text-base">{s.title}</h2>
            </div>
            <div className="px-5 py-4 text-sm text-slate-600 leading-relaxed">
              {s.content}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 text-center text-xs text-slate-400">
        © 2026 SQLFM €” MazadTN. Tous droits réservés.
      </div>

      <div className="mt-6 text-center">
        <Link to={createPageUrl("Home")} className="text-sm text-blue-700 hover:underline">
          † Retour à l'accueil
        </Link>
      </div>
    </div>
  );
}