import {
  User,
  Gavel,
  ShoppingBag,
  MessageSquare,
  FileText,
  CircleHelp,
  Handshake,
} from "lucide-react";
import mazadLogo from "../../assets/mazadtn-logo.png";

function Placeholder({ title, text }) {
  return (
    <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 min-h-[420px] flex items-center justify-center px-8">
      <div className="text-center">
        <div className="text-[22px] font-semibold text-slate-800 mb-3">{title}</div>
        <div className="text-slate-500 max-w-[520px]">{text}</div>
      </div>
    </div>
  );
}

function SectionButton({ icon: Icon, label, active }) {
  return (
    <div
      className={[
        "flex items-center gap-4 rounded-2xl border px-5 py-4 transition",
        active
          ? "border-slate-200 bg-slate-50 shadow-sm"
          : "border-slate-200 bg-white",
      ].join(" ")}
    >
      <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-[16px] font-medium text-slate-700">{label}</div>
    </div>
  );
}

export default function UserContentPanel({ currentTab, userName }) {
  const panelMap = {
    profile: {
      title: "Mes informations",
      text: "Consultez et mettez à jour vos informations personnelles, coordonnées et préférences de compte.",
    },
    bids: {
      title: "Mes enchères",
      text: "Retrouvez l’historique de vos enchères, leur statut et les lots sur lesquels vous êtes actuellement positionné.",
    },
    purchases: {
      title: "Mes achats",
      text: "Visualisez vos achats, adjudications, paiements en attente et documents associés.",
    },
    messages: {
      title: "Mes messages",
      text: "Centralisez vos échanges avec l’équipe MazadTN, les vendeurs et les notifications de plateforme.",
    },
    documents: {
      title: "Mes documents",
      text: "Accédez à vos justificatifs, factures, attestations et autres documents téléchargeables.",
    },
    help: {
      title: "Aide & FAQ",
      text: "Retrouvez les réponses aux questions fréquentes et les informations utiles sur le fonctionnement de la plateforme.",
    },
    sponsor: {
      title: "Espace sponsor",
      text: "Espace dédié aux partenaires, mises en avant, visibilité et accompagnement commercial.",
    },
  };

  const current = panelMap[currentTab] || panelMap.profile;

  return (
    <section className="flex-1">
      <div className="mb-6">
        <h1 className="text-[54px] leading-none font-semibold text-[#10284d] mb-4">
          Espace utilisateur
        </h1>
        <div className="text-[20px] text-slate-500">
          MazadTN — {userName || "Utilisateur"}
        </div>
      </div>

      <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-6">
        <div className="grid grid-cols-[280px_1fr] gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden">
                <img src={mazadLogo} alt="MazadTN" className="w-9 h-9 object-contain" />
              </div>
              <div className="text-[16px] font-semibold text-slate-800">Espace utilisateur</div>
            </div>

            <SectionButton icon={User} label="Mes informations" active={currentTab === "profile"} />
            <SectionButton icon={Gavel} label="Mes enchères" active={currentTab === "bids"} />
            <SectionButton icon={ShoppingBag} label="Mes achats" active={currentTab === "purchases"} />
            <SectionButton icon={MessageSquare} label="Mes messages" active={currentTab === "messages"} />
            <SectionButton icon={FileText} label="Mes documents" active={currentTab === "documents"} />
            <SectionButton icon={CircleHelp} label="Aide & FAQ" active={currentTab === "help"} />
            <SectionButton icon={Handshake} label="Espace sponsor" active={currentTab === "sponsor"} />
          </div>

          <Placeholder title={current.title} text={current.text} />
        </div>
      </div>
    </section>
  );
}
