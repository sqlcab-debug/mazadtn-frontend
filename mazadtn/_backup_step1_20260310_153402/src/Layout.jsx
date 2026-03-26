import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Search, Heart, Menu, X, User, LogOut, Gavel, ChevronDown, Shield, Store, ClipboardCheck, MessageSquare, LayoutDashboard } from "lucide-react";
import NotificationBell from "./components/common/NotificationBell";
import CookieBanner from "./components/common/CookieBanner";
import TermsGate from "./components/common/TermsGate";
import AuctionCloser from "./components/common/AuctionCloser";
import LangProvider from "./components/common/LangProvider";
import { useLang } from "./components/common/i18n";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function LayoutInner({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const { lang, setLang, t, dir } = useLang();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
    // Check maintenance mode
    base44.entities.AppSettings.filter({ key: "maintenance_mode" }).then((settings) => {
      if (settings.length > 0 && settings[0].value === "true") {
        setMaintenanceMode(true);
      }
    }).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = createPageUrl("Catalogue") + `?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  const navPages = [
    { name: t("nav_home"), page: "Home" },
    { name: t("nav_catalogue"), page: "Catalogue" },
    { name: t("nav_sellers"), page: "Sellers" },
    { name: t("nav_how"), page: "HowItWorks" },
  ];

  // Show maintenance page to non-admins when maintenance mode is on
  if (maintenanceMode && user?.role !== "admin" && currentPageName !== "Maintenance") {
    window.location.href = createPageUrl("Maintenance");
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50" dir={dir}>
      <AuctionCloser />
      {/* Top Bar */}
      <div className="bg-blue-900 text-white text-xs py-1.5">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <span>{t("topbar")}</span>
          <div className="hidden sm:flex items-center gap-4">
            <span>{t("topbar_tva")}</span>
            <span>€¢</span>
            <span>{t("topbar_payment")}</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-4">
            {/* Logo */}
            <Link to={createPageUrl("Home")} className="flex-shrink-0 flex items-center gap-2">
              <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699f74f591efb08b84606297/f28a6d56f_41872.jpg"
                alt="MazadTN"
                className="h-12 w-auto object-contain"
              />
              <div className="hidden sm:block">
                <p className="text-xs text-slate-500">{lang === "ar" ? "Ù…Ø²Ø§Ø¯Ø§Øª Ø¹Ø¨Ø± Ø§Ù„Ø¥Ù†ØªØ±Ù†Øª" : "Enchères en ligne"}</p>
              </div>
            </Link>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-4">
              <div className="relative">
                <Search className={`absolute ${dir === "rtl" ? "right-3" : "left-3"} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400`} />
                <input
                  type="text"
                  placeholder={t("search_placeholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full ${dir === "rtl" ? "pr-10 pl-4" : "pl-10 pr-4"} py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition`}
                  dir={dir}
                />
              </div>
            </form>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {/* Language switcher */}
              <button
                onClick={() => setLang(lang === "fr" ? "ar" : "fr")}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-100 transition"
                title={lang === "fr" ? "Ø¹Ø±Ø¨ÙŠ" : "Français"}
              >
                {lang === "fr" ? "ðŸ‡¹ðŸ‡³ Ø¹Ø±Ø¨ÙŠ" : "ðŸ‡«ðŸ‡· FR"}
              </button>

              <Link to={createPageUrl("Favorites")}>
                <Button variant="ghost" size="icon" className="hidden sm:flex rounded-xl hover:bg-slate-100">
                  <Heart className="w-5 h-5 text-slate-600" />
                </Button>
              </Link>

              {user && <NotificationBell userEmail={user.email} />}

              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button className="rounded-xl bg-blue-700 hover:bg-blue-800 gap-2">
                      <User className="w-4 h-4" />
                      <span className="hidden sm:inline text-sm">{user.full_name || t("my_account")}</span>
                      <ChevronDown className="w-3 h-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align={dir === "rtl" ? "start" : "end"} className="w-56 rounded-xl">
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("Dashboard")} className="cursor-pointer">
                        <LayoutDashboard className="w-4 h-4 mr-2" />
                        Tableau de bord
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("MyBids")} className="cursor-pointer">
                        <Gavel className="w-4 h-4 mr-2" />
                        {t("my_bids")}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("Favorites")} className="cursor-pointer">
                        <Heart className="w-4 h-4 mr-2" />
                        {t("my_favorites")}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("Profile")} className="cursor-pointer">
                        <User className="w-4 h-4 mr-2" />
                        {t("my_profile")}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("Messages")} className="cursor-pointer">
                        <MessageSquare className="w-4 h-4 mr-2" />
                        {t("messages")}
                      </Link>
                    </DropdownMenuItem>
                    {(user.role === "vendeur" || user.role === "huissier" || user.role === "admin") && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl("SellerSpace")} className="cursor-pointer">
                            <Store className="w-4 h-4 mr-2" />
                            {t("seller_space")}
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    {(user.role === "superviseur") && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl("SupervisorSpace")} className="cursor-pointer">
                            <ClipboardCheck className="w-4 h-4 mr-2" />
                            {t("supervisor_space")}
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    {user.role === "admin" && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl("Admin")} className="cursor-pointer">
                            <Shield className="w-4 h-4 mr-2" />
                            {t("admin")}
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => base44.auth.logout()} className="cursor-pointer text-red-600">
                      <LogOut className="w-4 h-4 mr-2" />
                      {t("logout")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  onClick={() => base44.auth.redirectToLogin()}
                  className="rounded-xl bg-blue-700 hover:bg-blue-800 gap-2"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline text-sm">{t("login")}</span>
                </Button>
              )}

              {/* Mobile menu */}
              <Button
                variant="ghost"
                size="icon"
                className="sm:hidden rounded-xl"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden sm:flex items-center gap-1 mt-2 -mb-1">
            {navPages.map((p) => (
              <Link
                key={p.page}
                to={createPageUrl(p.page)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                  currentPageName === p.page
                    ? "text-blue-700 bg-blue-50"
                    : "text-slate-600 hover:text-blue-700 hover:bg-slate-50"
                }`}
              >
                {p.name}
              </Link>
            ))}
            {/* Mobile language toggle in nav bar */}
            <button
              onClick={() => setLang(lang === "fr" ? "ar" : "fr")}
              className="sm:hidden ms-auto px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-100 transition"
            >
              {lang === "fr" ? "Ø¹Ø±Ø¨ÙŠ" : "FR"}
            </button>
          </nav>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="sm:hidden border-t bg-white px-4 py-3 space-y-1">
            {navPages.map((p) => (
              <Link
                key={p.page}
                to={createPageUrl(p.page)}
                onClick={() => setIsMenuOpen(false)}
                className="block px-4 py-2.5 text-sm font-medium rounded-lg text-slate-700 hover:bg-slate-50"
              >
                {p.name}
              </Link>
            ))}
            <button
              onClick={() => { setLang(lang === "fr" ? "ar" : "fr"); setIsMenuOpen(false); }}
              className="w-full text-start px-4 py-2.5 text-sm font-medium rounded-lg text-slate-700 hover:bg-slate-50"
            >
              ðŸŒ {lang === "fr" ? "Ø¹Ø±Ø¨ÙŠ" : "Français"}
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-safe">
        <TermsGate>{children}</TermsGate>
      </main>

      <CookieBanner />

      {/* Footer */}
      <footer className="bg-blue-950 text-white mt-12">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Gavel className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg font-bold">MazadTN</span>
              </div>
              <p className="text-blue-200 text-sm leading-relaxed">
                {t("footer_tagline")}
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-amber-400">{t("footer_buy")}</h4>
              <ul className="space-y-2 text-sm text-blue-200">
                <li><Link to={createPageUrl("Catalogue")} className="hover:text-white transition">{t("footer_all_sales")}</Link></li>
                <li><Link to={createPageUrl("HowItWorks")} className="hover:text-white transition">{t("footer_buyer_guide")}</Link></li>
                <li><Link to={createPageUrl("HowItWorks")} className="hover:text-white transition">{t("footer_faq")}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-amber-400">{t("footer_sell")}</h4>
              <ul className="space-y-2 text-sm text-blue-200">
                <li><a href="#" className="hover:text-white transition">{t("footer_sell_with")}</a></li>
                <li><a href="#" className="hover:text-white transition">{t("footer_seller_resources")}</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-amber-400">{t("footer_legal")}</h4>
              <ul className="space-y-2 text-sm text-blue-200">
                <li><Link to={createPageUrl("TermsOfSale")} className="hover:text-white transition">{t("footer_terms")}</Link></li>
                <li><a href="#" className="hover:text-white transition">{t("footer_privacy")}</a></li>
                <li><a href="#" className="hover:text-white transition">{t("footer_inpdp")}</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-blue-800 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-blue-300">{t("footer_copy")}</p>
            <div className="flex items-center gap-3 text-xs text-blue-300">
              <span>ðŸ‡¹ðŸ‡³ {lang === "ar" ? "ØªÙˆÙ†Ø³" : "Tunisie"}</span>
              <span>€¢</span>
              <span>{t("footer_currency")}</span>
              <span>€¢</span>
              <span>{t("footer_vat")}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function Layout({ children, currentPageName }) {
  return (
    <LangProvider>
      <LayoutInner currentPageName={currentPageName}>{children}</LayoutInner>
    </LangProvider>
  );
}