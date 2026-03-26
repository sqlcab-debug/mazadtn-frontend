import { useState, useEffect, useRef } from "react";
import { UserPlus, Search, Gavel, Trophy, Play, X } from "lucide-react";

const STEPS = [
  { icon: UserPlus, color: "bg-blue-500", label: "Créer un compte", desc: "Inscription gratuite en 2 minutes" },
  { icon: Search,   color: "bg-amber-500", label: "Parcourir les lots", desc: "Filtrez par catégorie ou gouvernorat" },
  { icon: Gavel,    color: "bg-green-500", label: "Enchérir", desc: "Placez votre offre en un clic" },
  { icon: Trophy,   color: "bg-purple-500", label: "Remporter le lot", desc: "Recevez une confirmation immédiate" },
];

export default function TutorialVideo() {
  const [open, setOpen] = useState(false);

  return (
    <section className="max-w-7xl mx-auto px-4 py-10">
      <div className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 rounded-3xl overflow-hidden">
        <div className="flex flex-col lg:flex-row items-center gap-8 p-8 lg:p-12">

          {/* Left: text + steps */}
          <div className="flex-1 text-white">
            <span className="inline-block bg-amber-400 text-blue-950 text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-wide">
              Tutoriel
            </span>
            <h2 className="text-2xl lg:text-3xl font-bold mb-3">
              Comment participer à une enchère ?
            </h2>
            <p className="text-blue-200 text-sm mb-6 leading-relaxed">
              Regardez notre guide pas à pas pour créer votre compte et remporter votre premier lot sur MazadTN.
            </p>

            {/* Mini steps */}
            <div className="space-y-3">
              {STEPS.map((step, i) => {
                const Icon = step.icon;
                return (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-xl ${step.color} flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{step.label}</p>
                      <p className="text-xs text-blue-300">{step.desc}</p>
                    </div>
                    <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 ml-auto">
                      <span className="text-[10px] font-bold text-white">{i + 1}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: thumbnail with play button */}
          <div className="flex-shrink-0 w-full lg:w-80 xl:w-96">
            <button
              onClick={() => setOpen(true)}
              className="relative w-full rounded-2xl overflow-hidden group shadow-2xl block"
              aria-label="Lancer le tutoriel vidéo"
            >
              <div className="aspect-video bg-gradient-to-br from-blue-950 to-slate-900 flex flex-col items-center justify-center relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-48 h-48 rounded-full bg-blue-800/30 animate-pulse" />
                  <div className="w-32 h-32 rounded-full bg-blue-700/40 absolute" />
                </div>
                <div className="relative z-10 w-36 h-24 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 mb-4 flex items-center justify-center">
                  <div className="space-y-1.5 w-24">
                    <div className="h-2 bg-white/40 rounded-full" />
                    <div className="h-2 bg-white/25 rounded-full w-3/4" />
                    <div className="h-4 bg-amber-400/60 rounded-lg mt-2" />
                    <div className="h-2 bg-white/20 rounded-full" />
                  </div>
                </div>
                <div className="relative z-10 w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-200">
                  <Play className="w-6 h-6 text-blue-800 ml-1" fill="currentColor" />
                </div>
                <p className="relative z-10 text-white/70 text-xs mt-3 font-medium">Regarder la démo · ~3 min</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setOpen(false)}
        >
          <div className="relative w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setOpen(false)}
              className="absolute -top-10 right-0 text-white/80 hover:text-white flex items-center gap-2 text-sm"
            >
              <X className="w-5 h-5" /> Fermer
            </button>
            <div className="bg-black rounded-2xl overflow-hidden shadow-2xl">
              <div className="aspect-video w-full bg-gradient-to-br from-slate-900 to-blue-950 relative">
                <AnimatedTutorial loop />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

const STEP_DURATION = 3000; // ms per step

function AnimatedTutorial({ loop = false }) {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef(null);
  const progressRef = useRef(null);

  const frames = [
    {
      title: "Ã‰tape 1 €” Créer votre compte",
      desc: "Cliquez sur « Connexion » en haut à droite, puis inscrivez-vous avec votre email.",
      bg: "from-blue-900 to-blue-800",
      accent: "bg-blue-500",
      ui: <RegisterUI />,
    },
    {
      title: "Ã‰tape 2 €” Parcourir les lots",
      desc: "Accédez au Catalogue, filtrez par catégorie ou gouvernorat pour trouver votre lot.",
      bg: "from-amber-900 to-amber-800",
      accent: "bg-amber-500",
      ui: <BrowseUI />,
    },
    {
      title: "Ã‰tape 3 €” Placer une enchère",
      desc: "Sur la page du lot, entrez votre montant et cliquez sur « Enchérir maintenant ».",
      bg: "from-green-900 to-green-800",
      accent: "bg-green-500",
      ui: <BidUI />,
    },
    {
      title: "Ã‰tape 4 €” Remporter le lot",
      desc: "Si vous êtes le meilleur enchérisseur à la clôture, vous recevez une confirmation par email !",
      bg: "from-purple-900 to-purple-800",
      accent: "bg-purple-500",
      ui: <WinUI />,
    },
  ];

  useEffect(() => {
    setProgress(0);
    const tick = 50;
    progressRef.current = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(progressRef.current);
          return 100;
        }
        return p + (tick / STEP_DURATION) * 100;
      });
    }, tick);

    intervalRef.current = setTimeout(() => {
      setStep(s => {
        if (!loop && s === frames.length - 1) return s;
        return (s + 1) % frames.length;
      });
    }, STEP_DURATION);

    return () => {
      clearInterval(progressRef.current);
      clearTimeout(intervalRef.current);
    };
  }, [step]);

  const current = frames[step];

  return (
    <div className={`w-full h-full bg-gradient-to-br ${current.bg} flex flex-col`}>
      {/* Progress bars */}
      <div className="flex gap-1.5 p-3">
        {frames.map((_, i) => (
          <div key={i} className="h-1 flex-1 rounded-full bg-white/20 overflow-hidden">
            {i < step && <div className="h-full w-full bg-white rounded-full" />}
            {i === step && <div className="h-full bg-white rounded-full transition-none" style={{ width: `${progress}%` }} />}
          </div>
        ))}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 pb-6">
        <div className="text-white w-full">
          <div className={`inline-block ${current.accent} text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full mb-2`}>
            {step + 1} / {frames.length}
          </div>
          <h3 className="text-sm font-bold mb-1 text-white">{current.title}</h3>
          <p className="text-white/60 text-xs leading-relaxed">{current.desc}</p>
        </div>

        {/* UI mockup */}
        <div className="w-full scale-90 origin-top">
          {current.ui}
        </div>
      </div>
    </div>
  );
}

