import { useEffect, useRef, useState } from "react";
import {
  Bell,
  ChevronDown,
  Gavel,
  Grid2x2,
  Heart,
  LogIn,
  LogOut,
  MessageSquare,
  Shield,
  Store,
  User,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../lib/AuthContext";

function MenuItem({ to, icon, children, danger = false, onClick }) {
  const Icon = icon;
  const baseClass = "w-full flex items-center gap-3 px-4 py-3 text-sm transition";
  const colorClass = danger
    ? "text-red-500 hover:bg-red-50"
    : "text-slate-700 hover:bg-slate-50";

  if (to) {
    return (
      <Link to={to} className={`${baseClass} ${colorClass}`} onClick={onClick}>
        <Icon className="w-4 h-4 shrink-0" />
        <span>{children}</span>
      </Link>
    );
  }

  return (
    <button type="button" className={`${baseClass} ${colorClass}`} onClick={onClick}>
      <Icon className="w-4 h-4 shrink-0" />
      <span>{children}</span>
    </button>
  );
}

export default function HeaderAuthActions({ showIcons = true }) {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  const displayName = user?.full_name || user?.email || "Mon compte";
  const role = String(user?.role || "").toLowerCase();
  const isAdmin =
  role === "admin" ||
  role === "superadmin" ||
  role === "administrator" ||
  role === "supervisor";

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate("/login");
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(event.target)) setOpen(false);
    }
    function handleEscape(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  if (loading) {
    return <div className="text-sm text-slate-500">Chargement...</div>;
  }

  if (!isAuthenticated) {
    return (
      <Link
        to="/login"
        className="h-11 px-4 rounded-xl bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-blue-800"
      >
        <LogIn className="w-4 h-4" />
        Connexion
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3 flex-wrap xl:flex-nowrap">
      {showIcons && (
        <>
          <button className="w-10 h-10 rounded-xl border border-slate-300 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50">
            <Heart className="w-5 h-5" />
          </button>
          <button className="w-10 h-10 rounded-xl border border-slate-300 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50">
            <Bell className="w-5 h-5" />
          </button>
        </>
      )}

      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="h-11 px-4 rounded-xl bg-blue-700 text-white flex items-center gap-2 shadow-sm hover:bg-blue-800 min-w-[220px] justify-between"
        >
          <div className="flex items-center gap-2 min-w-0">
            <User className="w-4 h-4 shrink-0" />
            <span className="text-sm font-semibold whitespace-nowrap overflow-hidden text-ellipsis">
              {displayName}
            </span>
          </div>
          <ChevronDown className={`w-4 h-4 shrink-0 transition ${open ? "rotate-180" : ""}`} />
        </button>

        {open && (
          <div className="absolute right-0 mt-2 w-[250px] rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden z-50">

            <MenuItem to="/dashboard" icon={Grid2x2} onClick={() => setOpen(false)}>
              Tableau de bord
            </MenuItem>
            <MenuItem to="/my-bids" icon={Gavel} onClick={() => setOpen(false)}>
              Mes encheres
            </MenuItem>
            <MenuItem to="/favorites" icon={Heart} onClick={() => setOpen(false)}>
              Mes favoris
            </MenuItem>
            <MenuItem to="/profile" icon={User} onClick={() => setOpen(false)}>
              Mon profil
            </MenuItem>
            <MenuItem to="/messages" icon={MessageSquare} onClick={() => setOpen(false)}>
              Messages
            </MenuItem>

            <div className="border-t border-slate-100" />

            <MenuItem to="/seller-space" icon={Store} onClick={() => setOpen(false)}>
              Espace Vendeur
            </MenuItem>

            {isAdmin && (
              <MenuItem to="/admin" icon={Shield} onClick={() => setOpen(false)}>
                Administration
              </MenuItem>
            )}

            <div className="border-t border-slate-100" />

            <MenuItem icon={LogOut} danger onClick={handleLogout}>
              Deconnexion
            </MenuItem>
          </div>
        )}
      </div>
    </div>
  );
}