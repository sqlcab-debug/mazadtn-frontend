import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { logActivity } from "../utils/logActivity";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, RefreshCw, CreditCard } from "lucide-react";
import { toast } from "sonner";
import InvoiceEmailSender from "./InvoiceEmailSender";

const STATUS_CONFIG = {
  pending: { label: "En attente", color: "text-amber-600 bg-amber-50", icon: Clock },
  paid: { label: "Payé", color: "text-green-600 bg-green-50", icon: CheckCircle },
  refunded: { label: "Remboursé", color: "text-blue-600 bg-blue-50", icon: RefreshCw },
  cancelled: { label: "Annulé", color: "text-red-600 bg-red-50", icon: Clock },
};

export default function PaymentManager() {
  const [payments, setPayments] = useState([]);
  const [lots, setLots] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    const [paymentsData, lotsData] = await Promise.all([
      base44.entities.Payment.list("-created_date", 100),
      base44.entities.Lot.list("-created_date", 200),
    ]);
    const lotsMap = {};
    lotsData.forEach((l) => { lotsMap[l.id] = l; });
    setPayments(paymentsData);
    setLots(lotsMap);
    setLoading(false);
  }

  async function updatePaymentStatus(payment, newStatus) {
    await base44.entities.Payment.update(payment.id, { status: newStatus });

    // Update lot payment_status
    await base44.entities.Lot.update(payment.lot_id, { payment_status: newStatus === "paid" ? "paid" : newStatus === "refunded" ? "refunded" : "pending" });

    // Notify buyer
    if (newStatus === "paid") {
      const lot = lots[payment.lot_id];
      await base44.entities.Notification.create({
        user_email: payment.buyer_email,
        type: "payment_received",
        title: "Paiement confirmé !",
        message: `Votre paiement de ${payment.total_amount?.toLocaleString("fr-TN")} TND pour "${lot?.title}" a été confirmé par le vendeur.`,
        lot_id: payment.lot_id,
        read: false,
      });
    } else if (newStatus === "refunded") {
      const lot = lots[payment.lot_id];
      await base44.entities.Notification.create({
        user_email: payment.buyer_email,
        type: "payment_received",
        title: "Remboursement effectué",
        message: `Votre paiement pour "${lot?.title}" a été remboursé.`,
        lot_id: payment.lot_id,
        read: false,
      });
    }

    setPayments((prev) => prev.map((p) => p.id === payment.id ? { ...p, status: newStatus } : p));
    toast.success("Statut mis à jour");
    const lot = lots[payment.lot_id];
    const action = newStatus === "paid" ? "payment_confirmed" : newStatus === "refunded" ? "payment_refunded" : "payment_confirmed";
    await logActivity({ action, entity_type: "payment", entity_id: payment.id, entity_label: lot?.title || payment.lot_id, actor: { email: "admin", full_name: "Admin" }, details: `${payment.total_amount?.toLocaleString("fr-TN")} TND €” Acheteur: ${payment.buyer_email}` });
  }

  if (loading) return <div className="animate-pulse h-32 bg-slate-50 rounded-2xl" />;

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <CreditCard className="w-5 h-5 text-blue-700" />
        <h2 className="font-bold text-slate-900">Gestion des paiements</h2>
        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{payments.length}</span>
      </div>

      {payments.length === 0 ? (
        <div className="text-center py-10 text-slate-400 text-sm">Aucun paiement enregistré</div>
      ) : (
        <div className="space-y-3">
          {payments.map((p) => {
            const lot = lots[p.lot_id];
            const cfg = STATUS_CONFIG[p.status] || STATUS_CONFIG.pending;
            const Icon = cfg.icon;
            return (
              <div key={p.id} className="bg-white rounded-2xl border border-slate-100 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-slate-900 truncate">{lot?.title || `Lot ${p.lot_id}`}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{p.buyer_email}</p>
                    <div className="flex flex-wrap gap-2 mt-2 text-xs">
                      <span className="text-slate-500">Méthode: <b className="text-slate-700 capitalize">{p.payment_method || "€”"}</b></span>
                      {p.payment_reference && <span className="text-slate-500">Réf: <b className="font-mono text-slate-700">{p.payment_reference}</b></span>}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-blue-900">{p.total_amount?.toLocaleString("fr-TN")} TND</p>
                    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${cfg.color}`}>
                      <Icon className="w-3 h-3" /> {cfg.label}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-50">
                  {p.status === "pending" && (
                    <>
                      <Button size="sm" onClick={() => updatePaymentStatus(p, "paid")} className="flex-1 h-8 text-xs rounded-lg bg-green-600 hover:bg-green-700">
                        <CheckCircle className="w-3 h-3 mr-1" /> Confirmer reçu
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => updatePaymentStatus(p, "refunded")} className="h-8 text-xs rounded-lg text-blue-700 border-blue-200 hover:bg-blue-50">
                        <RefreshCw className="w-3 h-3 mr-1" /> Rembourser
                      </Button>
                    </>
                  )}
                  <InvoiceEmailSender payment={p} lot={lot} buyerName={p.buyer_email} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}