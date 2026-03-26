import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { logActivity } from "../components/utils/logActivity";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Clock, Package, Eye, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";

const STATUS_LABELS = {
  pending: { label: "En attente", color: "bg-amber-100 text-amber-700" },
  active: { label: "Actif", color: "bg-green-100 text-green-700" },
  closed: { label: "Terminé", color: "bg-slate-100 text-slate-600" },
  cancelled: { label: "Annulé", color: "bg-red-100 text-red-700" },
};

export default function SupervisorSpace() {
  const [user, setUser] = useState(null);
  const [lots, setLots] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [expandedLot, setExpandedLot] = useState(null);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    const userData = await base44.auth.me().catch(() => null);
    if (!userData) { base44.auth.redirectToLogin(); return; }
    if (userData.role !== "superviseur" && userData.role !== "admin") {
      window.location.href = "/";
      return;
    }
    setUser(userData);
    await fetchLots();
    setLoading(false);
  }

  async function fetchLots() {
    const all = await base44.entities.Lot.list("-created_date", 200);
    setLots(all);
  }

  async function approveLot(lot) {
    await base44.entities.Lot.update(lot.id, { status: "active" });
    toast.success(`Lot "${lot.title}" activé avec succès`);
    await logActivity({ action: "lot_approved", entity_type: "lot", entity_id: lot.id, entity_label: lot.title, actor: user, details: `Approuvé par le superviseur` });
    await fetchLots();
  }

  async function rejectLot(lot) {
    await base44.entities.Lot.update(lot.id, { status: "cancelled" });
    toast.success(`Lot "${lot.title}" annulé`);
    await logActivity({ action: "lot_rejected", entity_type: "lot", entity_id: lot.id, entity_label: lot.title, actor: user, details: `Rejeté par le superviseur` });
    await fetchLots();
  }

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-3">
      {[1,2,3].map(i => <div key={i} className="h-20 bg-slate-100 rounded-2xl animate-pulse" />)}
    </div>
  );

  const filtered = lots.filter(l => filter === "all" ? true : l.status === filter);
  const pendingCount = lots.filter(l => l.status === "pending").length;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Espace Superviseur</h1>
        <p className="text-slate-500 text-sm mt-1">
          Validez et activez les lots soumis par les vendeurs
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 text-center">
          <Clock className="w-6 h-6 text-amber-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-amber-700">{pendingCount}</p>
          <p className="text-xs text-amber-600">En attente de validation</p>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-2xl p-5 text-center">
          <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-green-700">{lots.filter(l => l.status === "active").length}</p>
          <p className="text-xs text-green-600">Lots actifs</p>
        </div>
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 text-center">
          <Package className="w-6 h-6 text-slate-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-slate-700">{lots.length}</p>
          <p className="text-xs text-slate-500">Total des lots</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {[
          { value: "pending", label: "En attente" },
          { value: "active", label: "Actifs" },
          { value: "cancelled", label: "Annulés" },
          { value: "all", label: "Tous" },
        ].map(tab => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
              filter === tab.value
                ? "bg-blue-700 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
            {tab.value === "pending" && pendingCount > 0 && (
              <span className="ml-2 bg-amber-500 text-white text-xs rounded-full px-1.5 py-0.5">{pendingCount}</span>
            )}
          </button>
        ))}
      </div>

      {/* Lots List */}
      <div className="space-y-3">
        {filtered.map(lot => (
          <div key={lot.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
            <div className="p-4 flex items-center gap-4">
              {/* Image */}
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                {lot.images?.[0] ? (
                  <img src={lot.images[0]} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="w-5 h-5 text-slate-300" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-sm text-slate-900 truncate">{lot.title}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_LABELS[lot.status]?.color || "bg-slate-100 text-slate-600"}`}>
                    {STATUS_LABELS[lot.status]?.label || lot.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Vendeur: <strong>{lot.seller_name || lot.created_by}</strong> €¢{" "}
                  {(lot.starting_price || 0).toLocaleString("fr-TN")} TND €¢{" "}
                  {lot.governorate}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => setExpandedLot(expandedLot === lot.id ? null : lot.id)}
                  className="p-2 text-slate-400 hover:text-slate-600"
                >
                  {expandedLot === lot.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {lot.status === "pending" && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-xl border-red-200 text-red-600 hover:bg-red-50 gap-1"
                      onClick={() => rejectLot(lot)}
                    >
                      <XCircle className="w-3.5 h-3.5" /> Rejeter
                    </Button>
                    <Button
                      size="sm"
                      className="rounded-xl bg-green-600 hover:bg-green-700 gap-1"
                      onClick={() => approveLot(lot)}
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Valider
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Expanded Details */}
            {expandedLot === lot.id && (
              <div className="border-t border-slate-100 px-4 py-4 bg-slate-50 grid grid-cols-2 gap-3 text-sm">
                {lot.description && (
                  <div className="col-span-2">
                    <p className="text-xs text-slate-400 mb-1">Description</p>
                    <p className="text-slate-700">{lot.description}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-slate-400 mb-1">Référence</p>
                  <p className="text-slate-700">{lot.reference || "€”"}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Ã‰tat</p>
                  <p className="text-slate-700">{lot.condition || "€”"}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Ville</p>
                  <p className="text-slate-700">{lot.city || "€”"}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Date de fin</p>
                  <p className="text-slate-700">{lot.end_date ? new Date(lot.end_date).toLocaleDateString("fr-FR") : "€”"}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">Pas d'enchère</p>
                  <p className="text-slate-700">{lot.bid_increment || 0} TND</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">TVA</p>
                  <p className="text-slate-700">{lot.tva_applicable ? "Oui (19%)" : "Non"}</p>
                </div>
                {lot.images?.length > 1 && (
                  <div className="col-span-2">
                    <p className="text-xs text-slate-400 mb-2">Images</p>
                    <div className="flex gap-2 flex-wrap">
                      {lot.images.map((img, i) => (
                        <img key={i} src={img} alt="" className="w-16 h-16 rounded-lg object-cover border border-slate-200" />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-400">
            <Package className="w-10 h-10 mx-auto mb-3 text-slate-300" />
            <p className="font-medium">Aucun lot dans cette catégorie</p>
          </div>
        )}
      </div>
    </div>
  );
}