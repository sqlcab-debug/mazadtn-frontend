import { CreditCard, Truck } from "lucide-react";

export default function LotTerms() {
  return (
    <div className="mt-6 space-y-3">
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <CreditCard className="w-5 h-5 text-blue-700 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold text-blue-900 text-sm mb-1">Modalités de paiement</p>
            <p className="text-sm text-blue-800 leading-relaxed">
              Paiement sous 7 jours par virement bancaire après réception du mail de confirmation d'enchère gagnante.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <Truck className="w-5 h-5 text-amber-700 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold text-amber-900 text-sm mb-1">Modalités de retrait</p>
            <p className="text-sm text-amber-800 leading-relaxed">
              Retrait sur RDV à la charge de l'Acheteur après réception du paiement et autorisation de retrait. L'Acheteur dispose d'un délai de 15 jours calendaires pour retirer le bien, à compter de la réception du mail de confirmation d'enchère gagnante.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}