import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Package, Gavel, CreditCard, Users, RefreshCw,
  ShieldCheck, ShieldX, Plus, Edit, Trash2, CheckCircle, XCircle, ArrowUpDown
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const ACTION_CONFIG = {
  lot_created:       { label: "Lot créé",           icon: Plus,         color: "text-green-600 bg-green-50" },
  lot_updated:       { label: "Lot modifié",         icon: Edit,         color: "text-blue-600 bg-blue-50" },
  lot_deleted:       { label: "Lot supprimé",        icon: Trash2,       color: "text-red-600 bg-red-50" },
  lot_approved:      { label: "Lot approuvé",        icon: ShieldCheck,  color: "text-emerald-600 bg-emerald-50" },
  lot_rejected:      { label: "Lot rejeté",          icon: ShieldX,      color: "text-orange-600 bg-orange-50" },
  auction_created:   { label: "Vente créée",         icon: Plus,         color: "text-green-600 bg-green-50" },
  auction_updated:   { label: "Vente modifiée",      icon: Edit,         color: "text-blue-600 bg-blue-50" },
  auction_closed:    { label: "Vente clôturée",      icon: CheckCircle,  color: "text-slate-600 bg-slate-50" },
  bid_placed:        { label: "Enchère placée",      icon: ArrowUpDown,  color: "text-purple-600 bg-purple-50" },
  bid_cancelled:     { label: "Enchère annulée",     icon: XCircle,      color: "text-red-600 bg-red-50" },
  payment_confirmed: { label: "Paiement confirmé",   icon: CheckCircle,  color: "text-green-600 bg-green-50" },
  payment_refunded:  { label: "Paiement remboursé",  icon: RefreshCw,    color: "text-yellow-600 bg-yellow-50" },
  user_role_changed: { label: "Rôle modifié",        icon: Users,        color: "text-indigo-600 bg-indigo-50" },
  user_disabled:     { label: "Utilisateur désactivé", icon: XCircle,    color: "text-red-600 bg-red-50" },
};

const ENTITY_ICONS = {
  lot: Package,
  auction: Gavel,
  bid: ArrowUpDown,
  payment: CreditCard,
  user: Users,
};

export default function ActivityLogViewer() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterEntity, setFilterEntity] = useState("all");
  const [filterAction, setFilterAction] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => { loadLogs(); }, []);

  async function loadLogs() {
    setLoading(true);
    const data = await base44.entities.ActivityLog.list("-created_date", 200);
    setLogs(data);
    setLoading(false);
  }

  const filtered = logs.filter((log) => {
    if (filterEntity !== "all" && log.entity_type !== filterEntity) return false;
    if (filterAction !== "all" && log.action !== filterAction) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        log.entity_label?.toLowerCase().includes(q) ||
        log.actor_email?.toLowerCase().includes(q) ||
        log.actor_name?.toLowerCase().includes(q) ||
        log.details?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-3 flex-wrap items-center">
        <Input
          placeholder="Rechercher..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-xl max-w-xs"
        />
        <Select value={filterEntity} onValueChange={setFilterEntity}>
          <SelectTrigger className="rounded-xl w-44">
            <SelectValue placeholder="Type d'entité" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les types</SelectItem>
            <SelectItem value="lot">Lots</SelectItem>
            <SelectItem value="auction">Ventes</SelectItem>
            <SelectItem value="bid">Enchères</SelectItem>
            <SelectItem value="payment">Paiements</SelectItem>
            <SelectItem value="user">Utilisateurs</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterAction} onValueChange={setFilterAction}>
          <SelectTrigger className="rounded-xl w-48">
            <SelectValue placeholder="Type d'action" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les actions</SelectItem>
            {Object.entries(ACTION_CONFIG).map(([key, val]) => (
              <SelectItem key={key} value={key}>{val.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" className="rounded-xl" onClick={loadLogs}>
          <RefreshCw className="w-4 h-4" />
        </Button>
        <span className="text-xs text-slate-400 ml-auto">{filtered.length} entrée(s)</span>
      </div>

      {/* Log List */}
      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Package className="w-10 h-10 mx-auto mb-3 text-slate-300" />
          <p>Aucune activité enregistrée</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((log) => {
            const cfg = ACTION_CONFIG[log.action] || { label: log.action, icon: Package, color: "text-slate-600 bg-slate-50" };
            const Icon = cfg.icon;
            const EntityIcon = ENTITY_ICONS[log.entity_type] || Package;
            return (
              <div key={log.id} className="bg-white rounded-xl border border-slate-100 p-3 flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${cfg.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-slate-800">{cfg.label}</span>
                    {log.entity_label && (
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <EntityIcon className="w-3 h-3" />
                        {log.entity_label}
                      </span>
                    )}
                  </div>
                  {log.details && (
                    <p className="text-xs text-slate-500 mt-0.5">{log.details}</p>
                  )}
                  <p className="text-xs text-slate-400 mt-1">
                    par <span className="font-medium text-slate-600">{log.actor_name || log.actor_email}</span>
                    {" €¢ "}
                    {log.created_date ? format(new Date(log.created_date), "d MMM yyyy Ã  HH:mm", { locale: fr }) : ""}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}