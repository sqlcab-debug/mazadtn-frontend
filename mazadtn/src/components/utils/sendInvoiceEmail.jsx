import { base44 } from "@/api/base44Client";

const MAZADTN_RIB = {
  banque: "Banque Nationale Agricole (BNA)",
  titulaire: "MazadTN SARL",
  rib: "08 006 0123456789 12",
  iban: "TN59 0800 6012 3456 7891 2",
  swift: "BNATNTT",
};

function buildInvoiceHTML({ buyerName, buyerEmail, lot, amount, tvaAmount, fraisAcheteur, totalAmount, isPaid, invoiceNum }) {
  const date = new Date().toLocaleDateString("fr-TN", { day: "2-digit", month: "long", year: "numeric" });

  const statusBanner = isPaid
    ? `<div style="background:#dcfce7;border:2px solid #16a34a;border-radius:10px;padding:12px 20px;text-align:center;margin:24px 0;"><span style="color:#15803d;font-size:22px;font-weight:900;letter-spacing:2px;">œ” FACTURE ACQUITTÃ‰E €” PAYÃ‰E</span></div>`
    : `<div style="background:#fef3c7;border:2px solid #d97706;border-radius:10px;padding:12px 20px;text-align:center;margin:24px 0;"><span style="color:#b45309;font-size:20px;font-weight:900;letter-spacing:2px;">š  RESTE Ã€ PAYER</span></div>`;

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

  return `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,sans-serif;">
  <div style="max-width:600px;margin:30px auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#1e3a8a,#1d4ed8);padding:28px 32px;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:44px;height:44px;background:rgba(255,255,255,0.15);border-radius:12px;font-size:22px;text-align:center;line-height:44px;">ðŸ”¨</div>
        <div>
          <div style="color:#ffffff;font-size:22px;font-weight:900;">MazadTN</div>
          <div style="color:#93c5fd;font-size:12px;">Enchères en ligne €” Tunisie</div>
        </div>
      </div>
      <div style="margin-top:20px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.2);display:flex;justify-content:space-between;">
        <div><div style="color:#93c5fd;font-size:11px;">Facture</div><div style="color:#ffffff;font-size:20px;font-weight:800;">${invoiceNum}</div></div>
        <div style="text-align:right;"><div style="color:#93c5fd;font-size:11px;">Date</div><div style="color:#ffffff;font-size:13px;font-weight:600;">${date}</div></div>
      </div>
    </div>
    <div style="padding:28px 32px;">
      <p style="color:#1e293b;font-size:15px;margin:0 0 4px;">Bonjour <strong>${buyerName || buyerEmail}</strong>,</p>
      <p style="color:#64748b;font-size:13px;margin:0 0 16px;">Félicitations ! Vous avez remporté le lot suivant sur MazadTN. Voici votre facture.</p>
      ${statusBanner}
      <div style="display:flex;gap:16px;margin:20px 0;flex-wrap:wrap;">
        <div style="flex:1;min-width:180px;background:#f8fafc;border-radius:10px;padding:14px 16px;">
          <div style="color:#94a3b8;font-size:11px;text-transform:uppercase;margin-bottom:6px;">Acheteur</div>
          <div style="color:#1e293b;font-weight:700;font-size:14px;">${buyerName || "€”"}</div>
          <div style="color:#64748b;font-size:12px;">${buyerEmail}</div>
        </div>
        <div style="flex:1;min-width:180px;background:#f8fafc;border-radius:10px;padding:14px 16px;">
          <div style="color:#94a3b8;font-size:11px;text-transform:uppercase;margin-bottom:6px;">Vendeur</div>
          <div style="color:#1e293b;font-weight:700;font-size:14px;">${lot?.seller_name || "MazadTN"}</div>
          <div style="color:#64748b;font-size:12px;">Via MazadTN</div>
        </div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin:16px 0;">
        <thead><tr style="background:#f1f5f9;">
          <th style="text-align:left;padding:10px 12px;color:#475569;">Désignation</th>
          <th style="text-align:center;padding:10px 8px;color:#475569;">Réf.</th>
          <th style="text-align:right;padding:10px 12px;color:#475569;">Montant HT</th>
        </tr></thead>
        <tbody><tr>
          <td style="padding:12px;color:#1e293b;font-weight:600;">${lot?.title || "Lot adjugé"}</td>
          <td style="padding:12px 8px;text-align:center;color:#64748b;font-family:monospace;font-size:11px;">${lot?.reference || "€”"}</td>
          <td style="padding:12px;text-align:right;font-weight:700;color:#1e3a8a;">${amount?.toLocaleString("fr-TN")} TND</td>
        </tr></tbody>
      </table>
      <div style="background:#f8fafc;border-radius:10px;padding:16px;margin:16px 0;">
        <div style="display:flex;justify-content:space-between;padding:4px 0;font-size:13px;color:#64748b;"><span>Montant adjugé HT</span><span>${amount?.toLocaleString("fr-TN")} TND</span></div>
        ${tvaAmount > 0 ? `<div style="display:flex;justify-content:space-between;padding:4px 0;font-size:13px;color:#64748b;"><span>TVA (19%)</span><span>${tvaAmount?.toLocaleString("fr-TN")} TND</span></div>` : ""}
        ${fraisAcheteur > 0 ? `<div style="display:flex;justify-content:space-between;padding:4px 0;font-size:13px;color:#64748b;"><span>Frais acheteur</span><span>${fraisAcheteur?.toLocaleString("fr-TN")} TND</span></div>` : ""}
        <div style="display:flex;justify-content:space-between;padding:10px 0 4px;border-top:2px solid #e2e8f0;margin-top:6px;font-size:16px;font-weight:900;color:#1e3a8a;"><span>TOTAL TTC</span><span>${totalAmount?.toLocaleString("fr-TN")} TND</span></div>
        ${!isPaid
          ? `<div style="text-align:right;font-size:12px;color:#b45309;font-weight:700;margin-top:4px;">š  Montant restant à payer : ${totalAmount?.toLocaleString("fr-TN")} TND</div>`
          : `<div style="text-align:right;font-size:12px;color:#16a34a;font-weight:700;margin-top:4px;">œ” Paiement reçu et confirmé</div>`}
      </div>
      ${ribSection}
      <p style="color:#64748b;font-size:12px;margin:20px 0 0;padding-top:16px;border-top:1px solid #f1f5f9;">
        Pour toute question : <a href="mailto:contact@mazadtn.tn" style="color:#1d4ed8;">contact@mazadtn.tn</a><br>
        MazadTN €” Plateforme d'enchères publiques en ligne, Tunisie ðŸ‡¹ðŸ‡³
      </p>
    </div>
  </div>
</body></html>`;
}

/**
 * Envoie une facture par email à l'acheteur.
 */
export async function sendInvoiceEmail({ buyerEmail, buyerName, lot, amount, isPaid = false, paymentId }) {
  const tvaAmount = lot?.tva_applicable ? Math.round(amount * 0.19) : 0;
  const fraisAcheteur = lot?.frais_acheteur || 0;
  const totalAmount = amount + tvaAmount + fraisAcheteur;
  const invoiceNum = `INV-${(paymentId || lot?.id || "XXXX").slice(0, 8).toUpperCase()}`;

  const html = buildInvoiceHTML({ buyerName, buyerEmail, lot, amount, tvaAmount, fraisAcheteur, totalAmount, isPaid, invoiceNum });

  await base44.integrations.Core.SendEmail({
    from_name: "MazadTN",
    to: buyerEmail,
    subject: isPaid
      ? `œ” Facture acquittée €” ${lot?.title || "Lot"} | MazadTN`
      : `ðŸ† Félicitations ! Votre facture €” ${lot?.title || "Lot"} | MazadTN`,
    body: html,
  });
}