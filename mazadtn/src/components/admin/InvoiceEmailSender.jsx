import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Mail, Loader2, CheckCircle } from "lucide-react";
import { toast } from "sonner";

// RIB de MazadTN €” modifiable ici
const MAZADTN_RIB = {
  banque: "Banque Nationale Agricole (BNA)",
  titulaire: "MazadTN SARL",
  rib: "08 006 0123456789 12",
  iban: "TN59 0800 6012 3456 7891 2",
  swift: "BNATNTT",
};

function buildInvoiceEmailHTML({ buyerName, buyerEmail, payment, lot, isPaid }) {
  const date = new Date().toLocaleDateString("fr-TN", { day: "2-digit", month: "long", year: "numeric" });
  const invoiceNum = `INV-${payment.id?.slice(0, 8).toUpperCase()}`;

  const statusBanner = isPaid
    ? `<div style="background:#dcfce7;border:2px solid #16a34a;border-radius:10px;padding:12px 20px;text-align:center;margin:24px 0;">
        <span style="color:#15803d;font-size:22px;font-weight:900;letter-spacing:2px;">œ” FACTURE ACQUITTÃ‰E €” PAYÃ‰E</span>
       </div>`
    : `<div style="background:#fef3c7;border:2px solid #d97706;border-radius:10px;padding:12px 20px;text-align:center;margin:24px 0;">
        <span style="color:#b45309;font-size:20px;font-weight:900;letter-spacing:2px;">š  RESTE Ã€ PAYER</span>
       </div>`;

  const ribSection = isPaid ? "" : `
    <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:16px 20px;margin:20px 0;">
      <p style="margin:0 0 8px;font-weight:700;color:#1e40af;font-size:14px;">ðŸ’³ Coordonnées bancaires pour virement</p>
      <table style="width:100%;font-size:13px;color:#1e3a5f;border-collapse:collapse;">
        <tr><td style="padding:3px 0;color:#64748b;width:130px;">Banque</td><td style="font-weight:600;">${MAZADTN_RIB.banque}</td></tr>
        <tr><td style="padding:3px 0;color:#64748b;">Titulaire</td><td style="font-weight:600;">${MAZADTN_RIB.titulaire}</td></tr>
        <tr><td style="padding:3px 0;color:#64748b;">RIB</td><td style="font-family:monospace;font-weight:700;font-size:14px;">${MAZADTN_RIB.rib}</td></tr>
        <tr><td style="padding:3px 0;color:#64748b;">IBAN</td><td style="font-family:monospace;font-weight:700;">${MAZADTN_RIB.iban}</td></tr>
        <tr><td style="padding:3px 0;color:#64748b;">SWIFT/BIC</td><td style="font-weight:600;">${MAZADTN_RIB.swift}</td></tr>
      </table>
      <p style="margin:10px 0 0;font-size:12px;color:#64748b;">Veuillez indiquer la référence <strong>${invoiceNum}</strong> dans le libellé de votre virement.</p>
    </div>`;

  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,sans-serif;">
  <div style="max-width:600px;margin:30px auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#1e3a8a,#1d4ed8);padding:28px 32px;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:44px;height:44px;background:rgba(255,255,255,0.15);border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:22px;">ðŸ”¨</div>
        <div>
          <div style="color:#ffffff;font-size:22px;font-weight:900;letter-spacing:1px;">MazadTN</div>
          <div style="color:#93c5fd;font-size:12px;">Enchères en ligne €” Tunisie</div>
        </div>
      </div>
      <div style="margin-top:20px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.2);display:flex;justify-content:space-between;align-items:flex-end;">
        <div>
          <div style="color:#93c5fd;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Facture</div>
          <div style="color:#ffffff;font-size:20px;font-weight:800;">${invoiceNum}</div>
        </div>
        <div style="text-align:right;">
          <div style="color:#93c5fd;font-size:11px;">Date d'émission</div>
          <div style="color:#ffffff;font-size:13px;font-weight:600;">${date}</div>
        </div>
      </div>
    </div>

    <!-- Body -->
    <div style="padding:28px 32px;">
      <p style="color:#1e293b;font-size:15px;margin:0 0 4px;">Bonjour <strong>${buyerName || buyerEmail}</strong>,</p>
      <p style="color:#64748b;font-size:13px;margin:0 0 16px;">Veuillez trouver ci-dessous la facture relative à votre/vos lot(s) remporté(s) sur MazadTN.</p>

      ${statusBanner}

      <!-- Buyer Info -->
      <div style="display:flex;gap:16px;margin:20px 0;flex-wrap:wrap;">
        <div style="flex:1;min-width:200px;background:#f8fafc;border-radius:10px;padding:14px 16px;">
          <div style="color:#94a3b8;font-size:11px;text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;">Acheteur</div>
          <div style="color:#1e293b;font-weight:700;font-size:14px;">${buyerName || "€”"}</div>
          <div style="color:#64748b;font-size:12px;">${buyerEmail}</div>
        </div>
        <div style="flex:1;min-width:200px;background:#f8fafc;border-radius:10px;padding:14px 16px;">
          <div style="color:#94a3b8;font-size:11px;text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;">Vendeur</div>
          <div style="color:#1e293b;font-weight:700;font-size:14px;">${lot?.seller_name || "MazadTN"}</div>
          <div style="color:#64748b;font-size:12px;">Via MazadTN</div>
        </div>
      </div>

      <!-- Lot Table -->
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin:16px 0;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="text-align:left;padding:10px 12px;color:#475569;font-weight:700;border-radius:8px 0 0 8px;">Désignation</th>
            <th style="text-align:center;padding:10px 8px;color:#475569;font-weight:700;">Réf.</th>
            <th style="text-align:right;padding:10px 12px;color:#475569;font-weight:700;border-radius:0 8px 8px 0;">Montant HT</th>
          </tr>
        </thead>
        <tbody>
          <tr style="border-bottom:1px solid #f1f5f9;">
            <td style="padding:12px;color:#1e293b;">
              <div style="font-weight:600;">${lot?.title || "Lot adjugé"}</div>
              <div style="color:#94a3b8;font-size:11px;margin-top:2px;">${lot?.category_id ? `Catégorie: ${lot.category_id}` : ""} ${lot?.condition ? `€¢ Ã‰tat: ${lot.condition}` : ""}</div>
            </td>
            <td style="padding:12px 8px;text-align:center;color:#64748b;font-family:monospace;font-size:11px;">${lot?.reference || "€”"}</td>
            <td style="padding:12px;text-align:right;font-weight:700;color:#1e3a8a;">${payment.amount?.toLocaleString("fr-TN")} TND</td>
          </tr>
        </tbody>
      </table>

      <!-- Totaux -->
      <div style="background:#f8fafc;border-radius:10px;padding:16px;margin:16px 0;">
        <div style="display:flex;justify-content:space-between;padding:4px 0;font-size:13px;color:#64748b;">
          <span>Montant adjugé HT</span><span>${payment.amount?.toLocaleString("fr-TN")} TND</span>
        </div>
        ${payment.tva_amount > 0 ? `
        <div style="display:flex;justify-content:space-between;padding:4px 0;font-size:13px;color:#64748b;">
          <span>TVA (19%)</span><span>${payment.tva_amount?.toLocaleString("fr-TN")} TND</span>
        </div>` : ""}
        ${payment.frais_acheteur > 0 ? `
        <div style="display:flex;justify-content:space-between;padding:4px 0;font-size:13px;color:#64748b;">
          <span>Frais acheteur</span><span>${payment.frais_acheteur?.toLocaleString("fr-TN")} TND</span>
        </div>` : ""}
        <div style="display:flex;justify-content:space-between;padding:10px 0 4px;border-top:2px solid #e2e8f0;margin-top:6px;font-size:16px;font-weight:900;color:#1e3a8a;">
          <span>TOTAL TTC</span><span>${payment.total_amount?.toLocaleString("fr-TN")} TND</span>
        </div>
        ${!isPaid ? `<div style="text-align:right;font-size:12px;color:#b45309;font-weight:700;margin-top:4px;">š  Montant restant à payer: ${payment.total_amount?.toLocaleString("fr-TN")} TND</div>` : `<div style="text-align:right;font-size:12px;color:#16a34a;font-weight:700;margin-top:4px;">œ” Paiement reçu et confirmé</div>`}
      </div>

      ${ribSection}

      <p style="color:#64748b;font-size:12px;margin:20px 0 0;padding-top:16px;border-top:1px solid #f1f5f9;">
        Pour toute question, contactez-nous à <a href="mailto:contact@mazadtn.tn" style="color:#1d4ed8;">contact@mazadtn.tn</a><br>
        MazadTN €” Plateforme d'enchères publiques en ligne, Tunisie ðŸ‡¹ðŸ‡³
      </p>
    </div>
  </div>
</body>
</html>`;
}

export default function InvoiceEmailSender({ payment, lot, buyerName, onSent }) {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const isPaid = payment?.status === "paid";

  async function sendInvoice() {
    setSending(true);
    const html = buildInvoiceEmailHTML({
      buyerName,
      buyerEmail: payment.buyer_email,
      payment,
      lot,
      isPaid,
    });

    await base44.integrations.Core.SendEmail({
      from_name: "MazadTN",
      to: payment.buyer_email,
      subject: isPaid
        ? `œ” Facture acquittée €” ${lot?.title || "Lot"} | MazadTN`
        : `š  Facture €” Reste à payer €” ${lot?.title || "Lot"} | MazadTN`,
      body: html,
    });

    setSent(true);
    setSending(false);
    toast.success(`Facture envoyée à ${payment.buyer_email}`);
    onSent?.();
  }

  if (sent) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] text-green-600 font-semibold">
        <CheckCircle className="w-3 h-3" /> Facture envoyée
      </span>
    );
  }

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={sendInvoice}
      disabled={sending}
      className="h-8 text-xs rounded-lg text-blue-700 border-blue-200 hover:bg-blue-50"
    >
      {sending ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Mail className="w-3 h-3 mr-1" />}
      {sending ? "Envoi..." : isPaid ? "Envoyer reçu" : "Envoyer facture"}
    </Button>
  );
}