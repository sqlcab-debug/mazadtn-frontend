import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  Gavel, Clock, CheckCircle, XCircle, CreditCard, BadgeCheck,
  Trophy, AlertTriangle, Package
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MyBids() {
  const [bids, setBids] = useState([]);
  const [lots, setLots] = useState({});
  const [payments, setPayments] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("won"); // "won" | "all"
  const [hasOverduePayment, setHasOverduePayment] = useState(false);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    const user = await base44.auth.me().catch(() => null);
    if (!user) { base44.auth.redirectToLogin(); return; }

    const [myBids, allLots, myPayments] = await Promise.all([
      base44.entities.Bid.filter({ bidder_email: user.email }, "-created_date", 100),
      base44.entities.Lot.list("-created_date", 200),
      base44.entities.Payment.filter({ buyer_email: user.email }, "-created_date", 100),
    ]);

    setBids(myBids);

    const lotsMap = {};
    allLots.forEach((l) => { lotsMap[l.id] = l; });
    setLots(lotsMap);

    const paymentsMap = {};
    myPayments.forEach((p) => { paymentsMap[p.lot_id] = p; });
    setPayments(paymentsMap);

    // Vérifie si un lot remporté est impayé depuis +7 jours
    const now = new Date();
    const overdue = myBids.some((bid) => {
      if (bid.status !== "won") return false;
      const lot = lotsMap[bid.lot_id];
      if (!lot) return false;
      const payment = paymentsMap[bid.lot_id];
      if (payment?.status === "paid") return false;
      const endDate = new Date(lot.end_date);
      const diffDays = (now - endDate) / (1000 * 60 * 60 * 24);
      return diffDays > 7;
    });
    setHasOverduePayment(overdue);

    setLoading(false);
  }

  const bidStatusConfig = {
    active: { icon: Clock, color: "text-amber-600 bg-amber-50", label: "Active" },
    outbid: { icon: XCircle, color: "text-red-600 bg-red-50", label: "Surenchéri" },
    winning: { icon: CheckCircle, color: "text-green-600 bg-green-50", label: "Gagnante" },
    won: { icon: Trophy, color: "text-blue-700 bg-blue-50", label: "Remportée" },
    cancelled: { icon: XCircle, color: "text-slate-500 bg-slate-50", label: "Annulée" },
  };

  const wonBids = bids.filter((b) => b.status === "won");

  // Pour "Toutes mes enchères" : garder uniquement la meilleure enchère (montant max) par lot
  const latestBidsByLot = Object.values(
    bids.reduce((acc, bid) => {
      if (!acc[bid.lot_id] || bid.amount > acc[bid.lot_id].amount) {
        acc[bid.lot_id] = bid;
      }
      return acc;
    }, {})
  ).sort((a, b) => new Date(b.created_date) - new Date(a.created_date));

  const displayBids = activeTab === "won" ? wonBids : latestBidsByLot;

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-100 rounded w-48" />
          {[1, 2, 3].map((i) => <div key={i} className="h-24 bg-white rounded-2xl border" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Mes enchères</h1>
      <p className="text-sm text-slate-500 mb-5">{latestBidsByLot.length} lot{latestBidsByLot.length !== 1 ? "s" : ""} enchéri{latestBidsByLot.length !== 1 ? "s" : ""} ({bids.length} enchère{bids.length !== 1 ? "s" : ""} au total)</p>

      {/* Alerte compte bloqué */}
      {hasOverduePayment && (
        <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 rounded-2xl p-4">
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-red-700 text-sm">Compte suspendu €” Enchères désactivées</p>
            <p className="text-red-600 text-xs mt-1">
              Vous avez un ou plusieurs lots remportés non payés depuis plus de 7 jours. Vous ne pouvez plus enchérir.
              Veuillez contacter l'administrateur <strong>MAZADTN</strong> pour débloquer votre compte.
            </p>
            <a href="mailto:contact@mazadtn.tn" className="inline-block mt-2 text-xs font-semibold text-red-700 underline">
              ðŸ“§ contact@mazadtn.tn
            </a>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        <button
          onClick={() => setActiveTab("won")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${activeTab === "won" ? "bg-blue-700 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"}`}
        >
          ðŸ† Lots remportés ({wonBids.length})
        </button>
        <button
          onClick={() => setActiveTab("all")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${activeTab === "all" ? "bg-blue-700 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"}`}
        >
          Toutes mes enchères ({latestBidsByLot.length})
        </button>
      </div>

      {/* Lots remportés */}
      {activeTab === "won" && (
        <div>
          {wonBids.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-7 h-7 text-slate-300" />
              </div>
              <p className="text-slate-600 font-medium">Aucun lot remporté pour le moment</p>
              <Link to={createPageUrl("Catalogue")} className="text-blue-700 underline text-sm mt-3 inline-block">
                Parcourir le catalogue
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {wonBids.map((bid) => {
                const lot = lots[bid.lot_id];
                const payment = payments[bid.lot_id];
                const isPaid = payment?.status === "paid";
                const isPending = payment?.status === "pending" || (!payment && lot?.payment_status !== "paid");
                const endDate = lot ? new Date(lot.end_date) : null;
                const daysSinceEnd = endDate ? Math.floor((new Date() - endDate) / (1000 * 60 * 60 * 24)) : 0;
                const isOverdue = !isPaid && daysSinceEnd > 7;

                return (
                  <div key={bid.id} className={`bg-white rounded-2xl border p-4 shadow-sm transition ${isOverdue ? "border-red-200" : "border-slate-100"}`}>
                    <div className="flex items-center gap-4">
                      {lot?.images?.[0] ? (
                        <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                          <img src={lot.images[0]} alt="" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-20 h-20 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
                          <Package className="w-8 h-8 text-slate-300" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <Link to={createPageUrl("LotDetail") + `?id=${bid.lot_id}`} className="font-semibold text-slate-900 hover:text-blue-700 transition text-sm line-clamp-1">
                          {lot?.title || "Lot #" + bid.lot_id.slice(0, 8)}
                        </Link>
                        {lot?.seller_name && (
                          <p className="text-xs text-slate-400 mt-0.5">Vendeur : {lot.seller_name}</p>
                        )}
                        <p className="text-xs text-slate-400 mt-0.5">
                          Remporté le {endDate ? endDate.toLocaleDateString("fr-TN", { day: "numeric", month: "long", year: "numeric" }) : "€”"}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0 space-y-1.5">
                        <p className="font-bold text-blue-900 text-lg">{bid.amount?.toLocaleString("fr-TN")} TND</p>

                        {isPaid ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full text-green-700 bg-green-100">
                            <BadgeCheck className="w-3.5 h-3.5" /> Payé
                          </span>
                        ) : isOverdue ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full text-red-700 bg-red-100">
                            <AlertTriangle className="w-3.5 h-3.5" /> En retard ({daysSinceEnd}j)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full text-amber-700 bg-amber-100">
                            <Clock className="w-3.5 h-3.5" /> En attente de paiement
                          </span>
                        )}

                        {!isPaid && (
                          <div className="mt-1">
                            <Link to={createPageUrl("Payment") + `?lot_id=${bid.lot_id}&bid_id=${bid.id}`}>
                              <Button size="sm" className="h-7 text-xs rounded-lg bg-blue-700 hover:bg-blue-800">
                                <CreditCard className="w-3 h-3 mr-1" /> Payer maintenant
                              </Button>
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Détail des montants */}
                    {lot && (
                      <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase">Adjugé HT</p>
                          <p className="text-xs font-semibold text-slate-700">{bid.amount?.toLocaleString("fr-TN")} TND</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase">TVA 19%</p>
                          <p className="text-xs font-semibold text-slate-700">
                            {lot.tva_applicable ? Math.round(bid.amount * 0.19).toLocaleString("fr-TN") : "0"} TND
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase">Total TTC</p>
                          <p className="text-xs font-bold text-blue-900">
                            {(bid.amount + (lot.tva_applicable ? Math.round(bid.amount * 0.19) : 0) + (lot.frais_acheteur || 0)).toLocaleString("fr-TN")} TND
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Toutes les enchères */}
      {activeTab === "all" && (
        <div className="space-y-3">
          {bids.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Gavel className="w-7 h-7 text-slate-300" />
              </div>
              <p className="text-slate-600 font-medium">Aucune enchère placée</p>
              <Link to={createPageUrl("Catalogue")} className="text-blue-700 underline text-sm mt-3 inline-block">
                Parcourir le catalogue
              </Link>
            </div>
          ) : (
            bids.map((bid) => {
              const lot = lots[bid.lot_id];
              const payment = payments[bid.lot_id];
              const cfg = bidStatusConfig[bid.status] || bidStatusConfig.active;
              const Icon = cfg.icon;
              const isPaid = payment?.status === "paid";
              return (
                <div key={bid.id} className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center gap-4 hover:shadow-sm transition">
                  {lot?.images?.[0] && (
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                      <img src={lot.images[0]} alt="" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <Link to={createPageUrl("LotDetail") + `?id=${bid.lot_id}`} className="font-medium text-sm text-slate-900 hover:text-blue-700 transition line-clamp-1">
                      {lot?.title || "Lot #" + bid.lot_id.slice(0, 8)}
                    </Link>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {new Date(bid.created_date).toLocaleDateString("fr-TN", { day: "numeric", month: "long", year: "numeric" })}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0 space-y-1">
                    <p className="font-bold text-slate-900">{bid.amount?.toLocaleString("fr-TN")} TND</p>
                    <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${cfg.color}`}>
                      <Icon className="w-3 h-3" /> {cfg.label}
                    </span>
                    {bid.status === "won" && (
                      isPaid ? (
                        <span className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full text-green-700 bg-green-50">
                          <BadgeCheck className="w-3 h-3" /> Payé
                        </span>
                      ) : (
                        <Link to={createPageUrl("Payment") + `?lot_id=${bid.lot_id}&bid_id=${bid.id}`}>
                          <Button size="sm" className="h-6 text-[10px] rounded-lg px-2 bg-blue-700 hover:bg-blue-800 mt-0.5">
                            <CreditCard className="w-3 h-3 mr-1" /> Payer
                          </Button>
                        </Link>
                      )
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}