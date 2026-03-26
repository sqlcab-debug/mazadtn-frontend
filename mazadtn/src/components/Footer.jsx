import mazadLogo from "../assets/mazadtn-logo.png";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-10">
      <div className="max-w-[1400px] mx-auto px-4 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src={mazadLogo} alt="MazadTN" className="w-12 h-12 object-contain" />
          <div>
            <div className="text-[24px] leading-none font-semibold text-[#12356f]">
              Mazad<span className="text-[#57a51f]">TN</span>
            </div>
            <div className="text-sm text-slate-500">
              Enchères publiques sécurisées
            </div>
          </div>
        </div>

        <div className="text-sm text-slate-500 text-center md:text-right">
          © 2026 MazadTN — Tous droits réservés
        </div>
      </div>
    </footer>
  );
}
