import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, ArrowRight, CheckCircle, CreditCard, Building2, Banknote, FileText, AlertCircle, Package, User, Receipt } from "lucide-react";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";

const STEPS = [
  { id: 1, label: "Récapitulatif", icon: Receipt },
  { id: 2, label: "Paiement", icon: CreditCard },
  { id: 3, label: "Confirmation", icon: CheckCircle },
];

const PAYMENT_METHODS = [
  {
    value: "carte",
    label: "Carte bancaire",
    icon: CreditCard,
    description: "Visa, Mastercard €” paiement immédiat",
    color: "border-blue-500 bg-blue-50",
  },
  {
    value: "virement",
    label: "Virement bancaire",
    icon: Building2,
    description: "Virement vers notre compte BNA",
    color: "border-green-500 bg-green-50",
  },
  {
    value: "cheque",
    label: "Chèque",
    icon: FileText,
    description: "Chèque à l'ordre de MazadTN",
    color: "border-purple-500 bg-purple-50",
  },
  {
    value: "especes",
    label: "Espèces",
    icon: Banknote,
    description: "Remise en main propre sur rendez-vous",
    color: "border-amber-500 bg-amber-50",
  },
];

function ProgressBar({ currentStep }) {
  return (
    <div className="flex items-center justify-center mb-8">
      {STEPS.map((step, idx) => {
        const done = currentStep > step.id;
        const active = currentStep === step.id;
        const Icon = step.icon;
        return (
          <div key={step.id} className="flex items-center">
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                done ? "bg-blue-700 border-blue-700 text-white" :
                active ? "bg-white border-blue-700 text-blue-700" :
                "bg-white border-slate-200 text-slate-400"
              }`}>
                {done ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
              </div>
              <span className={`text-xs mt-1.5 font-medium ${active ? "text-blue-700" : done ? "text-slate-600" : "text-slate-400"}`}>
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div className={`w-16 sm:w-24 h-0.5 mx-2 mb-5 transition-all ${currentStep > step.id ? "bg-blue-700" : "bg-slate-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Payment() {
  const urlParams = new URLSearchParams(window.location.search);
  const lotId = urlParams.get("lot_id");
  const bidId = urlParams.get("bid_id");

  const [lot, setLot] = useState(null);
  const [bid, setBid] = useState(null);
  const [user, setUser] = useState(null);
  const [existingPayment, setExistingPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [step, setStep] = useState(1);
  const [method, setMethod] = useState("virement");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [savedPayment, setSavedPayment] = useState(null);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    const u = await base44.auth.me().catch(() => null);
    if (!u) { base44.auth.redirectToLogin(); return; }
    setUser(u);

    const [lotData, bidData] = await Promise.all([
      base44.entities.Lot.filter({ id: lotId }),
      bidId ? base44.entities.Bid.filter({ id: bidId }) : Promise.resolve([]),
    ]);

    const l = lotData[0];
    const b = bidData[0];
    setLot(l);
    setBid(b);

    const payments = await base44.entities.Payment.filter({ lot_id: lotId, buyer_email: u.email });
    if (payments.length > 0) {
      setExistingPayment(payments[0]);
      setStep(3);
      setSavedPayment(payments[0]);
    }

    setLoading(false);
  }

  async function handleSubmit() {
    if (!lot || !user) return;
    setSubmitting(true);

    const amount = bid?.amount || lot.current_price || lot.starting_price;
    const tva = lot.tva_applicable ? Math.round(amount * 0.19) : 0;
    const fraisAcheteur = lot.frais_acheteur_pct > 0 ? Math.round(amount * lot.frais_acheteur_pct / 100) : 0;
    const total = amount + tva + fraisAcheteur;

    const payment = await base44.entities.Payment.create({
      lot_id: lot.id,
      bid_id: bid?.id || "",
      buyer_email: user.email,
      seller_name: lot.seller_name || "",
      amount,
      tva_amount: tva,
      frais_acheteur: fraisAcheteur,
      total_amount: total,
      status: "pending",
      payment_method: method,
      payment_reference: reference,
      notes,
    });

    await base44.entities.Lot.update(lot.id, { payment_status: "pending" });

    await base44.entities.Notification.create({
      user_email: user.email,
      type: "payment_received",
      title: "Demande de paiement enregistrée",
      message: `Votre demande de paiement pour "${lot.title}" (${total.toLocaleString("fr-TN")} TND) a été enregistrée.`,
      lot_id: lot.id,
      read: false,
    });

    setSavedPayment(payment);
    setSubmitting(false);
    setStep(3);
  }

  if (loading) return (
    <div className="max-w-2xl mx-auto px-4 py-12 animate-pulse space-y-4">
      <div className="h-8 bg-slate-100 rounded w-56" />
      <div className="h-64 bg-white rounded-2xl border" />
    </div>
  );

  if (!lot) return (
    <div className="max-w-lg mx-auto px-4 py-12 text-center text-slate-500">Lot introuvable.</div>
  );

  const amount = bid?.amount || lot.current_price || lot.starting_price || 0;
  const tva = lot.tva_applicable ? Math.round(amount * 0.19) : 0;
  const fraisAcheteur = lot.frais_acheteur_pct > 0 ? Math.round(amount * lot.frais_acheteur_pct / 100) : 0;
  const total = amount + tva + fraisAcheteur;
  const selectedMethod = PAYMENT_METHODS.find((m) => m.value === method);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Back */}
      <Link to={createPageUrl("MyBids")} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-700 mb-6 transition">
        <ArrowLeft className="w-4 h-4" /> Retour à mes enchères
      </Link>

      <h1 className="text-2xl font-bold text-slate-900 mb-1">Paiement</h1>
      <p className="text-sm text-slate-500 mb-8 line-clamp-1 flex items-center gap-1.5">
        <Package className="w-4 h-4 flex-shrink-0" /> {lot.title}
      </p>

      <ProgressBar currentStep={step} />

      {/* STEP 1 €” Récapitulatif */}
      {step === 1 && (
        <div className="space-y-5">
          {/* Lot info */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="bg-blue-900 px-5 py-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2"><Package className="w-4 h-4" /> Détail du lot</h3>
            </div>
            <div className="p-5 flex gap-4">
              {lot.images?.[0] && (
                <img src={lot.images[0]} alt="" className="w-20 h-20 object-cover rounded-xl flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-900 text-sm line-clamp-2">{lot.title}</p>
                {lot.reference && <p className="text-xs text-slate-400 mt-0.5">Réf: {lot.reference}</p>}
                <p className="text-xs text-slate-500 mt-1">Vendeur : {lot.seller_name || "N/A"}</p>
              </div>
            </div>
          </div>

          {/* Buyer info */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="bg-slate-100 px-5 py-3">
              <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2"><User className="w-4 h-4" /> Acheteur</h3>
            </div>
            <div className="px-5 py-4 text-sm">
              <p className="font-medium text-slate-900">{user?.full_name}</p>
              <p className="text-slate-500 text-xs">{user?.email}</p>
            </div>
          </div>

          {/* Price breakdown */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="bg-slate-100 px-5 py-3">
              <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2"><Receipt className="w-4 h-4" /> Récapitulatif des frais</h3>
            </div>
            <div className="p-5 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Montant adjugé</span>
                <span className="font-medium">{amount.toLocaleString("fr-TN")} TND</span>
              </div>
              {fraisAcheteur > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Frais acheteur ({lot.frais_acheteur_pct}%)</span>
                  <span className="font-medium">{fraisAcheteur.toLocaleString("fr-TN")} TND</span>
                </div>
              )}
              {tva > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-500">TVA (19%)</span>
                  <span className="font-medium">{tva.toLocaleString("fr-TN")} TND</span>
                </div>
              )}
              <div className="border-t pt-3 flex justify-between text-base font-bold">
                <span>Total TTC</span>
                <span className="text-blue-900 text-lg">{total.toLocaleString("fr-TN")} TND</span>
              </div>
            </div>
          </div>

          <Button onClick={() => setStep(2)} className="w-full rounded-xl bg-blue-700 hover:bg-blue-800 py-3 gap-2 font-semibold">
            Choisir le mode de paiement <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* STEP 2 €” Paiement */}
      {step === 2 && (
        <div className="space-y-5">
          {/* Method selection */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <h3 className="font-semibold text-sm text-slate-700 mb-4">Choisissez votre mode de paiement</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_METHODS.map((m) => {
                const Icon = m.icon;
                const isSelected = method === m.value;
                return (
                  <button
                    key={m.value}
                    onClick={() => setMethod(m.value)}
                    className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                      isSelected ? m.color + " shadow-sm" : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${isSelected ? "bg-white shadow-sm" : "bg-slate-100"}`}>
                      <Icon className={`w-5 h-5 ${isSelected ? "text-slate-700" : "text-slate-500"}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 text-sm">{m.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{m.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Method-specific instructions */}
          <div className={`rounded-xl border p-4 text-sm ${selectedMethod?.color || ""}`}>
            {method === "virement" && (
              <div className="space-y-1.5">
                <p className="font-semibold text-green-800 mb-2">Instructions de virement</p>
                <p className="text-green-700">Banque : <strong>Banque Nationale Agricole (BNA)</strong></p>
                <p className="text-green-700">IBAN : <strong>TN59 0080 0000 0000 0000 0000</strong></p>
                <p className="text-green-700">Référence : <strong>MAZAD-{lotId?.slice(-6).toUpperCase()}</strong></p>
                <p className="text-green-700 text-xs mt-2">Mentionnez impérativement la référence lors du virement.</p>
              </div>
            )}
            {method === "carte" && (
              <p className="text-blue-800">Le paiement par carte sera traité via notre terminal sécurisé. Renseignez votre référence de transaction ci-dessous.</p>
            )}
            {method === "cheque" && (
              <p className="text-purple-800">Chèque à l'ordre de <strong>MazadTN SARL</strong>. Envoyez par courrier recommandé ou remettez en main propre à nos bureaux.</p>
            )}
            {method === "especes" && (
              <p className="text-amber-800">Contactez-nous pour prendre rendez-vous. Adresse : <strong>Avenue Habib Bourguiba, Tunis.</strong></p>
            )}
          </div>

          {/* Reference */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Référence de paiement</label>
              <Input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder={method === "virement" ? "N° de virement..." : method === "carte" ? "N° de transaction..." : "Réf. chèque / reçu..."}
                className="rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Notes (optionnel)</label>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Informations complémentaires..."
                className="rounded-xl"
              />
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs text-amber-700 bg-amber-50 rounded-xl p-3.5 border border-amber-200">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>Votre paiement sera confirmé manuellement par le vendeur. Vous recevrez une notification dès la validation.</span>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep(1)} className="flex-1 rounded-xl gap-2">
              <ArrowLeft className="w-4 h-4" /> Retour
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 rounded-xl bg-blue-700 hover:bg-blue-800 py-3 gap-2 font-semibold"
            >
              <CreditCard className="w-4 h-4" />
              {submitting ? "Envoi..." : `Confirmer €” ${total.toLocaleString("fr-TN")} TND`}
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3 €” Confirmation */}
      {step === 3 && (savedPayment || existingPayment) && (() => {
        const p = savedPayment || existingPayment;
        const statusConfig = {
          pending: { label: "En attente de confirmation", color: "text-amber-700 bg-amber-50 border-amber-200", dot: "bg-amber-400" },
          paid: { label: "Paiement confirmé", color: "text-green-700 bg-green-50 border-green-200", dot: "bg-green-500" },
          refunded: { label: "Remboursé", color: "text-blue-700 bg-blue-50 border-blue-200", dot: "bg-blue-500" },
          cancelled: { label: "Annulé", color: "text-red-700 bg-red-50 border-red-200", dot: "bg-red-500" },
        };
        const sc = statusConfig[p.status] || statusConfig.pending;
        const methodIcon = PAYMENT_METHODS.find(m => m.value === p.payment_method);
        const MethodIcon = methodIcon?.icon || CreditCard;

        return (
          <div className="space-y-5">
            {/* Success banner */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 text-center">
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="w-9 h-9 text-green-500" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Demande enregistrée !</h2>
              <p className="text-sm text-slate-500 mt-1">Votre demande de paiement a bien été reçue.</p>
              <div className={`inline-flex items-center gap-2 mt-3 px-3 py-1.5 rounded-full text-xs font-semibold border ${sc.color}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} /> {sc.label}
              </div>
            </div>

            {/* Order summary */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="bg-slate-100 px-5 py-3">
                <h3 className="font-semibold text-sm text-slate-700">Confirmation de commande</h3>
              </div>
              <div className="p-5 space-y-3 text-sm">
                <div className="flex items-start gap-3 pb-3 border-b">
                  {lot.images?.[0] && <img src={lot.images[0]} alt="" className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 line-clamp-2">{lot.title}</p>
                    {lot.reference && <p className="text-xs text-slate-400">Réf: {lot.reference}</p>}
                    <p className="text-xs text-slate-500 mt-0.5">Vendeur: {lot.seller_name}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Montant adjugé</span>
                    <span className="font-medium">{p.amount?.toLocaleString("fr-TN")} TND</span>
                  </div>
                  {p.frais_acheteur > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Frais acheteur</span>
                      <span>{p.frais_acheteur?.toLocaleString("fr-TN")} TND</span>
                    </div>
                  )}
                  {p.tva_amount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">TVA (19%)</span>
                      <span>{p.tva_amount?.toLocaleString("fr-TN")} TND</span>
                    </div>
                  )}
                  <div className="border-t pt-2 flex justify-between font-bold text-base">
                    <span>Total TTC</span>
                    <span className="text-blue-900">{p.total_amount?.toLocaleString("fr-TN")} TND</span>
                  </div>
                </div>

                <div className="border-t pt-3 space-y-2 text-xs text-slate-500">
                  <div className="flex justify-between items-center">
                    <span>Mode de paiement</span>
                    <span className="flex items-center gap-1.5 font-medium text-slate-700">
                      <MethodIcon className="w-3.5 h-3.5" />
                      {PAYMENT_METHODS.find(m => m.value === p.payment_method)?.label || p.payment_method}
                    </span>
                  </div>
                  {p.payment_reference && (
                    <div className="flex justify-between items-center">
                      <span>Référence</span>
                      <code className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-700">{p.payment_reference}</code>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span>Date</span>
                    <span className="font-medium text-slate-700">
                      {new Date(p.created_date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tracking info */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-sm">
              <p className="font-semibold text-blue-800 mb-1">Suivi de votre paiement</p>
              <p className="text-blue-700 text-xs leading-relaxed">
                Retrouvez le statut de votre paiement à tout moment dans l'onglet <strong>"Lots Gagnés"</strong> de votre profil ou dans la section <strong>"Mes Enchères"</strong>.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link to={createPageUrl("MyBids")} className="flex-1">
                <Button variant="outline" className="w-full rounded-xl gap-2">
                  <ArrowLeft className="w-4 h-4" /> Mes enchères
                </Button>
              </Link>
              <Link to={createPageUrl("Profile")} className="flex-1">
                <Button className="w-full rounded-xl bg-blue-700 hover:bg-blue-800 gap-2">
                  <Receipt className="w-4 h-4" /> Suivre le paiement
                </Button>
              </Link>
            </div>
          </div>
        );
      })()}
    </div>
  );
}