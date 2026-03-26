import { UserPlus, Search, Gavel, Trophy, CheckCircle, CreditCard, Bell, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import TutorialVideo from "../components/home/TutorialVideo";

const STEPS = [
  {
    icon: UserPlus,
    color: "bg-blue-100 text-blue-700",
    num: "01",
    title: "Créez votre compte gratuitement",
    desc: "Inscrivez-vous en quelques secondes avec votre adresse email. Complétez votre profil avec vos informations et justificatifs d'identité pour être validé et pouvoir enchérir.",
  },
  {
    icon: Search,
    color: "bg-amber-100 text-amber-700",
    num: "02",
    title: "Parcourez les ventes en cours",
    desc: "Explorez notre catalogue de lots : véhicules, immobilier, matériel industriel, équipements... Filtrez par catégorie, gouvernorat ou utilisez la recherche.",
  },
  {
    icon: Bell,
    color: "bg-indigo-100 text-indigo-700",
    num: "03",
    title: "Activez vos alertes",
    desc: "Configurez des alertes pour être notifié dès qu'un lot qui vous intéresse est mis en vente ou lorsque les enchères touchent à leur fin.",
  },
  {
    icon: Gavel,
    color: "bg-green-100 text-green-700",
    num: "04",
    title: "Placez vos enchères",
    desc: "Entrez votre montant et cliquez sur « Enchérir ». Utilisez l'enchère automatique (proxy) pour ne jamais rater une vente, même si vous n'êtes pas connecté.",
  },
  {
    icon: Trophy,
    color: "bg-purple-100 text-purple-700",
    num: "05",
    title: "Remportez le lot",
    desc: "Si vous êtes le meilleur enchérisseur à la clôture, vous recevez une confirmation par email avec les instructions de paiement et de retrait.",
  },
  {
    icon: CreditCard,
    color: "bg-rose-100 text-rose-700",
    num: "06",
    title: "Finalisez le paiement",
    desc: "Réglez votre achat selon les modalités précisées (virement, chèque, espèces). Une facture détaillée vous sera remise avec tous les frais inclus.",
  },
];

const FAQS = [
  { q: "L'inscription est-elle payante ?", a: "Non, l'inscription sur MazadTN est totalement gratuite." },
  { q: "Puis-je enchérir sans créer de compte ?", a: "Non, vous devez créer un compte et le faire valider pour pouvoir enchérir." },
  { q: "Qu'est-ce que l'enchère automatique (proxy) ?", a: "C'est une mise maximale que vous définissez. Le système enchérit automatiquement pour vous jusqu'à ce montant." },
  { q: "Quels sont les frais acheteur ?", a: "Les frais acheteur varient selon les ventes (généralement entre 5% et 15%). Ils sont clairement indiqués sur chaque fiche lot." },
  { q: "Comment se passe le retrait du lot ?", a: "Les modalités de retrait sont précisées par le vendeur sur la fiche lot. Vous serez contacté après confirmation du paiement." },
  { q: "Que se passe-t-il si je remporte une enchère mais ne paye pas ?", a: "Votre compte sera suspendu et vous ne pourrez plus enchérir sur la plateforme." },
];

export default function HowItWorks() {
  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero */}
      <div className="bg-gradient-to-br from-blue-900 to-blue-700 text-white py-14 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-block bg-amber-400 text-blue-950 text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-wide">
            Guide d'utilisation
          </span>
          <h1 className="text-3xl lg:text-4xl font-bold mb-4">Comment ça marche ?</h1>
          <p className="text-blue-200 text-base leading-relaxed">
            Participez aux enchères en ligne en toute simplicité. Suivez notre guide pas à pas pour créer votre compte et remporter vos premiers lots.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mt-6 text-sm">
            <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
              <ShieldCheck className="w-4 h-4 text-amber-400" /> Plateforme sécurisée
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
              <CheckCircle className="w-4 h-4 text-green-400" /> Inscription gratuite
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
              <Gavel className="w-4 h-4 text-blue-300" /> Enchères en temps réel
            </div>
          </div>
        </div>
      </div>

      {/* Tutorial video section */}
      <TutorialVideo />

      {/* Steps */}
      <section className="max-w-5xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-slate-900 text-center mb-10">Les étapes en détail</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 flex gap-4 hover:shadow-md transition">
                <div className="flex-shrink-0">
                  <div className={`w-12 h-12 rounded-2xl ${step.color} flex items-center justify-center`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{step.num}</span>
                  <h3 className="font-semibold text-slate-900 mt-0.5 mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 pb-16">
        <h2 className="text-2xl font-bold text-slate-900 text-center mb-8">Questions fréquentes</h2>
        <div className="space-y-3">
          {FAQS.map((faq, i) => (
            <details key={i} className="bg-white border border-slate-100 rounded-2xl p-5 group cursor-pointer">
              <summary className="font-semibold text-slate-900 text-sm list-none flex justify-between items-center">
                {faq.q}
                <span className="text-slate-400 group-open:rotate-180 transition-transform text-lg">€º</span>
              </summary>
              <p className="text-sm text-slate-500 mt-3 leading-relaxed">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <div className="bg-blue-900 text-white py-12 px-4">
        <div className="max-w-xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-3">Prêt à enchérir ?</h2>
          <p className="text-blue-200 text-sm mb-6">Rejoignez des milliers d'enchérisseurs sur MazadTN dès aujourd'hui.</p>
          <Link
            to={createPageUrl("Catalogue")}
            className="inline-block bg-amber-400 hover:bg-amber-300 text-blue-950 font-bold px-8 py-3 rounded-xl transition text-sm"
          >
            Voir les enchères en cours †’
          </Link>
        </div>
      </div>
    </div>
  );
}