function RegisterUI() {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-2xl text-slate-800 text-sm">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-6 h-6 bg-blue-700 rounded-lg" />
        <span className="font-bold text-blue-900 text-xs">MazadTN</span>
      </div>
      <p className="font-semibold text-slate-900 mb-3 text-base">Créer un compte</p>
      <div className="space-y-2 mb-3">
        <div className="h-8 bg-slate-100 rounded-lg flex items-center px-3 text-xs text-slate-400">Prénom et Nom</div>
        <div className="h-8 bg-slate-100 rounded-lg flex items-center px-3 text-xs text-slate-400">Adresse email</div>
        <div className="h-8 bg-slate-100 rounded-lg flex items-center px-3 text-xs text-slate-400">Mot de passe</div>
      </div>
      <div className="h-9 bg-blue-700 rounded-xl flex items-center justify-center text-white text-xs font-semibold">
        S'inscrire gratuitement
      </div>
      <p className="text-[10px] text-slate-400 text-center mt-2">Déjà un compte ? Se connecter</p>
    </div>
  );
}

function BrowseUI() {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-2xl text-slate-800 text-sm">
      <div className="h-7 bg-slate-100 rounded-lg flex items-center px-3 text-xs text-slate-400 mb-3">
        ðŸ” Rechercher un lot...
      </div>
      <div className="flex gap-1.5 mb-3 flex-wrap">
        {["Véhicules", "Immobilier", "Matériel"].map(cat => (
          <span key={cat} className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${cat === "Véhicules" ? "bg-blue-100 text-blue-700 border-blue-200" : "bg-slate-50 text-slate-500 border-slate-200"}`}>{cat}</span>
        ))}
      </div>
      {[
        { title: "Renault Clio 2022", price: "12 500 TND", badge: "Actif" },
        { title: "Local commercial Sfax", price: "85 000 TND", badge: "2h restant" },
      ].map((item, i) => (
        <div key={i} className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 mb-1.5">
          <div className="w-10 h-10 bg-gradient-to-br from-slate-200 to-slate-300 rounded-lg flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate">{item.title}</p>
            <p className="text-[10px] text-amber-600 font-bold">{item.price}</p>
          </div>
          <span className="text-[9px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-semibold">{item.badge}</span>
        </div>
      ))}
    </div>
  );
}

function BidUI() {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-2xl text-slate-800 text-sm">
      <div className="flex gap-1.5 mb-3">
        <div className="w-24 h-16 bg-gradient-to-br from-slate-200 to-slate-300 rounded-lg" />
        <div className="flex-1">
          <p className="font-semibold text-xs text-slate-900">Renault Clio 2022</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Réf: VH-2024-001</p>
          <span className="text-[9px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">Actif</span>
        </div>
      </div>
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-3">
        <p className="text-[10px] text-amber-700 font-medium">Prix actuel</p>
        <p className="text-lg font-bold text-amber-700">12 500 TND</p>
        <p className="text-[9px] text-slate-400">Prochain pas : 12 750 TND</p>
      </div>
      <div className="h-8 bg-slate-100 rounded-lg flex items-center px-3 text-xs text-slate-400 mb-2">
        Votre enchère : 12 750 TND
      </div>
      <div className="h-9 bg-blue-700 rounded-xl flex items-center justify-center text-white text-xs font-semibold">
        ðŸ”¨ Enchérir maintenant
      </div>
    </div>
  );
}

function WinUI() {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-2xl text-center text-slate-800">
      <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-3">
        <Trophy className="w-8 h-8 text-amber-500" />
      </div>
      <p className="font-bold text-green-700 text-base mb-1">Félicitations !</p>
      <p className="text-xs text-slate-500 mb-3">Vous avez remporté le lot</p>
      <div className="bg-green-50 border border-green-200 rounded-xl p-3 mb-3">
        <p className="font-semibold text-sm">Renault Clio 2022</p>
        <p className="text-lg font-bold text-green-700 mt-1">12 750 TND</p>
      </div>
      <div className="h-8 bg-green-600 rounded-xl flex items-center justify-center text-white text-xs font-semibold">
        œ‰ï¸ Confirmation envoyée
      </div>
      <p className="text-[10px] text-slate-400 mt-2">Consultez vos messages pour les détails</p>
    </div>
  );
}