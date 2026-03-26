/**
 * AuctionCloser €” composant invisible qui s'exécute en arrière-plan.
 * Toutes les 2 minutes, il vérifie les lots actifs expirés,
 * marque le bid gagnant comme "won", ferme le lot et envoie la facture par email.
 */
import { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { sendInvoiceEmail } from "../utils/sendInvoiceEmail";

async function closeExpiredAuctions() {
  // Récupère les lots actifs dont la date de fin est passée
  const activeLots = await base44.entities.Lot.filter({ status: "active" }, "-end_date", 50);
  const now = new Date();
  const expired = activeLots.filter((l) => new Date(l.end_date) < now);

  for (const lot of expired) {
    // Récupère les enchères actives/winning pour ce lot
    const bids = await base44.entities.Bid.filter({ lot_id: lot.id }, "-amount", 20);
    const activeBids = bids.filter((b) => b.status === "active" || b.status === "winning");
    const winner = activeBids.sort((a, b) => b.amount - a.amount)[0];

    if (winner) {
      // Vérifier le prix de réserve confidentiel
      const reservePrice = lot.reserve_price;
      const reserveMet = !reservePrice || winner.amount >= reservePrice;

      if (!reserveMet) {
        // Prix de réserve non atteint †’ lot invendu, toutes les enchères annulées
        await Promise.all(
          activeBids.map((b) => base44.entities.Bid.update(b.id, { status: "cancelled" }))
        );
        await base44.entities.Lot.update(lot.id, { status: "unsold" });
        // Notifier l'enchérisseur principal
        await base44.entities.Notification.create({
          user_email: winner.bidder_email,
          type: "outbid",
          title: "Œ Lot non adjugé",
          message: `Le lot "${lot.title}" n'a pas atteint son prix de réserve. Il est déclaré invendu.`,
          lot_id: lot.id,
          read: false,
        });
      } else {
        // Marque le bid gagnant
        await base44.entities.Bid.update(winner.id, { status: "won" });

        // Marque les autres comme outbid
        await Promise.all(
          activeBids
            .filter((b) => b.id !== winner.id)
            .map((b) => base44.entities.Bid.update(b.id, { status: "outbid" }))
        );

        // Ferme le lot
        await base44.entities.Lot.update(lot.id, { status: "closed" });

        // Notification in-app
        await base44.entities.Notification.create({
          user_email: winner.bidder_email,
          type: "lot_won",
          title: "ðŸ† Félicitations, vous avez remporté ce lot !",
          message: `Vous avez remporté "${lot.title}" pour ${winner.amount?.toLocaleString("fr-TN")} TND. Une facture vous a été envoyée par email.`,
          lot_id: lot.id,
          read: false,
        });

        // Envoi automatique de la facture par email
        await sendInvoiceEmail({
          buyerEmail: winner.bidder_email,
          buyerName: winner.bidder_name || winner.bidder_email,
          lot,
          amount: winner.amount,
          isPaid: false,
          paymentId: lot.id,
        });
      }
    } else {
      // Pas d'enchère : fermer quand même le lot
      await base44.entities.Lot.update(lot.id, { status: "closed" });
    }
  }
}

export default function AuctionCloser() {
  useEffect(() => {
    // Exécute immédiatement au chargement, puis toutes les 2 minutes
    closeExpiredAuctions().catch(console.error);
    const interval = setInterval(() => {
      closeExpiredAuctions().catch(console.error);
    }, 2 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return null; // Composant invisible
}